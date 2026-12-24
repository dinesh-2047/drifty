import { NextResponse } from "next/server";
import connectDB from "@/lib/db";
import { User, VerificationToken } from "@/models";
import { hashToken } from "@/lib/security";
import { getAppUrl } from "@/config/env";

export async function GET(request) {
  try {
    const { searchParams } = new URL(request.url);
    const token = searchParams.get("token");
    if (!token) {
      return NextResponse.redirect(`${getAppUrl()}/login?verified=invalid`);
    }

    await connectDB();
    const record = await VerificationToken.findOne({
      tokenHash: hashToken(token),
      type: "email_verify",
      usedAt: null,
      expiresAt: { $gt: new Date() },
    });

    if (!record) {
      return NextResponse.redirect(`${getAppUrl()}/login?verified=expired`);
    }

    await User.findOneAndUpdate(
      { email: record.identifier },
      { emailVerified: new Date() }
    );
    record.usedAt = new Date();
    await record.save();

    return NextResponse.redirect(`${getAppUrl()}/login?verified=success`);
  } catch {
    return NextResponse.redirect(`${getAppUrl()}/login?verified=error`);
  }
}

