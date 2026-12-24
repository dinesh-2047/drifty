import mongoose from "mongoose";

const verificationTokenSchema = new mongoose.Schema(
  {
    identifier: { type: String, required: true, index: true },
    tokenHash: { type: String, required: true, unique: true },
    type: {
      type: String,
      enum: ["email_verify", "password_reset", "drop_reminder"],
      required: true,
    },
    expiresAt: { type: Date, required: true, index: { expires: 0 } },
    usedAt: { type: Date, default: null },
  },
  { timestamps: true }
);

const accountSchema = new mongoose.Schema(
  {
    userId: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true, index: true },
    provider: { type: String, required: true },
    providerAccountId: { type: String, required: true },
    type: { type: String, default: "oauth" },
  },
  { timestamps: true }
);
accountSchema.index({ provider: 1, providerAccountId: 1 }, { unique: true });

const sessionSchema = new mongoose.Schema(
  {
    userId: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true, index: true },
    sessionTokenHash: { type: String, required: true, unique: true },
    userAgent: { type: String, default: "" },
    ip: { type: String, default: "" },
    expiresAt: { type: Date, required: true, index: { expires: 0 } },
  },
  { timestamps: true }
);

const addressSchema = new mongoose.Schema(
  {
    userId: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true, index: true },
    label: { type: String, default: "Home", trim: true },
    fullName: { type: String, required: true, trim: true },
    phone: { type: String, required: true, trim: true },
    addressLine1: { type: String, required: true, trim: true },
    addressLine2: { type: String, default: "", trim: true },
    landmark: { type: String, default: "", trim: true },
    city: { type: String, required: true, trim: true },
    state: { type: String, required: true, trim: true },
    pincode: { type: String, required: true, trim: true, index: true },
    country: { type: String, default: "India" },
    isDefault: { type: Boolean, default: false },
  },
  { timestamps: true }
);

export const VerificationToken =
  mongoose.models.VerificationToken ||
  mongoose.model("VerificationToken", verificationTokenSchema);
export const Account =
  mongoose.models.Account || mongoose.model("Account", accountSchema);
export const Session =
  mongoose.models.Session || mongoose.model("Session", sessionSchema);
export const Address =
  mongoose.models.Address || mongoose.model("Address", addressSchema);

