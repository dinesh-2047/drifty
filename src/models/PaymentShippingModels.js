import mongoose from "mongoose";

const paymentSchema = new mongoose.Schema(
  {
    orderId: { type: mongoose.Schema.Types.ObjectId, ref: "Order", required: true, index: true },
    orderNumber: { type: String, required: true },
    userId: { type: mongoose.Schema.Types.ObjectId, ref: "User", default: null },
    provider: { type: String, enum: ["razorpay", "cod", "store_credit"], required: true },
    providerOrderId: { type: String, default: "", index: true },
    providerPaymentId: { type: String, default: "", index: true },
    methodDetail: { type: String, default: "" }, // upi, card, netbanking, wallet
    amountPaise: { type: Number, required: true },
    currency: { type: String, default: "INR" },
    status: {
      type: String,
      enum: ["created", "authorized", "captured", "failed", "refunded", "partially_refunded"],
      default: "created",
      index: true,
    },
    signatureVerified: { type: Boolean, default: false },
    failureReason: { type: String, default: "" },
    rawResponse: { type: mongoose.Schema.Types.Mixed, default: {} },
  },
  { timestamps: true }
);

const paymentWebhookEventSchema = new mongoose.Schema(
  {
    provider: { type: String, default: "razorpay" },
    eventId: { type: String, required: true, unique: true, index: true },
    eventType: { type: String, required: true },
    payload: { type: mongoose.Schema.Types.Mixed, required: true },
    processedAt: { type: Date, default: null },
    status: {
      type: String,
      enum: ["received", "processed", "ignored", "failed"],
      default: "received",
    },
    error: { type: String, default: "" },
  },
  { timestamps: true }
);

const shipmentSchema = new mongoose.Schema(
  {
    orderId: { type: mongoose.Schema.Types.ObjectId, ref: "Order", required: true, index: true },
    orderNumber: { type: String, required: true },
    provider: { type: String, enum: ["shiprocket", "manual"], default: "manual" },
    shiprocketOrderId: { type: String, default: "" },
    shiprocketShipmentId: { type: String, default: "" },
    awbCode: { type: String, default: "", index: true },
    courierName: { type: String, default: "" },
    labelUrl: { type: String, default: "" },
    trackingUrl: { type: String, default: "" },
    weightGrams: { type: Number, default: 350 },
    dimensionsCm: {
      length: { type: Number, default: 30 },
      breadth: { type: Number, default: 25 },
      height: { type: Number, default: 6 },
    },
    shippingChargePaise: { type: Number, default: 0 },
    status: {
      type: String,
      enum: [
        "created",
        "awb_assigned",
        "pickup_scheduled",
        "in_transit",
        "out_for_delivery",
        "delivered",
        "rto",
        "cancelled",
      ],
      default: "created",
      index: true,
    },
    pickupScheduledAt: { type: Date, default: null },
    shippedAt: { type: Date, default: null },
    deliveredAt: { type: Date, default: null },
    events: [
      {
        status: String,
        location: String,
        description: String,
        timestamp: { type: Date, default: Date.now },
      },
    ],
  },
  { timestamps: true }
);

const returnRequestSchema = new mongoose.Schema(
  {
    orderId: { type: mongoose.Schema.Types.ObjectId, ref: "Order", required: true, index: true },
    orderNumber: { type: String, required: true },
    userId: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true, index: true },
    items: [
      {
        productId: { type: mongoose.Schema.Types.ObjectId, ref: "Product" },
        name: String,
        sku: String,
        quantity: Number,
        pricePaise: Number,
      },
    ],
    reason: { type: String, required: true },
    description: { type: String, default: "" },
    evidenceImages: [{ url: String, publicId: String }],
    preferredResolution: {
      type: String,
      enum: ["refund", "store_credit", "exchange"],
      default: "refund",
    },
    status: {
      type: String,
      enum: [
        "requested",
        "approved",
        "rejected",
        "pickup_scheduled",
        "received",
        "inspected_pass",
        "inspected_fail",
        "refunded",
      ],
      default: "requested",
      index: true,
    },
    restocked: { type: Boolean, default: false },
    inspectionNote: { type: String, default: "" },
    adminNote: { type: String, default: "" },
    returnTrackingCode: { type: String, default: "" },
    refundId: { type: mongoose.Schema.Types.ObjectId, ref: "Refund", default: null },
    resolvedBy: { type: mongoose.Schema.Types.ObjectId, ref: "User", default: null },
    resolvedAt: { type: Date, default: null },
  },
  { timestamps: true }
);

const refundSchema = new mongoose.Schema(
  {
    orderId: { type: mongoose.Schema.Types.ObjectId, ref: "Order", required: true, index: true },
    orderNumber: { type: String, required: true },
    paymentId: { type: mongoose.Schema.Types.ObjectId, ref: "Payment", default: null },
    returnRequestId: { type: mongoose.Schema.Types.ObjectId, ref: "ReturnRequest", default: null },
    userId: { type: mongoose.Schema.Types.ObjectId, ref: "User", default: null },
    amountPaise: { type: Number, required: true, min: 1 },
    method: { type: String, enum: ["razorpay", "store_credit", "manual_upi"], required: true },
    providerRefundId: { type: String, default: "" },
    reason: { type: String, default: "" },
    status: {
      type: String,
      enum: ["pending", "processing", "completed", "failed"],
      default: "pending",
      index: true,
    },
    processedBy: { type: mongoose.Schema.Types.ObjectId, ref: "User", default: null },
    processedAt: { type: Date, default: null },
  },
  { timestamps: true }
);

export const Payment =
  mongoose.models.Payment || mongoose.model("Payment", paymentSchema);
export const PaymentWebhookEvent =
  mongoose.models.PaymentWebhookEvent ||
  mongoose.model("PaymentWebhookEvent", paymentWebhookEventSchema);
export const Shipment =
  mongoose.models.Shipment || mongoose.model("Shipment", shipmentSchema);
export const ReturnRequest =
  mongoose.models.ReturnRequest ||
  mongoose.model("ReturnRequest", returnRequestSchema);
export const Refund =
  mongoose.models.Refund || mongoose.model("Refund", refundSchema);

