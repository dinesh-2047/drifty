import Razorpay from "razorpay";
import { integrations } from "@/config/env";
import { verifyRazorpaySignature, verifyWebhookSignature } from "@/lib/security";

function getClient() {
  if (!integrations.hasRazorpay()) return null;
  return new Razorpay({
    key_id: process.env.RAZORPAY_KEY_ID,
    key_secret: process.env.RAZORPAY_KEY_SECRET,
  });
}

export async function createRazorpayOrder({ amountPaise, receipt, notes = {} }) {
  const client = getClient();
  if (!client) {
    return {
      configured: false,
      id: `rzp_sim_${Date.now()}`,
      amount: amountPaise,
      currency: "INR",
      receipt,
      status: "created",
      simulated: true,
    };
  }

  const order = await client.orders.create({
    amount: amountPaise,
    currency: "INR",
    receipt,
    notes,
  });
  return { ...order, configured: true, simulated: false };
}

export function verifyPaymentCallback({ razorpayOrderId, razorpayPaymentId, razorpaySignature }) {
  const secret = process.env.RAZORPAY_KEY_SECRET;
  if (!secret) {
    console.error("[Razorpay] Missing RAZORPAY_KEY_SECRET.");
    return { verified: false, reason: "Payment verification is temporarily unavailable." };
  }
  const verified = verifyRazorpaySignature({
    orderId: razorpayOrderId,
    paymentId: razorpayPaymentId,
    signature: razorpaySignature,
    secret,
  });
  return { verified };
}

export function verifyRazorpayWebhook({ rawBody, signature }) {
  const secret = process.env.RAZORPAY_WEBHOOK_SECRET;
  if (!secret) {
    console.error("[Razorpay] Missing RAZORPAY_WEBHOOK_SECRET.");
    return { verified: false, reason: "Payment webhook verification is temporarily unavailable." };
  }
  return {
    verified: verifyWebhookSignature({ rawBody, signature, secret }),
  };
}

export async function createRazorpayRefund({ paymentId, amountPaise, notes = {} }) {
  const client = getClient();
  if (!client) {
    return {
      simulated: true,
      id: `rfnd_sim_${Date.now()}`,
      amount: amountPaise,
      status: "processed",
    };
  }
  return await client.payments.refund(paymentId, {
    amount: amountPaise,
    notes,
  });
}

