import mongoose from "mongoose";

const expenseSchema = new mongoose.Schema(
  {
    title: { type: String, required: true, trim: true },
    category: {
      type: String,
      enum: ["sourcing", "cleaning", "packaging", "shipping", "marketing", "photography", "software", "operations", "other"],
      required: true,
      index: true,
    },
    amountPaise: { type: Number, required: true, min: 1 },
    date: { type: Date, default: Date.now, index: true },
    vendor: { type: String, default: "" },
    notes: { type: String, default: "" },
    receiptUrl: { type: String, default: "" },
    recordedBy: { type: mongoose.Schema.Types.ObjectId, ref: "User", default: null },
  },
  { timestamps: true }
);

const mediaAssetSchema = new mongoose.Schema(
  {
    url: { type: String, required: true },
    publicId: { type: String, required: true, unique: true, index: true },
    resourceType: { type: String, enum: ["image", "video"], default: "image" },
    folder: { type: String, default: "drifty/general", index: true },
    alt: { type: String, default: "" },
    width: { type: Number, default: 0 },
    height: { type: Number, default: 0 },
    bytes: { type: Number, default: 0 },
    format: { type: String, default: "" },
    isPrivate: { type: Boolean, default: false },
    uploadedBy: { type: mongoose.Schema.Types.ObjectId, ref: "User", default: null },
  },
  { timestamps: true }
);

const homepageContentSchema = new mongoose.Schema(
  {
    key: { type: String, required: true, unique: true, default: "default" },
    status: { type: String, enum: ["draft", "published"], default: "published" },
    announcements: [
      {
        text: { type: String, required: true },
        link: { type: String, default: "/shop" },
        isActive: { type: Boolean, default: true },
      },
    ],
    hero: {
      badgeText: { type: String, default: "CURATED THRIFT" },
      headline: { type: String, default: "Curated thrift.\nWorn your way." },
      subheadline: {
        type: String,
        default: "One-of-one pre-owned, vintage, and streetwear pieces inspected and measured before every drop.",
      },
      primaryCtaText: { type: String, default: "Shop All" },
      primaryCtaLink: { type: String, default: "/shop" },
      secondaryCtaText: { type: String, default: "New Drops" },
      secondaryCtaLink: { type: String, default: "/drops" },
      mainImageUrl: { type: String, default: "" },
      secondaryImageUrl: { type: String, default: "" },
      stickerTop: { type: String, default: "" },
      stickerBottom: { type: String, default: "" },
    },
    galleryImages: [
      {
        imageUrl: { type: String, required: true },
        alt: { type: String, default: "" },
        tag: { type: String, default: "" },
        link: { type: String, default: "" },
      },
    ],
    sectionOrder: {
      type: [String],
      default: [
        "marquee",
        "fresh_drops",
        "categories",
        "trending",
        "aesthetics",
        "under_499",
        "collections",
        "under_999",
        "how_it_works",
        "best_sellers",
        "sustainability",
        "gallery",
        "reviews",
        "faq",
        "newsletter",
      ],
    },
    faqs: [
      {
        question: { type: String, required: true },
        answer: { type: String, required: true },
        order: { type: Number, default: 0 },
      },
    ],
    banners: [
      {
        title: String,
        subtitle: String,
        imageUrl: String,
        link: String,
        bgColor: { type: String, default: "#D4FF3F" },
        isActive: { type: Boolean, default: true },
      },
    ],
    policies: {
      about: { type: String, default: "" },
      shippingPolicy: { type: String, default: "" },
      returnPolicy: { type: String, default: "" },
      privacyPolicy: { type: String, default: "" },
      terms: { type: String, default: "" },
    },
    socialLinks: {
      instagram: { type: String, default: "https://instagram.com/drifty.in" },
      whatsapp: { type: String, default: "" },
      email: { type: String, default: "hello@drifty.in" },
    },
    seo: {
      title: { type: String, default: "Drifty — Thrift Different. | Curated Gen Z Thrift Store" },
      description: {
        type: String,
        default: "Shop curated one-of-one vintage, Y2K, and streetwear thrift clothing online in India.",
      },
    },
    updatedBy: { type: mongoose.Schema.Types.ObjectId, ref: "User", default: null },
  },
  { timestamps: true }
);

