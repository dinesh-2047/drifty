import bcrypt from "bcryptjs";
import connectDB from "@/lib/db";
import { User, VerificationToken, Referral, Notification } from "@/models";
import { registerSchema } from "@/validators";
import { apiSuccess, apiError, handleApiError } from "@/lib/api-response";
import { generateSecureToken, hashToken, getClientIp } from "@/lib/security";
import { rateLimit } from "@/lib/rate-limit";
import { sendEmail } from "@/services/email.service";
import { emailTemplates } from "@/emails/templates";
import { getAppUrl } from "@/config/env";
import { ROLES } from "@/constants";

export async function POST(request) {
  try {
    const ip = getClientIp(request);
    const rl = rateLimit({ key: `register:${ip}`, limit: 15, windowMs: 15 * 60 * 1000 });
    if (!rl.allowed) {
      return apiError("Too many registration attempts. Try again shortly.", 429);
    }

    const body = await request.json();
    const parsed = registerSchema.parse(body);

    await connectDB();
    const existing = await User.findOne({ email: parsed.email });
    if (existing) {
      return apiError("An account with this email already exists.", 409);
    }

    const passwordHash = await bcrypt.hash(parsed.password, 12);
    const ownRefCode =
      "DRF" + Math.random().toString(36).substring(2, 8).toUpperCase();

    let referrer = null;
    if (parsed.referralCode) {
      referrer = await User.findOne({
        referralCode: parsed.referralCode.toUpperCase(),
      });
    }

    const user = await User.create({
      name: parsed.name,
      email: parsed.email,
      passwordHash,
      phone: parsed.phone || "",
      role: ROLES.CUSTOMER,
      authProviders: ["credentials"],
      referralCode: ownRefCode,
      referredBy: referrer?._id || null,
    });

    if (referrer) {
      await Referral.create({
        referrerId: referrer._id,
        referredUserId: user._id,
        codeUsed: parsed.referralCode.toUpperCase(),
        status: "pending",
        rewardPoints: 100,
      });
    }

    // Create expiring verification token
    const rawToken = generateSecureToken(32);
    await VerificationToken.create({
      identifier: user.email,
      tokenHash: hashToken(rawToken),
      type: "email_verify",
      expiresAt: new Date(Date.now() + 24 * 60 * 60 * 1000),
    });

    const verifyUrl = `${getAppUrl()}/api/auth/verify-email?token=${rawToken}`;
    const welcomeTpl = emailTemplates.welcome({ name: user.name });
    const verifyTpl = emailTemplates.verifyEmail({ name: user.name, verifyUrl });
    sendEmail({ to: user.email, subject: welcomeTpl.subject, html: welcomeTpl.html }).catch(() => {});
    sendEmail({ to: user.email, subject: verifyTpl.subject, html: verifyTpl.html }).catch(() => {});

    await Notification.create({
      userId: user._id,
      type: "system",
      title: "Welcome to Drifty!",
      message: "Use code FIRST10 for 10% off your first thrift order.",
      link: "/shop",
    });

    return apiSuccess(
      {
        id: user._id.toString(),
        name: user.name,
        email: user.email,
        referralCode: user.referralCode,
      },
      201
    );
  } catch (err) {
    return handleApiError(err, "POST /api/auth/register");
  }
}

