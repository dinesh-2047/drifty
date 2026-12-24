import connectDB from "@/lib/db";
import { Category, Product } from "@/models";
import { integrations } from "@/config/env";
import { apiSuccess } from "@/lib/api-response";

export const dynamic = "force-dynamic";

export async function GET() {
  if (!integrations.hasMongo()) {
    return apiSuccess({
      categories: [],
      countsByGender: { men: {}, women: {}, unisex: {} },
      countsBySlug: { men: {}, women: {}, unisex: {} },
      totalsByGender: { men: 0, women: 0, unisex: 0 },
    });
  }

  try {
    await connectDB();
    const [categories, aggCounts] = await Promise.all([
      Category.find({ isVisible: true })
        .select("_id name slug accentColor displayOrder")
        .sort({ displayOrder: 1, name: 1 })
        .lean(),
      Product.aggregate([
        {
          $match: {
            isPublished: true,
            inventoryStatus: { $in: ["available", "reserved"] },
          },
        },
        {
          $group: {
            _id: { category: "$category", gender: "$gender" },
            count: { $sum: 1 },
          },
        },
      ]),
    ]);

    const slugById = new Map(categories.map((c) => [String(c._id), c.slug]));
    const countsByGender = { men: {}, women: {}, unisex: {} };
    const countsBySlug = { men: {}, women: {}, unisex: {} };
    const totalsByGender = { men: 0, women: 0, unisex: 0 };

    for (const row of aggCounts) {
      const catId = String(row._id?.category || "");
      const g = row._id?.gender;
      if (!catId || !["men", "women", "unisex"].includes(g)) continue;
      countsByGender[g][catId] = (countsByGender[g][catId] || 0) + row.count;
      const slug = slugById.get(catId);
      if (slug) {
        countsBySlug[g][slug] = (countsBySlug[g][slug] || 0) + row.count;
      }
      totalsByGender[g] += row.count;
    }

    return apiSuccess({
      categories: categories.map((c) => ({
        _id: String(c._id),
        name: c.name,
        slug: c.slug,
        accentColor: c.accentColor || "#D4FF3F",
      })),
      countsByGender,
      countsBySlug,
      totalsByGender,
    });
  } catch {
    return apiSuccess({
      categories: [],
      countsByGender: { men: {}, women: {}, unisex: {} },
      countsBySlug: { men: {}, women: {}, unisex: {} },
      totalsByGender: { men: 0, women: 0, unisex: 0 },
    });
  }
}
