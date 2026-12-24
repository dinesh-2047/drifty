import { describe, it, expect } from "vitest";
import crypto from "crypto";
import {
  rupeesToPaise,
  paiseToRupees,
  formatINR,
  calcDiscountPercent,
  cmToInches,
} from "@/utils/currency";
import {
  verifyRazorpaySignature,
  verifyWebhookSignature,
  stripMongoOperators,
} from "@/lib/security";
import { hasPermission } from "@/lib/permissions";
import { PERMISSIONS, ROLES } from "@/constants";
import { checkoutCreateSchema, registerSchema } from "@/validators";

describe("Currency & Measurement Utilities (integer paise)", () => {
  it("converts rupees to exact integer paise without floating point drift", () => {
    expect(rupeesToPaise(499.99)).toBe(49999);
    expect(rupeesToPaise(19.99)).toBe(1999);
    expect(paiseToRupees(79900)).toBe(799);
  });

  it("formats INR cleanly and computes accurate discounts", () => {
    expect(formatINR(99900)).toContain("999");
    expect(calcDiscountPercent(50000, 100000)).toBe(50);
    expect(calcDiscountPercent(120000, 100000)).toBe(0);
    expect(cmToInches(101.6)).toBe(40);
  });
});

describe("Security, Signatures & Permissions", () => {
  it("verifies valid Razorpay payment signature and rejects tampered ones", () => {
    const secret = "test_rzp_secret";
    const orderId = "order_DRF123";
    const paymentId = "pay_XYZ456";
    const validSig = crypto
      .createHmac("sha256", secret)
      .update(`${orderId}|${paymentId}`)
      .digest("hex");

    expect(
      verifyRazorpaySignature({ orderId, paymentId, signature: validSig, secret })
    ).toBe(true);
    expect(
      verifyRazorpaySignature({ orderId, paymentId, signature: "tampered_sig", secret })
    ).toBe(false);
  });

  it("verifies webhook HMAC signature safely", () => {
    const secret = "whsec_drifty";
    const raw = JSON.stringify({ event: "payment.captured" });
    const sig = crypto.createHmac("sha256", secret).update(raw).digest("hex");
    expect(verifyWebhookSignature({ rawBody: raw, signature: sig, secret })).toBe(true);
    expect(verifyWebhookSignature({ rawBody: raw, signature: "bad", secret })).toBe(false);
  });

  it("strips MongoDB operator keys to prevent NoSQL injection", () => {
    const cleaned = stripMongoOperators({ email: "a@b.com", $ne: "hack", "a.b": 1 });
    expect(cleaned).toEqual({ email: "a@b.com" });
  });

  it("enforces granular RBAC permissions per staff role", () => {
    expect(hasPermission(ROLES.SUPER_ADMIN, PERMISSIONS.STAFF_MANAGE)).toBe(true);
    expect(hasPermission(ROLES.ADMIN, PERMISSIONS.STAFF_MANAGE)).toBe(false);
    expect(hasPermission(ROLES.INVENTORY_MANAGER, PERMISSIONS.PRODUCTS_WRITE)).toBe(true);
    expect(hasPermission(ROLES.INVENTORY_MANAGER, PERMISSIONS.REFUNDS_MANAGE)).toBe(false);
    expect(hasPermission(ROLES.CUSTOMER, PERMISSIONS.DASHBOARD_VIEW)).toBe(false);
  });
});

describe("Zod Validation Schemas", () => {
  it("validates registration password strength", () => {
    expect(registerSchema.safeParse({ name: "A", email: "bad", password: "123" }).success).toBe(false);
    expect(registerSchema.safeParse({ name: "Aarav", email: "aarav@example.com", password: "Password123" }).success).toBe(true);
  });

  it("requires acceptedTerms and valid Indian pincode on checkout", () => {
    const base = {
      items: [{ productId: "507f1f77bcf86cd799439011", quantity: 1 }],
      email: "buyer@example.com",
      shippingAddress: {
        fullName: "Riya",
        phone: "9876543210",
        addressLine1: "12 Linking Road",
        city: "Mumbai",
        state: "Maharashtra",
        pincode: "400050",
      },
      paymentMethod: "razorpay",
      acceptedTerms: true,
    };
    expect(checkoutCreateSchema.safeParse(base).success).toBe(true);
    expect(checkoutCreateSchema.safeParse({ ...base, acceptedTerms: false }).success).toBe(false);
    expect(
      checkoutCreateSchema.safeParse({
        ...base,
        shippingAddress: { ...base.shippingAddress, pincode: "000123" },
      }).success
    ).toBe(false);
  });
});

