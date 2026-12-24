import bcrypt from "bcryptjs";
import connectDB from "@/lib/db";
import { User, VerificationToken } from "@/models";
import { apiSuccess, apiError, handleApiError } from "@/lib/api-response";
import { hashToken } from "@/lib/security";

export async function POST(request) {
  try {
    const { token, password } = await request.json();
    if (!token || !password || String(password).length < 8) {
      return apiError("Valid token and password (min 8 chars) are required.", 400);
    }

    await connectDB();
    const record = await VerificationToken.findOne({
      tokenHash: hashToken(token),
      type: "password_reset",
      usedAt: null,
      expiresAt: { $gt: new Date() },
    });

    if (!record) {
      return apiError("Reset link is invalid or has expired.", 400);
    }

    const passwordHash = await bcrypt.hash(String(password), 12);
    await User.findOneAndUpdate(
      { email: record.identifier },
      { passwordHash, failedLoginAttempts: 0, lockUntil: null }
    );
    record.usedAt = new Date();
    await record.save();

    return apiSuccess({ message: "Password updated successfully. You can now sign in." });
  } catch (err) {
    return handleApiError(err, "POST /api/auth/reset-password");
  }
}