const settingsSchema = new mongoose.Schema(
  {
    key: { type: String, required: true, unique: true, default: "store" },
    storeName: { type: String, default: "drifty" },
    tagline: { type: String, default: "Thrift Different." },
    supportEmail: { type: String, default: "support@drifty.in" },
    whatsappNumber: { type: String, default: "+919876543210" },
    shipping: {
      flatChargePaise: { type: Number, default: 7900 },
      freeThresholdPaise: { type: Number, default: 99900 },
      codFeePaise: { type: Number, default: 4900 },
      codEnabled: { type: Boolean, default: true },
      codMaxOrderPaise: { type: Number, default: 500000 },
      restrictedPincodes: [{ type: String }],
      defaultEstimateDays: { type: String, default: "4–6 business days" },
    },
    inventory: {
      reservationMinutes: { type: Number, default: 15, min: 5, max: 60 },
      lowStockThreshold: { type: Number, default: 1 },
    },
    returns: {
      windowDays: { type: Number, default: 7 },
      allowExchange: { type: Boolean, default: true },
    },
    loyalty: {
      enabled: { type: Boolean, default: true },
      pointsPerHundredRupees: { type: Number, default: 5 },
      pointValuePaise: { type: Number, default: 100 },
      referralBonusPoints: { type: Number, default: 100 },
      expiryDays: { type: Number, default: 365 },
    },
    tax: {
      gstIncluded: { type: Boolean, default: true },
      gstRatePercent: { type: Number, default: 5 },
    },
  },
  { timestamps: true }
);

const auditLogSchema = new mongoose.Schema(
  {
    actorId: { type: mongoose.Schema.Types.ObjectId, ref: "User", default: null, index: true },
    actorEmail: { type: String, default: "" },
    actorRole: { type: String, default: "" },
    action: { type: String, required: true, index: true },
    entityType: { type: String, required: true, index: true },
    entityId: { type: String, default: "" },
    summary: { type: String, default: "" },
    changes: { type: mongoose.Schema.Types.Mixed, default: {} },
    ip: { type: String, default: "" },
  },
  { timestamps: true }
);
auditLogSchema.index({ createdAt: -1 });

// Unique Drifty features: Bundles & Sell to Drifty
const bundleSchema = new mongoose.Schema(
  {
    name: { type: String, required: true, trim: true },
    slug: { type: String, required: true, unique: true, lowercase: true },
    description: { type: String, default: "" },
    imageUrl: { type: String, default: "" },
    productIds: [{ type: mongoose.Schema.Types.ObjectId, ref: "Product", required: true }],
    discountPercent: { type: Number, default: 15, min: 1, max: 60 },
    isActive: { type: Boolean, default: true },
    aesthetic: { type: String, default: "Streetwear" },
  },
  { timestamps: true }
);

const sellSubmissionSchema = new mongoose.Schema(
  {
    submissionNumber: { type: String, required: true, unique: true },
    userId: { type: mongoose.Schema.Types.ObjectId, ref: "User", default: null },
    sellerName: { type: String, required: true },
    sellerEmail: { type: String, required: true, lowercase: true },
    sellerPhone: { type: String, required: true },
    itemTitle: { type: String, required: true },
    brand: { type: String, default: "Unbranded" },
    category: { type: String, required: true },
    size: { type: String, required: true },
    condition: { type: String, required: true },
    description: { type: String, default: "" },
    expectedPricePaise: { type: Number, required: true },
    offerPricePaise: { type: Number, default: null },
    images: [{ url: String, publicId: String }],
    status: {
      type: String,
      enum: ["submitted", "under_review", "offer_made", "accepted", "rejected", "received", "completed"],
      default: "submitted",
      index: true,
    },
    adminNote: { type: String, default: "" },
    reviewedBy: { type: mongoose.Schema.Types.ObjectId, ref: "User", default: null },
    reviewedAt: { type: Date, default: null },
  },
  { timestamps: true }
);

export const Expense =
  mongoose.models.Expense || mongoose.model("Expense", expenseSchema);
export const MediaAsset =
  mongoose.models.MediaAsset || mongoose.model("MediaAsset", mediaAssetSchema);
export const HomepageContent =
  mongoose.models.HomepageContent ||
  mongoose.model("HomepageContent", homepageContentSchema);
export const Settings =
  mongoose.models.Settings || mongoose.model("Settings", settingsSchema);
export const AuditLog =
  mongoose.models.AuditLog || mongoose.model("AuditLog", auditLogSchema);
export const Bundle =
  mongoose.models.Bundle || mongoose.model("Bundle", bundleSchema);
export const SellSubmission =
  mongoose.models.SellSubmission ||
  mongoose.model("SellSubmission", sellSubmissionSchema);

