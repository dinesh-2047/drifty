import dotenv from "dotenv";
dotenv.config({ path: ".env.local" });
dotenv.config();

import mongoose from "mongoose";
import bcrypt from "bcryptjs";

const uri = process.env.MONGODB_URI;
if (!uri) {
  console.error("MONGODB_URI is required to run scripts/seed.mjs. Copy .env.example to .env.local first.");
  process.exit(1);
}

const PHOTOS = [
  "https://images.unsplash.com/photo-1551028719-00167b16eac5?auto=format&fit=crop&w=900&q=80",
  "https://images.unsplash.com/photo-1576566588028-4147f3842f27?auto=format&fit=crop&w=900&q=80",
  "https://images.unsplash.com/photo-1521572163474-6864f9cf17ab?auto=format&fit=crop&w=900&q=80",
  "https://images.unsplash.com/photo-1556821840-3a63f95609a7?auto=format&fit=crop&w=900&q=80",
  "https://images.unsplash.com/photo-1542272604-787c3835535d?auto=format&fit=crop&w=900&q=80",
  "https://images.unsplash.com/photo-1591047139829-d91aecb6caea?auto=format&fit=crop&w=900&q=80",
  "https://images.unsplash.com/photo-1523398002811-999ca8dec234?auto=format&fit=crop&w=900&q=80",
  "https://images.unsplash.com/photo-1515886657613-9f3515b0c78f?auto=format&fit=crop&w=900&q=80",
  "https://images.unsplash.com/photo-1548036328-c9fa89d128fa?auto=format&fit=crop&w=900&q=80",
  "https://images.unsplash.com/photo-1552374196-1ab2a1c593e8?auto=format&fit=crop&w=900&q=80",
  "https://images.unsplash.com/photo-1529139574466-a303027c1d8b?auto=format&fit=crop&w=900&q=80",
  "https://images.unsplash.com/photo-1539109136881-3be0616acf4b?auto=format&fit=crop&w=900&q=80",
];

const CATEGORIES = [
  { name: "T-shirts", slug: "t-shirts", accentColor: "#D4FF3F", displayOrder: 1 },
  { name: "Shirts", slug: "shirts", accentColor: "#A6DDFF", displayOrder: 2 },
  { name: "Hoodies", slug: "hoodies", accentColor: "#B9A5FF", displayOrder: 3 },
  { name: "Sweatshirts", slug: "sweatshirts", accentColor: "#FF90C2", displayOrder: 4 },
  { name: "Jackets", slug: "jackets", accentColor: "#FF7849", displayOrder: 5 },
  { name: "Jeans", slug: "jeans", accentColor: "#A6DDFF", displayOrder: 6 },
  { name: "Cargo Pants", slug: "cargo-pants", accentColor: "#D4FF3F", displayOrder: 7 },
  { name: "Trousers", slug: "trousers", accentColor: "#B9A5FF", displayOrder: 8 },
  { name: "Shorts", slug: "shorts", accentColor: "#FF7849", displayOrder: 9 },
  { name: "Sweaters", slug: "sweaters", accentColor: "#FF90C2", displayOrder: 10 },
  { name: "Dresses", slug: "dresses", accentColor: "#FF90C2", displayOrder: 11 },
  { name: "Accessories", slug: "accessories", accentColor: "#D4FF3F", displayOrder: 12 },
  { name: "Shoes", slug: "shoes", accentColor: "#FF7849", displayOrder: 13 },
  { name: "Bags", slug: "bags", accentColor: "#B9A5FF", displayOrder: 14 },
  { name: "Caps", slug: "caps", accentColor: "#A6DDFF", displayOrder: 15 },
];

const COLLECTIONS = [
  { name: "90s Vintage Vault", slug: "vintage-vault", tagline: "Archival Patina", accentColor: "#FF7849", isFeatured: true, displayOrder: 1, banner: { url: PHOTOS[0] } },
  { name: "Streetwear Edit", slug: "streetwear-edit", tagline: "Boxy & Heavyweight", accentColor: "#D4FF3F", isFeatured: true, displayOrder: 2, banner: { url: PHOTOS[6] } },
  { name: "Premium Thrift", slug: "premium-thrift", tagline: "Grail Labels, Fair Prices", accentColor: "#B9A5FF", isFeatured: true, displayOrder: 3, banner: { url: PHOTOS[5] } },
  { name: "Y2K Afterparty", slug: "y2k-afterparty", tagline: "2000s Silhouettes", accentColor: "#FF90C2", isFeatured: false, displayOrder: 4, banner: { url: PHOTOS[7] } },
];

