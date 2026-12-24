import mongoose from "mongoose";

const categorySchema = new mongoose.Schema(
  {
    name: { type: String, required: true, trim: true },
    slug: { type: String, required: true, unique: true, lowercase: true, index: true },
    description: { type: String, default: "" },
    parentId: { type: mongoose.Schema.Types.ObjectId, ref: "Category", default: null },
    image: {
      url: { type: String, default: "" },
      publicId: { type: String, default: "" },
    },
    accentColor: { type: String, default: "#D4FF3F" },
    displayOrder: { type: Number, default: 0, index: true },
    isVisible: { type: Boolean, default: true, index: true },
    seo: {
      title: { type: String, default: "" },
      description: { type: String, default: "" },
    },
  },
  { timestamps: true }
);

const collectionSchema = new mongoose.Schema(
  {
    name: { type: String, required: true, trim: true },
    slug: { type: String, required: true, unique: true, lowercase: true, index: true },
    description: { type: String, default: "" },
    tagline: { type: String, default: "" },
    banner: {
      url: { type: String, default: "" },
      publicId: { type: String, default: "" },
    },
    accentColor: { type: String, default: "#B9A5FF" },
    aesthetics: [{ type: String }],
    isFeatured: { type: Boolean, default: false, index: true },
    isVisible: { type: Boolean, default: true, index: true },
    displayOrder: { type: Number, default: 0 },
    seo: {
      title: { type: String, default: "" },
      description: { type: String, default: "" },
    },
  },
  { timestamps: true }
);

const dropSchema = new mongoose.Schema(
  {
    name: { type: String, required: true, trim: true },
    slug: { type: String, required: true, unique: true, lowercase: true, index: true },
    subtitle: { type: String, default: "" },
    description: { type: String, default: "" },
    banner: {
      url: { type: String, default: "" },
      publicId: { type: String, default: "" },
    },
    accentColor: { type: String, default: "#D4FF3F" },
    releaseAt: { type: Date, required: true, index: true },
    earlyAccessAt: { type: Date, default: null },
    earlyAccessMinPoints: { type: Number, default: 0 },
    status: {
      type: String,
      enum: ["draft", "scheduled", "live", "ended", "archived"],
      default: "draft",
      index: true,
    },
    isVisible: { type: Boolean, default: true },
    collectionId: { type: mongoose.Schema.Types.ObjectId, ref: "Collection", default: null },
    productIds: [{ type: mongoose.Schema.Types.ObjectId, ref: "Product" }],
    subscribers: [
      {
        email: { type: String, lowercase: true, trim: true },
        userId: { type: mongoose.Schema.Types.ObjectId, ref: "User", default: null },
        subscribedAt: { type: Date, default: Date.now },
        notifiedAt: { type: Date, default: null },
      },
    ],
  },
  { timestamps: true }
);

export const Category =
  mongoose.models.Category || mongoose.model("Category", categorySchema);
export const Collection =
  mongoose.models.Collection || mongoose.model("Collection", collectionSchema);
export const Drop = mongoose.models.Drop || mongoose.model("Drop", dropSchema);

