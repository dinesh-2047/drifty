import { Counter, Order, OrderEvent, Coupon, CouponRedemption, Notification, User } from "@/models";
import { generateOrderNumber } from "@/utils/helpers";
import { adjustLoyaltyPoints, adjustStoreCredit, rewardReferralIfEligible } from "@/services/loyalty.service";
import { confirmOrderReservations, releaseSingleReservation } from "@/services/inventory.service";
import { InventoryReservation } from "@/models";
import { sendEmail } from "@/services/email.service";
import { emailTemplates } from "@/emails/templates";

export async function nextOrderNumber() {
  const year = new Date().getFullYear();
  const counter = await Counter.findByIdAndUpdate(
    `order_${year}`,
    { $inc: { seq: 1 } },
    { new: true, upsert: true }
  );
  return generateOrderNumber(counter.seq);
}

export async function addOrderEvent({
  orderId,
  type,
  title,
  description = "",
  actorType = "system",
  actorId = null,
  isInternal = false,
  metadata = {},
}) {
  return await OrderEvent.create({
    orderId,
    type,
    title,
    description,
    actorType,
    actorId,
    isInternal,
    metadata,
  });
}

export async function finalizePaidOrder({
  order,
  razorpayPaymentId = "",
  methodDetail = "razorpay",
  actorType = "system",
}) {
  // Idempotent guard
  if (order.paymentStatus === "paid" && order.status !== "pending_payment") {
    return { alreadyFinalized: true, order };
  }

  const { confirmed, alreadyExpired } = await confirmOrderReservations(order._id);

  if (alreadyExpired && order.paymentMethod === "razorpay") {
    // Late payment after reservation expired — flag for safe admin reconciliation & refund
    order.paymentStatus = "paid";
    order.razorpayPaymentId = razorpayPaymentId || order.razorpayPaymentId;
    order.needsReconciliation = true;
    order.reconciliationNote =
      "Payment received after checkout reservation expired. Inspect stock or issue refund.";
    await order.save();

    await addOrderEvent({
      orderId: order._id,
      type: "reconciliation_needed",
      title: "Late Payment Flagged for Reconciliation",
      description: "Payment captured after hold expired. Team notified.",
      actorType,
      isInternal: true,
    });
    return { alreadyFinalized: false, needsReconciliation: true, order };
  }

  order.status = "confirmed";
  order.paymentStatus = order.paymentMethod === "cod" ? "cod_pending" : "paid";
  if (razorpayPaymentId) order.razorpayPaymentId = razorpayPaymentId;
  await order.save();

  // Record coupon redemption
  if (order.pricing?.couponCode) {
    const coupon = await Coupon.findOneAndUpdate(
      { code: order.pricing.couponCode },
      { $inc: { usageCount: 1 } },
      { new: true }
    );
    if (coupon) {
      await CouponRedemption.create({
        couponId: coupon._id,
        code: coupon.code,
        orderId: order._id,
        userId: order.userId || null,
        email: order.guestEmail || order.shippingAddress?.email || "",
        discountPaise: order.pricing.discountPaise || 0,
      });
    }
  }

  // Update customer stats
  if (order.userId) {
    await User.findByIdAndUpdate(order.userId, {
      $inc: {
        totalSpentPaise: order.pricing.totalPaise,
        orderCount: 1,
      },
    });
    await Notification.create({
      userId: order.userId,
      type: "order",
      title: `Order ${order.orderNumber} Confirmed`,
      message: "Your one-of-one thrift find is officially yours!",
      link: `/account/orders/${order._id}`,
    });
  }

  await addOrderEvent({
    orderId: order._id,
    type: "order_confirmed",
    title: "Order Confirmed",
    description:
      order.paymentMethod === "cod"
        ? "Cash on Delivery order confirmed."
        : `Payment verified (${methodDetail}). ${confirmed} item reservation(s) finalized.`,
    actorType,
  });

  // Send confirmation email
  const recipient = order.shippingAddress?.email || order.guestEmail;
  if (recipient) {
    const tpl = emailTemplates.orderConfirmation({ order });
    await sendEmail({ to: recipient, subject: tpl.subject, html: tpl.html });
  }

  return { alreadyFinalized: false, needsReconciliation: false, order };
}

export async function awardDeliveryRewards(order) {
  if (!order.userId || order.pointsAwardedAt || !order.pointsEarned) return;
  await adjustLoyaltyPoints({
    userId: order.userId,
    points: order.pointsEarned,
    type: "purchase_earn",
    description: `Earned from order ${order.orderNumber}`,
    orderId: order._id,
  });
  order.pointsAwardedAt = new Date();
  await order.save();
  await rewardReferralIfEligible(order.userId);
}

export async function cancelOrderAndRelease({ order, reason = "Cancelled", actor = null, actorType = "customer" }) {
  const reservations = await InventoryReservation.find({
    orderId: order._id,
    status: "active",
  });
  for (const res of reservations) {
    await releaseSingleReservation(res._id, "order_cancelled");
  }

  // Reverse points/credit spent
  if (order.userId) {
    if (order.pricing?.pointsUsed > 0) {
      await adjustLoyaltyPoints({
        userId: order.userId,
        points: order.pricing.pointsUsed,
        type: "refund_reversal",
        description: `Returned points from cancelled order ${order.orderNumber}`,
        orderId: order._id,
      });
    }
    if (order.pricing?.storeCreditUsedPaise > 0) {
      await adjustStoreCredit({
        userId: order.userId,
        amountPaise: order.pricing.storeCreditUsedPaise,
        type: "reversal",
        description: `Restored store credit from cancelled order ${order.orderNumber}`,
        orderId: order._id,
      });
    }
    if (order.pointsAwardedAt && order.pointsEarned > 0) {
      await adjustLoyaltyPoints({
        userId: order.userId,
        points: -order.pointsEarned,
        type: "refund_reversal",
        description: `Reversed earned points for cancelled order ${order.orderNumber}`,
        orderId: order._id,
      });
    }
  }

  order.status = "cancelled";
  order.cancelledAt = new Date();
  order.cancelReason = reason;
  await order.save();

  await addOrderEvent({
    orderId: order._id,
    type: "order_cancelled",
    title: "Order Cancelled",
    description: reason,
    actorType,
    actorId: actor?.id || null,
  });

  return order;
}

