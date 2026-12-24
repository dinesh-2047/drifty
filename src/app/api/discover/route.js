import connectDB from "@/lib/db";
import { Product } from "@/models";
import { apiSuccess, handleApiError } from "@/lib/api-response";
import { rupeesToPaise } from "@/utils/currency";

export async function GET(request) {
  try {
    const { searchParams } = new URL(request.url);
    await connectDB();

    const mode = searchParams.get("mode") || "roulette";
    const filter = { isPublished: true, inventoryStatus: "available" };

    if (mode === "fit_finder") {
      const chest = Number(searchParams.get("chest")) || 0;
      const waist = Number(searchParams.get("waist")) || 0;
      const fit = searchParams.get("fit") || "oversized";
      const tolerance = fit === "oversized" ? 14 : fit === "relaxed" ? 10 : 6;

      if (chest > 0) {
        filter["measurementsCm.chest"] = { $gte: chest - 2, $lte: chest + tolerance };
      }
      if (waist > 0) {
        filter["measurementsCm.waist"] = { $gte: waist - 3, $lte: waist + 6 };
      }
      const matches = await Product.find(filter).sort({ popularityScore: -1 }).limit(16).lean();
      return apiSuccess({ products: matches, mode });
    }

    // Drifty Roulette random pick
    const size = searchParams.get("size");
    const aesthetic = searchParams.get("aesthetic");
    const maxBudget = Number(searchParams.get("maxBudget")) || 0;

    if (size) filter.labelSize = size;
    if (aesthetic) filter.aesthetics = aesthetic;
    if (maxBudget > 0) filter.sellingPricePaise = { $lte: rupeesToPaise(maxBudget) };

    const sample = await Product.aggregate([
      { $match: filter },
      { $sample: { size: 1 } },
    ]);

    return apiSuccess({ product: sample[0] || null, mode });
  } catch (err) {
    return handleApiError(err, "GET /api/discover");
  }
}

