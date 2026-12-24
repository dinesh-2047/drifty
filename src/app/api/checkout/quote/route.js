import connectDB from "@/lib/db";
import { calculateCheckoutTotals } from "@/services/pricing.service";
import { releaseExpiredReservations } from "@/services/inventory.service";
import { apiSuccess, handleApiError } from "@/lib/api-response";
import { getSessionUser } from "@/lib/auth-guard";

export async function POST(request) {
  try {
    const body = await request.json();
    const user = await getSessionUser();
    await connectDB();

    // Opportunistic expired reservation cleanup
    await releaseExpiredReservations(25);

    const quote = await calculateCheckoutTotals({
      items: body.items || [],
      pincode: body.pincode || "",
      paymentMethod: body.paymentMethod || "razorpay",
      couponCode: body.couponCode || "",
      useStoreCreditPaise: Number(body.useStoreCreditPaise) || 0,
      usePoints: Number(body.usePoints) || 0,
      userId: user?.id || null,
      email: body.email || user?.email || "",
      strictStock: true,
    });

    return apiSuccess({
      items: quote.lineItems,
      pricing: quote.pricing,
      pointsEarned: quote.pointsEarned,
      freeThresholdPaise: quote.freeThresholdPaise,
      amountToFreeShippingPaise: quote.amountToFreeShippingPaise,
      estimatedDays: quote.settings?.shipping?.defaultEstimateDays || "4–6 business days",
    });
  } catch (err) {
    return handleApiError(err, "POST /api/checkout/quote");
  }
}

