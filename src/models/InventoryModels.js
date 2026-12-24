import mongoose from "mongoose";

const inventoryMovementSchema = new mongoose.Schema(
  {
    productId: { type: mongoose.Schema.Types.ObjectId, ref: "Product", required: true, index: true },
    sku: { type: String, default: "" },
    type: {
      type: String,
      enum: [
        "intake",
        "adjustment",
        "reserve",
        "release",
        "sale",
        "return_pending",
        "return_restock",
        "damaged",
        "archive",
      ],
      required: true,
      index: true,
    },
    quantityDelta: { type: Number, required: true },
    previousQty: { type: Number, default: 0 },
    newQty: { type: Number, default: 0 },
    reason: { type: String, default: "" },
    referenceType: { type: String, default: "" },
    referenceId: { type: String, default: "" },
    actorId: { type: mongoose.Schema.Types.ObjectId, ref: "User", default: null },
  },
  { timestamps: true }
);

const inventoryReservationSchema = new mongoose.Schema(
  {
    productId: { type: mongoose.Schema.Types.ObjectId, ref: "Product", required: true, index: true },
    orderId: { type: mongoose.Schema.Types.ObjectId, ref: "Order", default: null, index: true },
    userId: { type: mongoose.Schema.Types.ObjectId, ref: "User", default: null, index: true },
    guestToken: { type: String, default: "", index: true },
    quantity: { type: Number, required: true, min: 1 },
    status: {
      type: String,
      enum: ["active", "confirmed", "released", "expired"],
      default: "active",
      index: true,
    },
    expiresAt: { type: Date, required: true, index: true },
    releasedAt: { type: Date, default: null },
    confirmedAt: { type: Date, default: null },
    releaseReason: { type: String, default: "" },
  },
  { timestamps: true }
);

inventoryReservationSchema.index({ status: 1, expiresAt: 1 });

const supplierSchema = new mongoose.Schema(
  {
    name: { type: String, required: true, trim: true },
    contactPerson: { type: String, default: "" },
    phone: { type: String, default: "" },
    email: { type: String, default: "" },
    location: { type: String, default: "" },
    type: {
      type: String,
      enum: ["wholesaler", "bale_importer", "curated_seller", "estate", "sell_to_drifty"],
      default: "wholesaler",
    },
    notes: { type: String, default: "" },
    totalSpentPaise: { type: Number, default: 0 },
    isActive: { type: Boolean, default: true },
  },
  { timestamps: true }
);

export const InventoryMovement =
  mongoose.models.InventoryMovement ||
  mongoose.model("InventoryMovement", inventoryMovementSchema);
export const InventoryReservation =
  mongoose.models.InventoryReservation ||
  mongoose.model("InventoryReservation", inventoryReservationSchema);
export const Supplier =
  mongoose.models.Supplier || mongoose.model("Supplier", supplierSchema);

