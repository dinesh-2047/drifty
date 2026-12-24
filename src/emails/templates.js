import { getAppUrl } from "@/config/env";
import { formatINR } from "@/utils/currency";

function layout({ title, badge = "DRIFTY DROP", accent = "#D4FF3F", bodyHtml, ctaText, ctaUrl, unsubscribeUrl }) {
  const appUrl = getAppUrl();
  return `<!DOCTYPE html>
<html lang="en">
<head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>${title}</title></head>
<body style="margin:0;padding:24px;background:#FFFDF5;font-family:'Helvetica Neue',Arial,sans-serif;color:#111111;">
  <table role="presentation" width="100%" cellspacing="0" cellpadding="0" style="max-width:600px;margin:0 auto;background:#FFFFFF;border:3px solid #111111;box-shadow:6px 6px 0 #111111;">
    <tr>
      <td style="background:#111111;color:#FFFDF5;padding:18px 24px;">
        <span style="font-size:26px;font-weight:900;letter-spacing:-1px;">drifty</span>
        <span style="display:inline-block;margin-left:10px;background:${accent};color:#111111;font-family:monospace;font-size:11px;font-weight:700;padding:4px 8px;border:2px solid #FFFDF5;">${badge}</span>
      </td>
    </tr>
    <tr>
      <td style="padding:28px 24px;">
        <h1 style="margin:0 0 14px;font-size:24px;line-height:1.15;font-weight:900;text-transform:uppercase;">${title}</h1>
        <div style="font-size:15px;line-height:1.6;color:#222222;">${bodyHtml}</div>
        ${ctaText && ctaUrl ? `<div style="margin-top:24px;"><a href="${ctaUrl}" style="display:inline-block;background:${accent};color:#111111;font-weight:800;font-size:14px;text-transform:uppercase;text-decoration:none;padding:12px 22px;border:3px solid #111111;box-shadow:4px 4px 0 #111111;">${ctaText}</a></div>` : ""}
      </td>
    </tr>
    <tr>
      <td style="background:#F3F0E2;border-top:3px solid #111111;padding:16px 24px;font-family:monospace;font-size:12px;color:#333333;">
        <div><strong>drifty</strong> — Thrift Different. Once gone, gone.</div>
        <div style="margin-top:6px;"><a href="${appUrl}" style="color:#111111;">Shop</a> · <a href="${appUrl}/track-order" style="color:#111111;">Track Order</a> · <a href="${appUrl}/contact" style="color:#111111;">Support</a>${unsubscribeUrl ? ` · <a href="${unsubscribeUrl}" style="color:#111111;">Unsubscribe</a>` : ""}</div>
      </td>
    </tr>
  </table>
</body>
</html>`;
}

