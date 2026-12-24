import connectDB from "@/lib/db";
import { Wishlist, Product } from "@/models";
import { requireAuth } from "@/lib/auth-guard";
import { apiSuccess, apiError, handleApiError } from "@/lib/api-response";

export async function POST(request) {
  try {
    const user = await requireAuth();
    const { productId } = await request.json();
    if (!productId) return apiError("productId required", 400);
    await connectDB();

    const wl = await Wishlist.findOneAndUpdate(
      { userId: user.id },
      { $addToSet: { priceDropAlerts: productId, productIds: productId } },
      { upsert: true, new: true }
    );
    await Product.findByIdAndUpdate(productId, { $inc: { wishlistCount: 1 } });

    return apiSuccess({ enabled: true, wishlist: wl });
  } catch (err) {
    return handleApiError(err, "POST /api/account/wishlist/price-alert");
  }
}