const BRANDS = ["Carhartt", "Nike", "Adidas", "Levi's", "Ralph Lauren", "Champion", "Dickies", "Zara Archive", "Uniqlo", "Tommy Hilfiger", "Stüssy", "Gap Vintage"];
const CONDITIONS = ["new_with_tags", "like_new", "excellent", "very_good", "good"];
const AESTHETICS = ["Streetwear", "Vintage", "Y2K", "Old Money", "Minimalist", "Oversized", "Grunge", "Retro", "Casual", "Korean Fashion", "Workwear", "Sportswear"];
const COLORS = ["Black", "Cream", "Navy", "Olive", "Grey", "Blue", "Brown", "White", "Beige", "Red"];
const SIZES = ["S", "M", "L", "XL", "XXL", "30", "32", "34"];
const FITS = ["oversized", "boxy", "relaxed", "regular", "wide-leg"];
const GENDERS = ["men", "women", "unisex"];

const PRODUCT_NAMES = [
  "Washed Boxy Graphic Tee", "Heavyweight Workwear Chore Jacket", "Faded 90s College Hoodie",
  "Relaxed Carpenter Denim", "Cropped Racing Windbreaker", "Oversized Striped Oxford Shirt",
  "Charcoal Baggy Cargo Pants", "Vintage Fleece Quarter-Zip", "Sun-Faded Band Tee",
  "Pleated Wide-Leg Trousers", "Distressed Trucker Jacket", "Y2K Track Jacket",
  "Cable Knit Fisherman Sweater", "Retro Colorblock Sweatshirt", "Raw Edge Jorts",
  "Corduroy Button-Down Shirt", "Puffer Vest Utility Layer", "Archival Leather Shoulder Bag",
  "Embroidered Dad Cap", "90s Running Wind Pants", "Double-Knee Canvas Pants",
  "Checkered Flannel Overshirt", "Thermal Waffle Knit Longsleeve", "Varsity Bomber Jacket",
  "Selvedge Straight Leg Jeans", "Mesh Basketball Jersey", "Satin Slip Midi Dress",
  "Ribbed Cardigan Cropped", "Parachute Nylon Cargos", "Retro Ringer Tee",
  "Canvas Messenger Tote", "Suede Loafers Classic", "Nylon Running Shorts",
  "Wool Blend Overcoat", "Graphic Skate Hoodie", "Acid Wash Denim Vest",
  "Mockneck Heavy Sweatshirt", "Linen Summer Resort Shirt", "Cargo Utility Skirt",
  "Contrast Stitch Work Shirt", "Deadstock Cotton Bucket Hat", "Heavy Terry Zip Hoodie",
];

const PRICES_RUPEES = [279, 349, 399, 449, 499, 599, 699, 749, 799, 899, 999, 1199, 1299, 1499, 1799, 1999, 2499];

await mongoose.connect(uri, { dbName: process.env.MONGODB_DB_NAME || "drifty" });
const db = mongoose.connection.db;

console.log("Seeding Drifty development database...");

// Categories
const catIds = [];
for (const c of CATEGORIES) {
  const res = await db.collection("categories").findOneAndUpdate(
    { slug: c.slug },
    { $set: { ...c, isVisible: true, description: `Curated pre-owned ${c.name.toLowerCase()}`, updatedAt: new Date() }, $setOnInsert: { createdAt: new Date() } },
    { upsert: true, returnDocument: "after" }
  );
  catIds.push(res._id);
}

// Collections
const colIds = [];
for (const col of COLLECTIONS) {
  const res = await db.collection("collections").findOneAndUpdate(
    { slug: col.slug },
    { $set: { ...col, isVisible: true, updatedAt: new Date() }, $setOnInsert: { createdAt: new Date() } },
    { upsert: true, returnDocument: "after" }
  );
  colIds.push(res._id);
}

