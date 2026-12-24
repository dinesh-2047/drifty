import connectDB from "@/lib/db";
import { Drop } from "@/models";
import { apiSuccess, apiError, handleApiError } from "@/lib/api-response";
import { getSessionUser } from "@/lib/auth-guard";

export async function POST(request, { params }) {
  try {
    const { slug } = await params;
    const { email } = await request.json();
    const user = await getSessionUser();
    const targetEmail = String(email || user?.email || "").trim().toLowerCase();
    if (!targetEmail || !targetEmail.includes("@")) {
      return apiError("Please enter a valid email address.", 400);
    }

    await connectDB();
    const drop = await Drop.findOne({ slug });
    if (!drop) return apiError("Drop not found", 404);

    const exists = drop.subscribers?.some((s) => s.email === targetEmail);
    if (!exists) {
      drop.subscribers.push({
        email: targetEmail,
        userId: user?.id || null,
        subscribedAt: new Date(),
      });
      await drop.save();
    }

    return apiSuccess({ subscribed: true, message: "We'll remind you when this drop goes live!" });
  } catch (err) {
    return handleApiError(err, "POST /api/drops/[slug]/remind");
  }
}

