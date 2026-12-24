import mongoose from "mongoose";

const couponSchema = new mongoose.Schema(
  {
    code: { type: String, required: true, unique: true, uppercase: true, trim: true, index: true },
    description: { type: String, default: "" },
    type: {
      type: String,
      enum: ["percentage", "fixed", "free_shipping", "bmsm"],
      required: true,
    },
    value: { type: Number, default: 0, min: 0 }, // percent (1-100) or paise for fixed
    maxDiscountPaise: { type: Number, default: null },
    minOrderValuePaise: { type: Number, default: 0 },
    usageLimit: { type: Number, default: null },
    usageCount: { type: Number, default: 0 },
    perUserLimit: { type: Number, default: 1 },
    firstOrderOnly: { type: Boolean, default: false },
    autoApply: { type: Boolean, default: false },
    stackable: { type: Boolean, default: false },
    categoryIds: [{ type: mongoose.Schema.Types.ObjectId, ref: "Category" }],
    productIds: [{ type: mongoose.Schema.Types.ObjectId, ref: "Product" }],
    minItemCount: { type: Number, default: 0 }, // for Buy More Save More
    startsAt: { type: Date, default: null },
    expiresAt: { type: Date, default: null, index: true },
    isActive: { type: Boolean, default: true, index: true },
    createdBy: { type: mongoose.Schema.Types.ObjectId, ref: "User", default: null },
  },
  { timestamps: true }
);

const couponRedemptionSchema = new mongoose.Schema(
  {
    couponId: { type: mongoose.Schema.Types.ObjectId, ref: "Coupon", required: true, index: true },
    code: { type: String, required: true },
    orderId: { type: mongoose.Schema.Types.ObjectId, ref: "Order", required: true },
    userId: { type: mongoose.Schema.Types.ObjectId, ref: "User", default: null, index: true },
    email: { type: String, default: "", lowercase: true },
    discountPaise: { type: Number, required: true },
  },
  { timestamps: true }
);

const reviewSchema = new mongoose.Schema(
  {
    productId: { type: mongoose.Schema.Types.ObjectId, ref: "Product", default: null, index: true },
    orderId: { type: mongoose.Schema.Types.ObjectId, ref: "Order", default: null },
    userId: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true, index: true },
    reviewType: {
      type: String,
      enum: ["product", "experience"],
      default: "product",
    },
    rating: { type: Number, required: true, min: 1, max: 5 },
    title: { type: String, default: "", trim: true, maxlength: 140 },
    comment: { type: String, required: true, trim: true, maxlength: 2000 },
    images: [{ url: String, publicId: String }],
    isVerifiedPurchase: { type: Boolean, default: false },
    status: {
      type: String,
      enum: ["pending", "approved", "rejected", "flagged"],
      default: "approved",
      index: true,
    },
    helpfulVotes: [{ type: mongoose.Schema.Types.ObjectId, ref: "User" }],
    reportedCount: { type: Number, default: 0 },
    adminReply: {
      text: { type: String, default: "" },
      repliedAt: { type: Date, default: null },
      repliedBy: { type: mongoose.Schema.Types.ObjectId, ref: "User", default: null },
    },
  },
  { timestamps: true }
);

const loyaltyTransactionSchema = new mongoose.Schema(
  {
    userId: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true, index: true },
    points: { type: Number, required: true }, // positive earn, negative spend/reverse
    type: {
      type: String,
      enum: ["purchase_earn", "purchase_redeem", "referral_bonus", "refund_reversal", "admin_adjust", "expiry"],
      required: true,
    },
    description: { type: String, required: true },
    orderId: { type: mongoose.Schema.Types.ObjectId, ref: "Order", default: null },
    balanceAfter: { type: Number, required: true },
    expiresAt: { type: Date, default: null },
  },
  { timestamps: true }
);

const storeCreditTransactionSchema = new mongoose.Schema(
  {
    userId: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true, index: true },
    amountPaise: { type: Number, required: true },
    type: {
      type: String,
      enum: ["refund_credit", "order_redeem", "referral_reward", "admin_adjust", "reversal"],
      required: true,
    },
    description: { type: String, required: true },
    orderId: { type: mongoose.Schema.Types.ObjectId, ref: "Order", default: null },
    balanceAfterPaise: { type: Number, required: true },
  },
  { timestamps: true }
);

const referralSchema = new mongoose.Schema(
  {
    referrerId: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true, index: true },
    referredUserId: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true, unique: true },
    codeUsed: { type: String, required: true },
    status: { type: String, enum: ["pending", "rewarded"], default: "pending" },
    rewardPoints: { type: Number, default: 100 },
    rewardedAt: { type: Date, default: null },
  },
  { timestamps: true }
);

export const Coupon =
  mongoose.models.Coupon || mongoose.model("Coupon", couponSchema);
export const CouponRedemption =
  mongoose.models.CouponRedemption ||
  mongoose.model("CouponRedemption", couponRedemptionSchema);
export const Review =
  mongoose.models.Review || mongoose.model("Review", reviewSchema);
export const LoyaltyTransaction =
  mongoose.models.LoyaltyTransaction ||
  mongoose.model("LoyaltyTransaction", loyaltyTransactionSchema);
export const StoreCreditTransaction =
  mongoose.models.StoreCreditTransaction ||
  mongoose.model("StoreCreditTransaction", storeCreditTransactionSchema);
export const Referral =
  mongoose.models.Referral || mongoose.model("Referral", referralSchema);

