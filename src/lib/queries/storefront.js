import connectDB from "@/lib/db";
import { integrations } from "@/config/env";
import { Product, Category, Collection, Drop, HomepageContent, Review, Settings } from "@/models";
import { serializeDoc } from "@/utils/helpers";

export const DEFAULT_HOMEPAGE = {
  announcements: [
    { text: "Free shipping on orders above ₹999", link: "/shop", isActive: true },
  ],
  hero: {
    badgeText: "CURATED THRIFT STORE",
    headline: "Curated thrift.\nWorn your way.",
    subheadline:
      "Handpicked one-of-one vintage, Y2K, and streetwear essentials. Cleaned, flat-lay measured, and ready to wear.",
    primaryCtaText: "Shop All",
    primaryCtaLink: "/shop",
    secondaryCtaText: "New Drops",
    secondaryCtaLink: "/drops",
    mainImageUrl: "",
    secondaryImageUrl: "",
  },
  galleryImages: [],
  faqs: [
    {
      question: "Are all Drifty clothes one-of-one?",
      answer:
        "Most of our curated vintage and thrift pieces are single-piece finds. Once someone buys it, it moves to The Drifty Archive and cannot be restocked.",
    },
    {
      question: "How do I make sure a piece fits me?",
      answer:
        "Never trust vintage tags alone! Every product lists real flat-lay measurements in both cm and inches. Use our Drifty Fit Finder to compare against your favorite clothes.",
    },
    {
      question: "Are the clothes cleaned before shipping?",
      answer:
        "Yes — every piece goes through our intake pipeline: Sourced → Cleaning → Quality Check → Photography → Listed. Any visible flaw is photographed honestly.",
    },
    {
      question: "What is your return policy?",
      answer:
        "Eligible items can be requested for return within 7 days of delivery if measurements don't match or an undisclosed defect is found. Mystery boxes and final-sale archive drops are marked clearly before checkout.",
    },
    {
      question: "Do you offer Cash on Delivery?",
      answer:
        "Yes, COD is available on eligible orders up to ₹5,000 across serviceable Indian pincodes with a nominal COD handling fee.",
    },
  ],
};

export async function safeConnect() {
  if (!integrations.hasMongo()) return false;
  try {
    await connectDB();
    return true;
  } catch {
    return false;
  }
}

