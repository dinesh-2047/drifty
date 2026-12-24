import connectDB from "@/lib/db";
import { NewsletterSubscriber } from "@/models";
import { apiSuccess, apiError, handleApiError } from "@/lib/api-response";
import { generateSecureToken } from "@/lib/security";

export async function POST(request) {
  try {
    const { email, name = "", source = "footer" } = await request.json();
    const cleanEmail = String(email || "").trim().toLowerCase();
    if (!cleanEmail || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(cleanEmail)) {
      return apiError("Enter a valid email address.", 400);
    }

    await connectDB();
    await NewsletterSubscriber.findOneAndUpdate(
      { email: cleanEmail },
      {
        email: cleanEmail,
        name,
        source,
        isSubscribed: true,
        unsubscribedAt: null,
        $setOnInsert: { unsubscribeToken: generateSecureToken(16) },
      },
      { upsert: true, new: true }
    );

    return apiSuccess({ subscribed: true }, 201);
  } catch (err) {
    return handleApiError(err, "POST /api/newsletter");
  }
}

export async function DELETE(request) {
  try {
    const { searchParams } = new URL(request.url);
    const token = searchParams.get("token");
    if (!token) return apiError("Unsubscribe token required", 400);
    await connectDB();
    await NewsletterSubscriber.findOneAndUpdate(
      { unsubscribeToken: token },
      { isSubscribed: false, unsubscribedAt: new Date() }
    );
    return apiSuccess({ unsubscribed: true });
  } catch (err) {
    return handleApiError(err, "DELETE /api/newsletter");
  }
}

