import { getAppUrl, integrations } from "@/config/env";
import connectDB from "@/lib/db";
import { Product, Category, Collection, Drop } from "@/models";

export const dynamic = "force-dynamic";

export default async function sitemap() {
  const base = getAppUrl();
  const staticPaths = [
    "",
    "/shop",
    "/men",
    "/women",
    "/unisex",
    "/new-arrivals",
    "/vintage",
    "/collections",
    "/drops",
    "/steals",
    "/archive",
    "/fit-finder",
    "/roulette",
    "/bundles",
    "/mystery-box",
    "/sell-to-drifty",
    "/about",
    "/contact",
    "/faq",
    "/size-guide",
    "/condition-guide",
  ].map((p) => ({
    url: `${base}${p}`,
    lastModified: new Date(),
    changeFrequency: p === "" ? "daily" : "weekly",
    priority: p === "" ? 1 : 0.7,
  }));

  if (!integrations.hasMongo()) return staticPaths;

  try {
    await connectDB();
    const [products, categories, collections, drops] = await Promise.all([
      Product.find({ isPublished: true }).select("slug updatedAt").limit(500).lean(),
      Category.find({ isVisible: true }).select("slug updatedAt").lean(),
      Collection.find({ isVisible: true }).select("slug updatedAt").lean(),
      Drop.find({ isVisible: true }).select("slug updatedAt").lean(),
    ]);

    return [
      ...staticPaths,
      ...products.map((p) => ({
        url: `${base}/product/${p.slug}`,
        lastModified: p.updatedAt || new Date(),
        priority: 0.8,
      })),
      ...categories.map((c) => ({
        url: `${base}/category/${c.slug}`,
        lastModified: c.updatedAt || new Date(),
        priority: 0.7,
      })),
      ...collections.map((c) => ({
        url: `${base}/collections/${c.slug}`,
        lastModified: c.updatedAt || new Date(),
        priority: 0.7,
      })),
      ...drops.map((d) => ({
        url: `${base}/drops/${d.slug}`,
        lastModified: d.updatedAt || new Date(),
        priority: 0.8,
      })),
    ];
  } catch {
    return staticPaths;
  }
}