// Products (42 realistic thrift items, including 3 sold-out archive pieces)
const seededProductIds = [];
for (let i = 0; i < PRODUCT_NAMES.length; i++) {
  const name = PRODUCT_NAMES[i];
  const priceRupees = PRICES_RUPEES[i % PRICES_RUPEES.length];
  const sellingPricePaise = priceRupees * 100;
  const origRupees = Math.round(priceRupees * (2.4 + (i % 3) * 0.4));
  const originalRetailPricePaise = origRupees * 100;
  const discountPercent = Math.round(((origRupees - priceRupees) / origRupees) * 100);
  const costPricePaise = Math.round(sellingPricePaise * 0.32);
  const slug = name.toLowerCase().replace(/[^a-z0-9]+/g, "-") + `-${String(i + 1).padStart(2, "0")}`;
  const sku = `DRF-SEED-${String(i + 1).padStart(3, "0")}`;
  const isArchived = i >= 39;

  const doc = {
    name,
    sku,
    slug,
    description: `Curated 1-of-1 ${name.toLowerCase()} sourced and inspected by the Drifty team. Washed, steamed, and flat-lay measured so you know the exact fit before buying.`,
    originalBrand: BRANDS[i % BRANDS.length],
    category: catIds[i % catIds.length],
    gender: GENDERS[i % GENDERS.length],
    aesthetics: [AESTHETICS[i % AESTHETICS.length], AESTHETICS[(i + 3) % AESTHETICS.length]],
    originalRetailPricePaise,
    sellingPricePaise,
    costPricePaise,
    discountPercent,
    labelSize: SIZES[i % SIZES.length],
    fitType: FITS[i % FITS.length],
    measurementsCm: {
      chest: 100 + (i % 6) * 4,
      shoulder: 48 + (i % 4) * 2,
      length: 66 + (i % 5) * 3,
      waist: i % 3 === 0 ? 78 + (i % 5) * 3 : null,
    },
    color: COLORS[i % COLORS.length],
    material: i % 2 === 0 ? "100% Heavyweight Cotton" : "Cotton / Poly Blend",
    condition: CONDITIONS[i % CONDITIONS.length],
    quantity: isArchived ? 0 : 1,
    reservedQuantity: 0,
    soldQuantity: isArchived ? 1 : 0,
    isOneOfOne: true,
    inventoryStatus: isArchived ? "sold_out" : "available",
    intakeStage: isArchived ? "sold" : "listed",
    images: [
      { url: PHOTOS[i % PHOTOS.length], isPrimary: true, alt: name, order: 0 },
      { url: PHOTOS[(i + 2) % PHOTOS.length], isPrimary: false, alt: `${name} alternate view`, order: 1 },
    ],
    defectDescription: CONDITIONS[i % CONDITIONS.length] === "good" ? "Light natural fade around collar consistent with age." : "",
    careInstructions: "Cold gentle wash inside out. Line dry in shade.",
    weightGrams: 350 + (i % 4) * 150,
    tags: ["thrift", "1-of-1", BRANDS[i % BRANDS.length].toLowerCase()],
    collections: [colIds[i % colIds.length]],
    isFeatured: i < 8,
    isTrending: i % 3 === 0,
    isBestSeller: i % 4 === 0,
    isReturnable: true,
    returnWindowDays: 7,
    codEligible: true,
    isPublished: true,
    popularityScore: 100 - i,
    wishlistCount: (i * 3) % 25,
    updatedAt: new Date(),
  };

  const res = await db.collection("products").findOneAndUpdate(
    { sku },
    { $set: doc, $setOnInsert: { createdAt: new Date(Date.now() - i * 3600000 * 6) } },
    { upsert: true, returnDocument: "after" }
  );
  seededProductIds.push(res._id);
}

// Drops (1 live, 1 upcoming scheduled)
await db.collection("drops").findOneAndUpdate(
  { slug: "sunday-streetwear-drop-01" },
  {
    $set: {
      name: "Sunday Streetwear Drop 01",
      slug: "sunday-streetwear-drop-01",
      subtitle: "Boxy tees, faded hoodies & archival workwear.",
      description: "Our signature weekly drop featuring handpicked 1-of-1 streetwear gems.",
      banner: { url: PHOTOS[6] },
      accentColor: "#D4FF3F",
      releaseAt: new Date(Date.now() - 3600000 * 12),
      status: "live",
      isVisible: true,
      productIds: seededProductIds.slice(0, 8),
      updatedAt: new Date(),
    },
    $setOnInsert: { subscribers: [], createdAt: new Date() },
  },
  { upsert: true }
);

