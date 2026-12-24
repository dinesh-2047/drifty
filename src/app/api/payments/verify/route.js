import connectDB from "@/lib/db";
import { Order, Payment } from "@/models";
import { verifyPaymentCallback } from "@/services/razorpay.service";
import { finalizePaidOrder } from "@/services/order.service";
import { apiSuccess, apiError, handleApiError } from "@/lib/api-response";

export async function POST(request) {
  try {
    const { orderId, razorpayOrderId, razorpayPaymentId, razorpaySignature } =
      await request.json();

    if (!orderId || !razorpayOrderId || !razorpayPaymentId || !razorpaySignature) {
      return apiError("Missing payment verification parameters.", 400);
    }

    await connectDB();
    const order = await Order.findById(orderId);
    if (!order) return apiError("Order not found", 404);
    if (order.razorpayOrderId !== razorpayOrderId) {
      return apiError("Razorpay order ID mismatch.", 400);
    }

    const verification = verifyPaymentCallback({
      razorpayOrderId,
      razorpayPaymentId,
      razorpaySignature,
    });

    if (!verification.verified) {
      await Payment.findOneAndUpdate(
        { orderId: order._id, providerOrderId: razorpayOrderId },
        { status: "failed", failureReason: "Signature verification failed" }
      );
      return apiError("Payment signature verification failed. Order NOT marked paid.", 400);
    }

    await Payment.findOneAndUpdate(
      { orderId: order._id, providerOrderId: razorpayOrderId },
      {
        providerPaymentId: razorpayPaymentId,
        status: "captured",
        signatureVerified: true,
      }
    );

    const finalized = await finalizePaidOrder({
      order,
      razorpayPaymentId,
      methodDetail: "razorpay_verified",
      actorType: "customer",
    });

    return apiSuccess({
      verified: true,
      orderNumber: finalized.order.orderNumber,
      status: finalized.order.status,
      needsReconciliation: finalized.needsReconciliation || false,
    });
  } catch (err) {
    return handleApiError(err, "POST /api/payments/verify");
  }
}