export async function getHomepageData() {
  const connected = await safeConnect();
  if (!connected) {
    return {
      dbConnected: false,
      content: DEFAULT_HOMEPAGE,
      categories: [],
      collections: [],
      upcomingDrops: [],
      trending: [],
      freshDrops: [],
      under499: [],
      under999: [],
      bestSellers: [],
      vintage: [],
      streetwear: [],
      reviews: [],
      settings: null,
    };
  }

  const baseFilter = { isPublished: true, inventoryStatus: { $in: ["available", "reserved"] } };
  const productFields =
    "name slug sku originalBrand gender aesthetics sellingPricePaise originalRetailPricePaise discountPercent labelSize fitType color condition quantity reservedQuantity isOneOfOne inventoryStatus images isFeatured isTrending isBestSeller createdAt wishlistCount category";

  const [
    content,
    categories,
    collections,
    upcomingDrops,
    trending,
    freshDrops,
    under499,
    under999,
    bestSellers,
    vintage,
    streetwear,
    reviews,
    settings,
  ] = await Promise.all([
    HomepageContent.findOne({ key: "default" }).lean(),
    Category.find({ isVisible: true }).sort({ displayOrder: 1, name: 1 }).limit(15).lean(),
    Collection.find({ isVisible: true }).sort({ displayOrder: 1, isFeatured: -1 }).limit(6).lean(),
    Drop.find({ isVisible: true, status: { $in: ["scheduled", "live"] } })
      .sort({ releaseAt: 1 })
      .limit(3)
      .lean(),
    Product.find({ ...baseFilter, isTrending: true })
      .select(productFields)
      .sort({ popularityScore: -1, createdAt: -1 })
      .limit(8)
      .lean(),
    Product.find(baseFilter)
      .select(productFields)
      .sort({ createdAt: -1 })
      .limit(8)
      .lean(),
    Product.find({ ...baseFilter, sellingPricePaise: { $lte: 49900 } })
      .select(productFields)
      .sort({ sellingPricePaise: 1 })
      .limit(8)
      .lean(),
    Product.find({ ...baseFilter, sellingPricePaise: { $lte: 99900 } })
      .select(productFields)
      .sort({ discountPercent: -1, createdAt: -1 })
      .limit(8)
      .lean(),
    Product.find({ ...baseFilter, isBestSeller: true })
      .select(productFields)
      .sort({ popularityScore: -1 })
      .limit(8)
      .lean(),
    Product.find({ ...baseFilter, aesthetics: "Vintage" })
      .select(productFields)
      .sort({ createdAt: -1 })
      .limit(4)
      .lean(),
    Product.find({ ...baseFilter, aesthetics: "Streetwear" })
      .select(productFields)
      .sort({ createdAt: -1 })
      .limit(4)
      .lean(),
    Review.find({ status: "approved" })
      .populate("userId", "name")
      .sort({ createdAt: -1 })
      .limit(6)
      .lean(),
    Settings.findOne({ key: "store" }).lean(),
  ]);

  return {
    dbConnected: true,
    content: serializeDoc(content) || DEFAULT_HOMEPAGE,
    categories: serializeDoc(categories),
    collections: serializeDoc(collections),
    upcomingDrops: serializeDoc(upcomingDrops),
    trending: serializeDoc(trending.length ? trending : freshDrops),
    freshDrops: serializeDoc(freshDrops),
    under499: serializeDoc(under499),
    under999: serializeDoc(under999),
    bestSellers: serializeDoc(bestSellers.length ? bestSellers : freshDrops.slice(0, 4)),
    vintage: serializeDoc(vintage),
    streetwear: serializeDoc(streetwear),
    reviews: serializeDoc(reviews),
    settings: serializeDoc(settings),
  };
}

export async function getProductBySlug(slug) {
  const connected = await safeConnect();
  if (!connected) return null;
  const product = await Product.findOne({ slug, isPublished: true })
    .populate("category", "name slug accentColor")
    .populate("collections", "name slug accentColor")
    .populate("dropId", "name slug releaseAt status")
    .lean();
  if (!product) return null;

  // Increment view count asynchronously
  Product.findByIdAndUpdate(product._id, { $inc: { viewCount: 1, popularityScore: 1 } }).catch(() => {});

  const [similar, reviews] = await Promise.all([
    Product.find({
      _id: { $ne: product._id },
      isPublished: true,
      inventoryStatus: { $in: ["available", "reserved"] },
      $or: [
        { category: product.category?._id || product.category },
        { aesthetics: { $in: product.aesthetics || [] } },
      ],
    })
      .sort({ popularityScore: -1, createdAt: -1 })
      .limit(4)
      .lean(),
    Review.find({ productId: product._id, status: "approved" })
      .populate("userId", "name")
      .sort({ createdAt: -1 })
      .limit(20)
      .lean(),
  ]);

  return {
    product: serializeDoc(product),
    similar: serializeDoc(similar),
    reviews: serializeDoc(reviews),
  };
}