await db.collection("drops").findOneAndUpdate(
  { slug: "90s-y2k-vault-drop-02" },
  {
    $set: {
      name: "90s & Y2K Vault Drop 02",
      slug: "90s-y2k-vault-drop-02",
      subtitle: "Early 2000s jackets, track tops & baggy denim.",
      description: "Subscribe to lock in an email alert the moment this capsule goes live.",
      banner: { url: PHOTOS[7] },
      accentColor: "#FF90C2",
      releaseAt: new Date(Date.now() + 3600000 * 24 * 3),
      status: "scheduled",
      isVisible: true,
      productIds: seededProductIds.slice(8, 16),
      updatedAt: new Date(),
    },
    $setOnInsert: { subscribers: [], createdAt: new Date() },
  },
  { upsert: true }
);

// Development Coupons
const coupons = [
  { code: "FIRST10", description: "10% off your first order", type: "percentage", value: 10, maxDiscountPaise: 50000, minOrderValuePaise: 49900, perUserLimit: 1, firstOrderOnly: true, isActive: true },
  { code: "DRIFTY150", description: "₹150 off orders above ₹999", type: "fixed", value: 15000, minOrderValuePaise: 99900, perUserLimit: 2, isActive: true },
  { code: "FREESHIP", description: "Free shipping on any order", type: "free_shipping", value: 0, minOrderValuePaise: 29900, perUserLimit: 5, isActive: true },
];
for (const c of coupons) {
  await db.collection("coupons").findOneAndUpdate(
    { code: c.code },
    { $set: { ...c, updatedAt: new Date() }, $setOnInsert: { usageCount: 0, createdAt: new Date() } },
    { upsert: true }
  );
}

// Bundles
await db.collection("bundles").findOneAndUpdate(
  { slug: "street-starter-fit" },
  {
    $set: {
      name: "Street Starter Full Fit",
      slug: "street-starter-fit",
      description: "Complete 3-piece curated streetwear outfit at 15% off bundle pricing.",
      productIds: seededProductIds.slice(0, 3),
      discountPercent: 15,
      aesthetic: "Streetwear",
      isActive: true,
    },
  },
  { upsert: true }
);

// Dev test customer account (clearly dev-only)
const demoHash = await bcrypt.hash("DriftyDemo123!", 12);
await db.collection("users").findOneAndUpdate(
  { email: "demo@drifty.local" },
  {
    $set: {
      name: "Demo Thrifter",
      email: "demo@drifty.local",
      passwordHash: demoHash,
      role: "customer",
      status: "active",
      emailVerified: new Date(),
      authProviders: ["credentials"],
      loyaltyPoints: 250,
      storeCreditPaise: 20000,
      referralCode: "DRFDEMO1",
      updatedAt: new Date(),
    },
    $setOnInsert: { createdAt: new Date(), totalSpentPaise: 0, orderCount: 0 },
  },
  { upsert: true }
);

// Default Store Settings
await db.collection("settings").findOneAndUpdate(
  { key: "store" },
  {
    $set: {
      key: "store",
      storeName: "drifty",
      tagline: "Thrift Different.",
      shipping: {
        flatChargePaise: 7900,
        freeThresholdPaise: 99900,
        codFeePaise: 4900,
        codEnabled: true,
        codMaxOrderPaise: 500000,
        restrictedPincodes: [],
        defaultEstimateDays: "4–6 business days",
      },
      inventory: { reservationMinutes: 15, lowStockThreshold: 1 },
      returns: { windowDays: 7, allowExchange: true },
      loyalty: { enabled: true, pointsPerHundredRupees: 5, pointValuePaise: 100, referralBonusPoints: 100 },
      tax: { gstIncluded: true, gstRatePercent: 5 },
    },
  },
  { upsert: true }
);

console.log(`Seed complete: ${CATEGORIES.length} categories, ${COLLECTIONS.length} collections, ${PRODUCT_NAMES.length} products, 2 drops, 3 coupons.`);
console.log("Demo customer (dev only): demo@drifty.local / DriftyDemo123!");
console.log("Create your super admin securely using: npm run setup:admin (after setting INITIAL_ADMIN_EMAIL & INITIAL_ADMIN_PASSWORD in .env.local)");
await mongoose.disconnect();

