import connectDB from "@/lib/db";
import { Order, Payment, PaymentWebhookEvent } from "@/models";
import { verifyRazorpayWebhook } from "@/services/razorpay.service";
import { finalizePaidOrder } from "@/services/order.service";
import { apiSuccess, apiError, handleApiError } from "@/lib/api-response";

export async function POST(request) {
  try {
    const rawBody = await request.text();
    const signature = request.headers.get("x-razorpay-signature") || "";

    const verification = verifyRazorpayWebhook({ rawBody, signature });
    if (!verification.verified) {
      return apiError("Invalid webhook signature.", 400);
    }

    const payload = JSON.parse(rawBody);
    const eventId =
      request.headers.get("x-razorpay-event-id") ||
      `${payload.event}_${payload.payload?.payment?.entity?.id || Date.now()}`;

    await connectDB();

    // Idempotent webhook deduplication
    const existing = await PaymentWebhookEvent.findOne({ eventId });
    if (existing) {
      return apiSuccess({ received: true, duplicate: true });
    }

    const record = await PaymentWebhookEvent.create({
      provider: "razorpay",
      eventId,
      eventType: payload.event,
      payload,
      status: "received",
    });

    const entity = payload.payload?.payment?.entity;
    const razorpayOrderId = entity?.order_id;
    const razorpayPaymentId = entity?.id;

    if (payload.event === "payment.captured" && razorpayOrderId) {
      const order = await Order.findOne({ razorpayOrderId });
      if (order) {
        await Payment.findOneAndUpdate(
          { providerOrderId: razorpayOrderId },
          {
            providerPaymentId: razorpayPaymentId,
            methodDetail: entity?.method || "razorpay",
            status: "captured",
            signatureVerified: true,
            rawResponse: entity,
          }
        );
        await finalizePaidOrder({
          order,
          razorpayPaymentId,
          methodDetail: entity?.method || "razorpay_webhook",
          actorType: "webhook",
        });
      }
      record.status = "processed";
      record.processedAt = new Date();
      await record.save();
    } else if (payload.event === "payment.failed" && razorpayOrderId) {
      await Payment.findOneAndUpdate(
        { providerOrderId: razorpayOrderId },
        {
          status: "failed",
          failureReason: entity?.error_description || "Payment failed",
        }
      );
      record.status = "processed";
      record.processedAt = new Date();
      await record.save();
    } else {
      record.status = "ignored";
      record.processedAt = new Date();
      await record.save();
    }

    return apiSuccess({ received: true });
  } catch (err) {
    return handleApiError(err, "POST /api/payments/webhook");
  }
}

