import mongoose from "mongoose";

const cartItemSchema = new mongoose.Schema(
  {
    productId: { type: mongoose.Schema.Types.ObjectId, ref: "Product", required: true },
    quantity: { type: Number, default: 1, min: 1 },
    savedForLater: { type: Boolean, default: false },
    addedAt: { type: Date, default: Date.now },
  },
  { _id: true }
);

const cartSchema = new mongoose.Schema(
  {
    userId: { type: mongoose.Schema.Types.ObjectId, ref: "User", default: null, index: true },
    guestToken: { type: String, default: "", index: true },
    items: [cartItemSchema],
    couponCode: { type: String, default: "" },
    abandonedEmailSentAt: { type: Date, default: null },
  },
  { timestamps: true }
);

const wishlistSchema = new mongoose.Schema(
  {
    userId: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true, unique: true, index: true },
    productIds: [{ type: mongoose.Schema.Types.ObjectId, ref: "Product" }],
    shareToken: { type: String, unique: true, sparse: true },
    isPublic: { type: Boolean, default: false },
    priceDropAlerts: [{ type: mongoose.Schema.Types.ObjectId, ref: "Product" }],
    recentlyViewed: [
      {
        productId: { type: mongoose.Schema.Types.ObjectId, ref: "Product" },
        viewedAt: { type: Date, default: Date.now },
      },
    ],
  },
  { timestamps: true }
);

export const Cart = mongoose.models.Cart || mongoose.model("Cart", cartSchema);
export const Wishlist =
  mongoose.models.Wishlist || mongoose.model("Wishlist", wishlistSchema);

