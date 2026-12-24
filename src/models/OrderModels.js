import mongoose from "mongoose";
import { ORDER_STATUSES, PAYMENT_STATUSES, REFUND_STATUSES } from "@/constants";

const orderItemSnapshotSchema = new mongoose.Schema(
  {
    productId: { type: mongoose.Schema.Types.ObjectId, ref: "Product", required: true },
    sku: { type: String, required: true },
    slug: { type: String, required: true },
    name: { type: String, required: true },
    originalBrand: { type: String, default: "" },
    imageUrl: { type: String, default: "" },
    labelSize: { type: String, default: "" },
    condition: { type: String, default: "" },
    color: { type: String, default: "" },
    quantity: { type: Number, required: true, min: 1 },
    unitPricePaise: { type: Number, required: true },
    originalPricePaise: { type: Number, default: 0 },
    costPricePaise: { type: Number, default: 0 },
    lineTotalPaise: { type: Number, required: true },
    isReturnable: { type: Boolean, default: true },
    returnWindowDays: { type: Number, default: 7 },
    weightGrams: { type: Number, default: 350 },
    vendorId: { type: mongoose.Schema.Types.ObjectId, default: null },
  },
  { _id: true }
);

const addressSnapshotSchema = new mongoose.Schema(
  {
    fullName: { type: String, required: true },
    phone: { type: String, required: true },
    email: { type: String, default: "" },
    addressLine1: { type: String, required: true },
    addressLine2: { type: String, default: "" },
    landmark: { type: String, default: "" },
    city: { type: String, required: true },
    state: { type: String, required: true },
    pincode: { type: String, required: true },
    country: { type: String, default: "India" },
  },
  { _id: false }
);

const orderSchema = new mongoose.Schema(
  {
    orderNumber: { type: String, required: true, unique: true, index: true },
    userId: { type: mongoose.Schema.Types.ObjectId, ref: "User", default: null, index: true },
    guestEmail: { type: String, default: "", lowercase: true, index: true },
    guestToken: { type: String, default: "" },
    isGuestOrder: { type: Boolean, default: false },
    items: [orderItemSnapshotSchema],
    shippingAddress: { type: addressSnapshotSchema, required: true },
    billingAddress: { type: addressSnapshotSchema, required: true },
    // Immutable pricing snapshot (integer paise)
    pricing: {
      subtotalPaise: { type: Number, required: true },
      discountPaise: { type: Number, default: 0 },
      couponCode: { type: String, default: "" },
      storeCreditUsedPaise: { type: Number, default: 0 },
      pointsUsed: { type: Number, default: 0 },
      pointsDiscountPaise: { type: Number, default: 0 },
      shippingPaise: { type: Number, default: 0 },
      codFeePaise: { type: Number, default: 0 },
      taxPaise: { type: Number, default: 0 },
      totalPaise: { type: Number, required: true },
      currency: { type: String, default: "INR" },
    },
    pointsEarned: { type: Number, default: 0 },
    pointsAwardedAt: { type: Date, default: null },
    paymentMethod: {
      type: String,
      enum: ["razorpay", "cod", "store_credit"],
      required: true,
    },
    status: {
      type: String,
      enum: ORDER_STATUSES,
      default: "pending_payment",
      index: true,
    },
    paymentStatus: {
      type: String,
      enum: PAYMENT_STATUSES,
      default: "pending",
      index: true,
    },
    refundStatus: {
      type: String,
      enum: REFUND_STATUSES,
      default: "none",
    },
    refundedAmountPaise: { type: Number, default: 0 },
    razorpayOrderId: { type: String, default: "", index: true },
    razorpayPaymentId: { type: String, default: "" },
    shipmentId: { type: mongoose.Schema.Types.ObjectId, ref: "Shipment", default: null },
    trackingNumber: { type: String, default: "" },
    courierName: { type: String, default: "" },
    estimatedDeliveryAt: { type: Date, default: null },
    deliveredAt: { type: Date, default: null },
    cancelledAt: { type: Date, default: null },
    cancelReason: { type: String, default: "" },
    customerNote: { type: String, default: "" },
    internalNote: { type: String, default: "" },
    acceptedTermsAt: { type: Date, default: Date.now },
    reservationExpiresAt: { type: Date, default: null },
    idempotencyKey: { type: String, unique: true, sparse: true },
    needsReconciliation: { type: Boolean, default: false, index: true },
    reconciliationNote: { type: String, default: "" },
  },
  { timestamps: true }
);

orderSchema.index({ createdAt: -1 });
orderSchema.index({ status: 1, paymentStatus: 1, createdAt: -1 });

const orderEventSchema = new mongoose.Schema(
  {
    orderId: { type: mongoose.Schema.Types.ObjectId, ref: "Order", required: true, index: true },
    type: { type: String, required: true },
    title: { type: String, required: true },
    description: { type: String, default: "" },
    actorType: {
      type: String,
      enum: ["system", "customer", "staff", "webhook"],
      default: "system",
    },
    actorId: { type: mongoose.Schema.Types.ObjectId, ref: "User", default: null },
    isInternal: { type: Boolean, default: false },
    metadata: { type: mongoose.Schema.Types.Mixed, default: {} },
  },
  { timestamps: true }
);

const counterSchema = new mongoose.Schema({
  _id: { type: String, required: true },
  seq: { type: Number, default: 0 },
});

export const Order = mongoose.models.Order || mongoose.model("Order", orderSchema);
export const OrderEvent =
  mongoose.models.OrderEvent || mongoose.model("OrderEvent", orderEventSchema);
export const Counter =
  mongoose.models.Counter || mongoose.model("Counter", counterSchema);

