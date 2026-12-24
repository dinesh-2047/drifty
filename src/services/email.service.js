import nodemailer from "nodemailer";
import { integrations } from "@/config/env";

function createTransport(bulk = false) {
  const host = bulk ? process.env.MARKETING_SMTP_HOST : process.env.SMTP_HOST;
  const port = Number(bulk ? process.env.MARKETING_SMTP_PORT : process.env.SMTP_PORT) || 587;
  const user = bulk ? process.env.MARKETING_SMTP_USER : process.env.SMTP_USER;
  const pass = bulk ? process.env.MARKETING_SMTP_PASS : process.env.SMTP_PASS;

  if (!host || !user || !pass) return null;

  return nodemailer.createTransport({
    host,
    port,
    secure: process.env.SMTP_SECURE === "true" || port === 465,
    auth: { user, pass },
  });
}

export async function sendEmail({ to, subject, html, text = "", bulk = false }) {
  if (!to || !subject) return { sent: false, reason: "Missing recipient or subject" };

  if (bulk && !integrations.hasMarketingSmtp()) {
    console.info(
      `[EmailService] Bulk marketing SMTP not configured. Skipping bulk send to ${to}: ${subject}`
    );
    return {
      sent: false,
      simulated: true,
      reason: "MARKETING_SMTP_* not configured (bulk mail disabled on personal SMTP).",
    };
  }

  const transporter = createTransport(bulk);
  if (!transporter) {
    console.info(`[EmailService] SMTP not configured. Logged email → To: ${to} | Subject: ${subject}`);
    return { sent: false, simulated: true, reason: "SMTP credentials not configured" };
  }

  try {
    const info = await transporter.sendMail({
      from: process.env.EMAIL_FROM || "Drifty <hello@drifty.in>",
      to,
      subject,
      html,
      text: text || subject,
    });
    return { sent: true, messageId: info.messageId };
  } catch (err) {
    console.error("[EmailService] Send failed:", err?.message);
    return { sent: false, error: err?.message };
  }
}

