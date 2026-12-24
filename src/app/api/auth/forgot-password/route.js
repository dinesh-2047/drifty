import connectDB from "@/lib/db";
import { User, VerificationToken } from "@/models";
import { apiSuccess, handleApiError, apiError } from "@/lib/api-response";
import { generateSecureToken, hashToken, getClientIp } from "@/lib/security";
import { rateLimit } from "@/lib/rate-limit";
import { sendEmail } from "@/services/email.service";
import { emailTemplates } from "@/emails/templates";
import { getAppUrl } from "@/config/env";

export async function POST(request) {
  try {
    const ip = getClientIp(request);
    const rl = rateLimit({ key: `forgot:${ip}`, limit: 10, windowMs: 15 * 60 * 1000 });
    if (!rl.allowed) return apiError("Too many requests. Please wait.", 429);

    const { email } = await request.json();
    const cleanEmail = String(email || "").trim().toLowerCase();
    if (!cleanEmail) return apiError("Email is required", 400);

    await connectDB();
    const user = await User.findOne({ email: cleanEmail });

    // Always return generic success to prevent email enumeration
    if (user && user.status === "active") {
      const rawToken = generateSecureToken(32);
      await VerificationToken.create({
        identifier: user.email,
        tokenHash: hashToken(rawToken),
        type: "password_reset",
        expiresAt: new Date(Date.now() + 60 * 60 * 1000),
      });
      const resetUrl = `${getAppUrl()}/reset-password?token=${rawToken}`;
      const tpl = emailTemplates.passwordReset({ name: user.name, resetUrl });
      await sendEmail({ to: user.email, subject: tpl.subject, html: tpl.html });
    }

    return apiSuccess({
      message: "If an account exists for that email, a password reset link has been sent.",
    });
  } catch (err) {
    return handleApiError(err, "POST /api/auth/forgot-password");
  }
}