export async function queryProducts(searchParams = {}) {
  const connected = await safeConnect();
  if (!connected) {
    return { products: [], total: 0, page: 1, limit: 24, totalPages: 0, categories: [], collections: [] };
  }

  const page = Math.max(1, Number(searchParams.page) || 1);
  const limit = Math.min(48, Math.max(1, Number(searchParams.limit) || 16));
  const skip = (page - 1) * limit;

  const filter = { isPublished: true };
  if (searchParams.archive === "true") {
    filter.inventoryStatus = "sold_out";
  } else if (searchParams.availability === "all") {
    filter.inventoryStatus = { $in: ["available", "reserved", "sold_out"] };
  } else {
    filter.inventoryStatus = { $in: ["available", "reserved"] };
  }

  if (searchParams.gender && ["men", "women", "unisex"].includes(searchParams.gender)) {
    filter.gender = searchParams.gender;
  }

  if (searchParams.category) {
    const cat = await Category.findOne({ slug: searchParams.category }).select("_id").lean();
    if (cat) {
      filter.category = cat._id;
    } else {
      const [categories, collections] = await Promise.all([
        Category.find({ isVisible: true }).sort({ displayOrder: 1 }).lean(),
        Collection.find({ isVisible: true }).sort({ displayOrder: 1 }).lean(),
      ]);
      return {
        products: [],
        total: 0,
        page,
        limit,
        totalPages: 0,
        categories: serializeDoc(categories),
        collections: serializeDoc(collections),
      };
    }
  }

  if (searchParams.collection) {
    const col = await Collection.findOne({ slug: searchParams.collection }).select("_id").lean();
    if (col) filter.collections = col._id;
  }

  if (searchParams.aesthetic) {
    const list = String(searchParams.aesthetic).split(",").filter(Boolean);
    filter.aesthetics = { $in: list };
  }

  if (searchParams.size) {
    filter.labelSize = { $in: String(searchParams.size).split(",").filter(Boolean) };
  }

  if (searchParams.condition) {
    filter.condition = { $in: String(searchParams.condition).split(",").filter(Boolean) };
  }

  if (searchParams.color) {
    filter.color = { $in: String(searchParams.color).split(",").filter(Boolean) };
  }

  if (searchParams.fit) {
    filter.fitType = { $in: String(searchParams.fit).split(",").filter(Boolean) };
  }

  if (searchParams.brand) {
    filter.originalBrand = new RegExp(String(searchParams.brand).replace(/[.*+?^${}()|[\]\\]/g, "\\$&"), "i");
  }

  if (searchParams.minPrice || searchParams.maxPrice) {
    filter.sellingPricePaise = {};
    if (searchParams.minPrice) filter.sellingPricePaise.$gte = Math.round(Number(searchParams.minPrice) * 100);
    if (searchParams.maxPrice) filter.sellingPricePaise.$lte = Math.round(Number(searchParams.maxPrice) * 100);
  }

  if (searchParams.minDiscount) {
    filter.discountPercent = { $gte: Number(searchParams.minDiscount) };
  }

  if (searchParams.q) {
    const rx = new RegExp(String(searchParams.q).replace(/[.*+?^${}()|[\]\\]/g, "\\$&"), "i");
    filter.$or = [
      { name: rx },
      { description: rx },
      { originalBrand: rx },
      { tags: rx },
      { aesthetics: rx },
      { color: rx },
      { sku: rx },
    ];
  }

  let sort = { createdAt: -1 };
  switch (searchParams.sort) {
    case "price_asc":
      sort = { sellingPricePaise: 1 };
      break;
    case "price_desc":
      sort = { sellingPricePaise: -1 };
      break;
    case "popular":
      sort = { popularityScore: -1, createdAt: -1 };
      break;
    case "discount":
      sort = { discountPercent: -1, createdAt: -1 };
      break;
    case "wishlisted":
      sort = { wishlistCount: -1, createdAt: -1 };
      break;
    default:
      sort = { createdAt: -1 };
  }

  const [products, total, categories, collections] = await Promise.all([
    Product.find(filter)
      .populate("category", "name slug")
      .sort(sort)
      .skip(skip)
      .limit(limit)
      .lean(),
    Product.countDocuments(filter),
    Category.find({ isVisible: true }).sort({ displayOrder: 1 }).lean(),
    Collection.find({ isVisible: true }).sort({ displayOrder: 1 }).lean(),
  ]);

  return {
    products: serializeDoc(products),
    total,
    page,
    limit,
    totalPages: Math.ceil(total / limit),
    categories: serializeDoc(categories),
    collections: serializeDoc(collections),
  };
}

