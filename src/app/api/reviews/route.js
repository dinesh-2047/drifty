import connectDB from "@/lib/db";
import { Review, Order } from "@/models";
import { reviewSchema } from "@/validators";
import { requireAuth } from "@/lib/auth-guard";
import { apiSuccess, handleApiError } from "@/lib/api-response";

export async function GET(request) {
  try {
    const { searchParams } = new URL(request.url);
    const productId = searchParams.get("productId");
    await connectDB();
    const filter = { status: "approved" };
    if (productId) filter.productId = productId;
    const reviews = await Review.find(filter)
      .populate("userId", "name")
      .sort({ createdAt: -1 })
      .limit(40)
      .lean();
    return apiSuccess(reviews);
  } catch (err) {
    return handleApiError(err, "GET /api/reviews");
  }
}

export async function POST(request) {
  try {
    const user = await requireAuth();
    const body = await request.json();
    const parsed = reviewSchema.parse(body);

    await connectDB();
    let isVerifiedPurchase = false;
    if (parsed.orderId || parsed.productId) {
      const orderQuery = {
        userId: user.id,
        status: { $in: ["delivered", "confirmed", "shipped"] },
      };
      if (parsed.orderId) orderQuery._id = parsed.orderId;
      if (parsed.productId) orderQuery["items.productId"] = parsed.productId;
      const found = await Order.findOne(orderQuery).select("_id").lean();
      isVerifiedPurchase = Boolean(found);
    }

    const review = await Review.create({
      productId: parsed.productId || null,
      orderId: parsed.orderId || null,
      userId: user.id,
      reviewType: parsed.reviewType,
      rating: parsed.rating,
      title: parsed.title,
      comment: parsed.comment,
      images: parsed.images,
      isVerifiedPurchase,
      status: "approved",
    });

    return apiSuccess(review, 201);
  } catch (err) {
    return handleApiError(err, "POST /api/reviews");
  }
}

