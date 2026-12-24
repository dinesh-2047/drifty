import connectDB, { withTransaction } from "@/lib/db";
import { Order, Payment } from "@/models";
import { checkoutCreateSchema } from "@/validators";
import { calculateCheckoutTotals } from "@/services/pricing.service";
import { reserveInventoryItems, releaseExpiredReservations } from "@/services/inventory.service";
import { nextOrderNumber, addOrderEvent, finalizePaidOrder } from "@/services/order.service";
import { adjustLoyaltyPoints, adjustStoreCredit } from "@/services/loyalty.service";
import { createRazorpayOrder } from "@/services/razorpay.service";
import { apiSuccess, apiError, handleApiError } from "@/lib/api-response";
import { getSessionUser } from "@/lib/auth-guard";
import { rateLimit } from "@/lib/rate-limit";
import { getClientIp } from "@/lib/security";

export async function POST(request) {
  try {
    const ip = getClientIp(request);
    const rl = rateLimit({ key: `checkout:${ip}`, limit: 20, windowMs: 60 * 1000 });
    if (!rl.allowed) return apiError("Too many checkout attempts. Slow down.", 429);

    const body = await request.json();
    const parsed = checkoutCreateSchema.parse(body);
    const user = await getSessionUser();

    await connectDB();

    // Idempotency check
    if (parsed.idempotencyKey) {
      const existing = await Order.findOne({ idempotencyKey: parsed.idempotencyKey }).lean();
      if (existing) {
        return apiSuccess({ order: existing, idempotent: true });
      }
    }

    // Release expired holds first so freed stock is immediately available
    await releaseExpiredReservations(30);

    const result = await withTransaction(async (session) => {
      const quote = await calculateCheckoutTotals({
        items: parsed.items,
        pincode: parsed.shippingAddress.pincode,
        paymentMethod: parsed.paymentMethod,
        couponCode: parsed.couponCode,
        useStoreCreditPaise: parsed.useStoreCreditPaise,
        usePoints: parsed.usePoints,
        userId: user?.id || null,
        email: parsed.email,
        strictStock: true,
      });

      const orderNumber = await nextOrderNumber();
      const reservationMinutes = quote.settings?.inventory?.reservationMinutes || 15;
      const shippingAddress = { ...parsed.shippingAddress, email: parsed.email };
      const billingAddress = parsed.billingSameAsShipping
        ? shippingAddress
        : { ...(parsed.billingAddress || parsed.shippingAddress), email: parsed.email };

      const finalPaymentMethod =
        quote.pricing.totalPaise === 0 ? "store_credit" : parsed.paymentMethod;

      const orderDocs = await Order.create(
        [
          {
            orderNumber,
            userId: user?.id || null,
            guestEmail: parsed.email,
            guestToken: parsed.guestToken || "",
            isGuestOrder: !user,
            items: quote.lineItems,
            shippingAddress,
            billingAddress,
            pricing: quote.pricing,
            pointsEarned: quote.pointsEarned,
            paymentMethod: finalPaymentMethod,
            status: "pending_payment",
            paymentStatus: "pending",
            customerNote: parsed.customerNote || "",
            acceptedTermsAt: new Date(),
            reservationExpiresAt: new Date(Date.now() + reservationMinutes * 60 * 1000),
            idempotencyKey: parsed.idempotencyKey || undefined,
          },
        ],
        session ? { session } : {}
      );
      const order = orderDocs[0];

      // Atomic one-of-one inventory reservation
      await reserveInventoryItems({
        items: quote.lineItems.map((i) => ({ productId: i.productId, quantity: i.quantity })),
        orderId: order._id,
        userId: user?.id || null,
        guestToken: parsed.guestToken || "",
        reservationMinutes,
        session,
      });

      // Deduct redeemed points & store credit atomically
      if (user?.id && quote.pricing.pointsUsed > 0) {
        await adjustLoyaltyPoints({
          userId: user.id,
          points: -quote.pricing.pointsUsed,
          type: "purchase_redeem",
          description: `Redeemed on order ${orderNumber}`,
          orderId: order._id,
          session,
        });
      }
      if (user?.id && quote.pricing.storeCreditUsedPaise > 0) {
        await adjustStoreCredit({
          userId: user.id,
          amountPaise: -quote.pricing.storeCreditUsedPaise,
          type: "order_redeem",
          description: `Applied to order ${orderNumber}`,
          orderId: order._id,
          session,
        });
      }

      return { order, finalPaymentMethod };
    });

    const { order, finalPaymentMethod } = result;

    await addOrderEvent({
      orderId: order._id,
      type: "order_created",
      title: "Order Placed & Inventory Reserved",
      description: `Items held for checkout via ${finalPaymentMethod.toUpperCase()}.`,
      actorType: user ? "customer" : "system",
      actorId: user?.id || null,
    });

    // If COD or fully covered by store credit, finalize immediately
    if (finalPaymentMethod === "cod" || finalPaymentMethod === "store_credit") {
      await Payment.create({
        orderId: order._id,
        orderNumber: order.orderNumber,
        userId: order.userId,
        provider: finalPaymentMethod,
        amountPaise: order.pricing.totalPaise,
        status: finalPaymentMethod === "store_credit" ? "captured" : "created",
        signatureVerified: true,
      });
      await finalizePaidOrder({
        order,
        methodDetail: finalPaymentMethod,
        actorType: "customer",
      });

      return apiSuccess(
        {
          order: {
            _id: order._id,
            orderNumber: order.orderNumber,
            status: order.status,
            paymentStatus: order.paymentStatus,
            pricing: order.pricing,
          },
          paymentRequired: false,
        },
        201
      );
    }

    // Razorpay order creation
    const rzpOrder = await createRazorpayOrder({
      amountPaise: order.pricing.totalPaise,
      receipt: order.orderNumber,
      notes: {
        orderId: String(order._id),
        orderNumber: order.orderNumber,
      },
    });

    order.razorpayOrderId = rzpOrder.id;
    await order.save();

    await Payment.create({
      orderId: order._id,
      orderNumber: order.orderNumber,
      userId: order.userId,
      provider: "razorpay",
      providerOrderId: rzpOrder.id,
      amountPaise: order.pricing.totalPaise,
      status: "created",
    });

    return apiSuccess(
      {
        order: {
          _id: order._id,
          orderNumber: order.orderNumber,
          status: order.status,
          pricing: order.pricing,
          reservationExpiresAt: order.reservationExpiresAt,
        },
        paymentRequired: true,
        razorpay: {
          configured: rzpOrder.configured,
          simulated: rzpOrder.simulated,
          orderId: rzpOrder.id,
          amount: rzpOrder.amount,
          currency: rzpOrder.currency,
          keyId: process.env.NEXT_PUBLIC_RAZORPAY_KEY_ID || process.env.RAZORPAY_KEY_ID || "",
        },
      },
      201
    );
  } catch (err) {
    return handleApiError(err, "POST /api/checkout/create");
  }
}

