import mongoose from "mongoose";
import { ROLES } from "@/constants";

const userSchema = new mongoose.Schema(
  {
    name: { type: String, required: true, trim: true, maxlength: 120 },
    email: {
      type: String,
      required: true,
      unique: true,
      lowercase: true,
      trim: true,
      index: true,
    },
    passwordHash: { type: String, select: false },
    phone: { type: String, trim: true, default: "" },
    avatar: {
      url: { type: String, default: "" },
      publicId: { type: String, default: "" },
    },
    role: {
      type: String,
      enum: Object.values(ROLES),
      default: ROLES.CUSTOMER,
      index: true,
    },
    permissions: [{ type: String }],
    emailVerified: { type: Date, default: null },
    status: {
      type: String,
      enum: ["active", "suspended", "deleted"],
      default: "active",
      index: true,
    },
    authProviders: [{ type: String, enum: ["credentials", "google"] }],
    referralCode: { type: String, unique: true, sparse: true, uppercase: true },
    referredBy: { type: mongoose.Schema.Types.ObjectId, ref: "User", default: null },
    loyaltyPoints: { type: Number, default: 0, min: 0 },
    storeCreditPaise: { type: Number, default: 0, min: 0 },
    totalSpentPaise: { type: Number, default: 0, min: 0 },
    orderCount: { type: Number, default: 0, min: 0 },
    tags: [{ type: String }],
    internalNotes: { type: String, default: "" },
    // Drifty Fit Finder body measurements (in cm)
    bodyMeasurements: {
      chestCm: { type: Number, default: null },
      shoulderCm: { type: Number, default: null },
      waistCm: { type: Number, default: null },
      hipCm: { type: Number, default: null },
      inseamCm: { type: Number, default: null },
      preferredFit: { type: String, default: "oversized" },
      preferredSizes: [{ type: String }],
      preferredAesthetics: [{ type: String }],
      unit: { type: String, enum: ["cm", "in"], default: "cm" },
    },
    preferences: {
      marketingEmails: { type: Boolean, default: true },
      dropAlerts: { type: Boolean, default: true },
      priceDropAlerts: { type: Boolean, default: true },
      orderEmails: { type: Boolean, default: true },
      smsAlerts: { type: Boolean, default: false },
    },
    recentSearches: [{ type: String }],
    failedLoginAttempts: { type: Number, default: 0 },
    lockUntil: { type: Date, default: null },
    lastLoginAt: { type: Date, default: null },
  },
  { timestamps: true }
);

userSchema.index({ createdAt: -1 });
userSchema.index({ role: 1, status: 1 });

export default mongoose.models.User || mongoose.model("User", userSchema);

