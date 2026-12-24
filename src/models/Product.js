import mongoose from "mongoose";
import { CONDITION_GRADES, INVENTORY_STATUSES, INTAKE_STAGES } from "@/constants";

const mediaItemSchema = new mongoose.Schema(
  {
    url: { type: String, required: true },
    publicId: { type: String, default: "" },
    alt: { type: String, default: "" },
    isPrimary: { type: Boolean, default: false },
    order: { type: Number, default: 0 },
  },
  { _id: false }
);

const productSchema = new mongoose.Schema(
  {
    name: { type: String, required: true, trim: true, maxlength: 180 },
    sku: { type: String, required: true, unique: true, uppercase: true, trim: true, index: true },
    slug: { type: String, required: true, unique: true, lowercase: true, index: true },
    description: { type: String, required: true, default: "" },
    originalBrand: { type: String, default: "Unbranded Vintage", trim: true, index: true },
    category: { type: mongoose.Schema.Types.ObjectId, ref: "Category", required: true, index: true },
    subcategory: { type: String, default: "", trim: true },
    gender: { type: String, enum: ["men", "women", "unisex"], default: "unisex", index: true },
    aesthetics: [{ type: String, index: true }],
    // All prices stored in integer paise (₹1 = 100 paise)
    originalRetailPricePaise: { type: Number, default: 0, min: 0 },
    sellingPricePaise: { type: Number, required: true, min: 100, index: true },
    costPricePaise: { type: Number, default: 0, min: 0, select: false },
    discountPercent: { type: Number, default: 0, min: 0, max: 99, index: true },
    // Sizing & fit
    labelSize: { type: String, required: true, trim: true, index: true },
    measuredSize: { type: String, default: "", trim: true },
    fitType: { type: String, default: "regular", trim: true, index: true },
    measurementsCm: {
      chest: { type: Number, default: null },
      shoulder: { type: Number, default: null },
      length: { type: Number, default: null },
      sleeve: { type: Number, default: null },
      waist: { type: Number, default: null },
      inseam: { type: Number, default: null },
      hip: { type: Number, default: null },
      rise: { type: Number, default: null },
    },
    color: { type: String, required: true, trim: true, index: true },
    fabric: { type: String, default: "", trim: true },
    material: { type: String, default: "", trim: true },
    condition: {
      type: String,
      enum: CONDITION_GRADES.map((g) => g.value),
      required: true,
      index: true,
    },
    // Inventory & one-of-one thrift mechanics
    quantity: { type: Number, default: 1, min: 0 },
    reservedQuantity: { type: Number, default: 0, min: 0 },
    soldQuantity: { type: Number, default: 0, min: 0 },
    isOneOfOne: { type: Boolean, default: true },
    inventoryStatus: {
      type: String,
      enum: INVENTORY_STATUSES,
      default: "available",
      index: true,
    },
    intakeStage: {
      type: String,
      enum: INTAKE_STAGES,
      default: "listed",
      index: true,
    },
    // Media
    images: [mediaItemSchema],
    video: {
      url: { type: String, default: "" },
      publicId: { type: String, default: "" },
    },
    defectImages: [mediaItemSchema],
    defectDescription: { type: String, default: "" },
    careInstructions: {
      type: String,
      default: "Cold gentle wash inside out. Do not bleach. Line dry in shade.",
    },
    weightGrams: { type: Number, default: 350, min: 50 },
    tags: [{ type: String, index: true }],
    collections: [{ type: mongoose.Schema.Types.ObjectId, ref: "Collection", index: true }],
    dropId: { type: mongoose.Schema.Types.ObjectId, ref: "Drop", default: null, index: true },
    // Internal sourcing metadata (hidden from public queries)
    sourceInfo: {
      type: {
        supplierId: { type: mongoose.Schema.Types.ObjectId, ref: "Supplier", default: null },
        batchCode: { type: String, default: "" },
        sourcedDate: { type: Date, default: null },
        notes: { type: String, default: "" },
      },
      select: false,
    },
    // Future multi-vendor readiness
    vendorId: { type: mongoose.Schema.Types.ObjectId, default: null, index: true },
    // Merchandising flags
    isFeatured: { type: Boolean, default: false, index: true },
    isTrending: { type: Boolean, default: false, index: true },
    isBestSeller: { type: Boolean, default: false, index: true },
    isMysteryBox: { type: Boolean, default: false, index: true },
    isReturnable: { type: Boolean, default: true },
    returnWindowDays: { type: Number, default: 7 },
    codEligible: { type: Boolean, default: true },
    // Publishing & scheduling
    isPublished: { type: Boolean, default: true, index: true },
    releaseAt: { type: Date, default: null, index: true },
    soldAt: { type: Date, default: null },
    // Stats
    viewCount: { type: Number, default: 0 },
    wishlistCount: { type: Number, default: 0, index: true },
    popularityScore: { type: Number, default: 0, index: true },
    // Price history for Drifty Price Drop
    previousPricePaise: { type: Number, default: null },
    priceDroppedAt: { type: Date, default: null },
    seo: {
      title: { type: String, default: "" },
      description: { type: String, default: "" },
    },
    barcode: { type: String, default: "" },
  },
  { timestamps: true }
);

productSchema.index({ name: "text", description: "text", originalBrand: "text", tags: "text", aesthetics: "text", color: "text" });
productSchema.index({ inventoryStatus: 1, isPublished: 1, createdAt: -1 });
productSchema.index({ inventoryStatus: 1, isPublished: 1, sellingPricePaise: 1 });
productSchema.index({ category: 1, inventoryStatus: 1, isPublished: 1 });

productSchema.virtual("availableQuantity").get(function () {
  return Math.max(0, (this.quantity || 0) - (this.reservedQuantity || 0));
});

productSchema.set("toJSON", { virtuals: true });
productSchema.set("toObject", { virtuals: true });

export default mongoose.models.Product || mongoose.model("Product", productSchema);