export const emailTemplates = {
  welcome: ({ name }) => ({
    subject: "Welcome to drifty — Thrift Different.",
    html: layout({
      title: `You're in, ${name || "legend"}`,
      badge: "WELCOME",
      accent: "#D4FF3F",
      bodyHtml: `<p>Welcome to <strong>drifty</strong> — curated one-of-one vintage, Y2K, and streetwear thrift. Most pieces have only 1 in stock, so when you spot a gem, grab it fast.</p><p>Use code <strong>FIRST10</strong> on your first order for 10% off.</p>`,
      ctaText: "Start Thrifting",
      ctaUrl: `${getAppUrl()}/shop`,
    }),
  }),
  verifyEmail: ({ name, verifyUrl }) => ({
    subject: "Verify your drifty email address",
    html: layout({
      title: "Verify your email",
      badge: "SECURITY",
      accent: "#A6DDFF",
      bodyHtml: `<p>Hey ${name || "there"}, confirm your email address to unlock full account access, drop reminders, and Drifty Points.</p><p>This link expires in 24 hours.</p>`,
      ctaText: "Verify Email",
      ctaUrl: verifyUrl,
    }),
  }),
  passwordReset: ({ name, resetUrl }) => ({
    subject: "Reset your drifty password",
    html: layout({
      title: "Password Reset Request",
      badge: "SECURITY",
      accent: "#FF90C2",
      bodyHtml: `<p>Hey ${name || "there"}, we got a request to reset your drifty password. Click below to pick a new one. This link expires in 1 hour.</p><p>If you didn't request this, you can safely ignore this email.</p>`,
      ctaText: "Reset Password",
      ctaUrl: resetUrl,
    }),
  }),
  orderConfirmation: ({ order }) => ({
    subject: `Order Confirmed — ${order.orderNumber}`,
    html: layout({
      title: `Order ${order.orderNumber} locked in`,
      badge: "CONFIRMED",
      accent: "#D4FF3F",
      bodyHtml: `<p>Nice snag. Your thrift piece(s) are officially yours — no one else can grab them now.</p>
      <div style="border:2px solid #111111;padding:12px;margin:16px 0;background:#FFFDF5;">
        ${(order.items || []).map((i) => `<div style="display:flex;justify-content:space-between;padding:4px 0;border-bottom:1px dashed #111111;"><span><strong>${i.name}</strong> (${i.labelSize}) × ${i.quantity}</span><span style="font-family:monospace;font-weight:700;">${formatINR(i.lineTotalPaise)}</span></div>`).join("")}
        <div style="padding-top:10px;font-family:monospace;font-weight:700;font-size:16px;">Total: ${formatINR(order.pricing?.totalPaise || 0)} (${order.paymentMethod?.toUpperCase()})</div>
      </div>
      <p style="font-family:monospace;font-size:13px;">Shipping to: ${order.shippingAddress?.fullName}, ${order.shippingAddress?.city} - ${order.shippingAddress?.pincode}</p>`,
      ctaText: "Track Your Order",
      ctaUrl: `${getAppUrl()}/track-order?order=${encodeURIComponent(order.orderNumber)}`,
    }),
  }),
  paymentFailed: ({ orderNumber }) => ({
    subject: `Payment incomplete for ${orderNumber}`,
    html: layout({
      title: "Payment didn't go through",
      badge: "ACTION NEEDED",
      accent: "#FF7849",
      bodyHtml: `<p>Your payment for order <strong>${orderNumber}</strong> could not be completed. Because thrift pieces are 1-of-1, please retry before your checkout reservation expires.</p>`,
      ctaText: "View Order & Retry",
      ctaUrl: `${getAppUrl()}/track-order?order=${encodeURIComponent(orderNumber)}`,
    }),
  }),
  orderShipped: ({ orderNumber, courierName, trackingNumber }) => ({
    subject: `Your drifty fit has shipped — ${orderNumber}`,
    html: layout({
      title: "On the way to you",
      badge: "SHIPPED",
      accent: "#A6DDFF",
      bodyHtml: `<p>Order <strong>${orderNumber}</strong> has been packed with love and handed to <strong>${courierName || "our courier partner"}</strong>.</p><p style="font-family:monospace;background:#FFFDF5;border:2px solid #111111;padding:10px;">AWB / Tracking: <strong>${trackingNumber || "Updating shortly"}</strong></p>`,
      ctaText: "Track Package",
      ctaUrl: `${getAppUrl()}/track-order?order=${encodeURIComponent(orderNumber)}`,
    }),
  }),
  orderDelivered: ({ orderNumber }) => ({
    subject: `Delivered — Enjoy your drifty find (${orderNumber})`,
    html: layout({
      title: "Package Delivered",
      badge: "DELIVERED",
      accent: "#D4FF3F",
      bodyHtml: `<p>Order <strong>${orderNumber}</strong> has been delivered. Tag us in your fit check and leave a review to help fellow thrifters!</p>`,
      ctaText: "Leave a Review",
      ctaUrl: `${getAppUrl()}/account/orders`,
    }),
  }),
  refundConfirmation: ({ orderNumber, amountPaise, method }) => ({
    subject: `Refund processed — ${orderNumber}`,
    html: layout({
      title: "Refund Confirmed",
      badge: "REFUNDED",
      accent: "#B9A5FF",
      bodyHtml: `<p>A refund of <strong>${formatINR(amountPaise)}</strong> for order <strong>${orderNumber}</strong> has been initiated via <strong>${method}</strong>. Bank refunds reflect in 5–7 business days; store credits are instant.</p>`,
      ctaText: "View Account",
      ctaUrl: `${getAppUrl()}/account/rewards`,
    }),
  }),
  dropAnnouncement: ({ dropName, dropSlug, subtitle, unsubscribeUrl }) => ({
    subject: `DROP LIVE: ${dropName} — Once gone, gone.`,
    html: layout({
      title: dropName,
      badge: "DROP LIVE",
      accent: "#D4FF3F",
      bodyHtml: `<p>${subtitle || "Our newest curated one-of-one thrift drop just unlocked. Grab your size before someone else checks out."}</p>`,
      ctaText: "Shop The Drop",
      ctaUrl: `${getAppUrl()}/drops/${dropSlug}`,
      unsubscribeUrl,
    }),
  }),
  priceDrop: ({ productName, slug, oldPricePaise, newPricePaise }) => ({
    subject: `PRICE DROP: ${productName} is now ${formatINR(newPricePaise)}`,
    html: layout({
      title: "Price just dropped",
      badge: "STEAL ALERT",
      accent: "#FF7849",
      bodyHtml: `<p>Good news — <strong>${productName}</strong> dropped from <span style="text-decoration:line-through;">${formatINR(oldPricePaise)}</span> to <strong>${formatINR(newPricePaise)}</strong>.</p><p>Remember: only 1 exists.</p>`,
      ctaText: "Cop It Now",
      ctaUrl: `${getAppUrl()}/product/${slug}`,
    }),
  }),
  supportReply: ({ ticketNumber, replyMessage }) => ({
    subject: `Reply on support ticket ${ticketNumber}`,
    html: layout({
      title: `Update on ${ticketNumber}`,
      badge: "SUPPORT",
      accent: "#A6DDFF",
      bodyHtml: `<p>Our team replied to your ticket:</p><blockquote style="border-left:4px solid #111111;padding:8px 14px;background:#FFFDF5;margin:12px 0;">${replyMessage}</blockquote>`,
      ctaText: "View Ticket",
      ctaUrl: `${getAppUrl()}/account/support`,
    }),
  }),
};

