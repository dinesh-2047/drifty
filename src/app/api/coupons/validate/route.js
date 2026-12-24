import connectDB from "@/lib/db";
import { Coupon } from "@/models";
import { validateCoupon } from "@/services/pricing.service";
import { apiSuccess, handleApiError } from "@/lib/api-response";
import { getSessionUser } from "@/lib/auth-guard";

export async function POST(request) {
  try {
    const body = await request.json();
    const user = await getSessionUser();
    await connectDB();
    const result = await validateCoupon({
      code: body.code,
      subtotalPaise: Number(body.subtotalPaise) || 0,
      items: body.items || [],
      userId: user?.id || null,
      email: body.email || user?.email || "",
    });
    return apiSuccess({
      code: result.coupon.code,
      type: result.coupon.type,
      discountPaise: result.discountPaise,
      freeShipping: result.freeShipping,
      description: result.coupon.description,
    });
  } catch (err) {
    return handleApiError(err, "POST /api/coupons/validate");
  }
}

