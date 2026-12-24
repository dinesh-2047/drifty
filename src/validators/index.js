import { z } from "zod";
import { CONDITION_GRADES, ROLES } from "@/constants";

export const registerSchema = z.object({
  name: z.string().trim().min(2, "Name must be at least 2 characters").max(100),
  email: z.string().trim().toLowerCase().email("Enter a valid email address"),
  password: z
    .string()
    .min(8, "Password must be at least 8 characters")
    .max(128)
    .regex(/[A-Za-z]/, "Password must contain a letter")
    .regex(/[0-9]/, "Password must contain a number"),
  phone: z.string().trim().max(20).optional().default(""),
  referralCode: z.string().trim().max(32).optional().default(""),
});

export const loginSchema = z.object({
  email: z.string().trim().toLowerCase().email("Enter a valid email address"),
  password: z.string().min(1, "Password is required"),
});

export const addressSchema = z.object({
  label: z.string().trim().max(40).default("Home"),
  fullName: z.string().trim().min(2, "Full name is required").max(120),
  phone: z
    .string()
    .trim()
    .regex(/^[+]?[0-9\s-]{10,15}$/, "Enter a valid 10-digit Indian phone number"),
  addressLine1: z.string().trim().min(4, "Street address is required").max(200),
  addressLine2: z.string().trim().max(200).optional().default(""),
  landmark: z.string().trim().max(120).optional().default(""),
  city: z.string().trim().min(2, "City is required").max(80),
  state: z.string().trim().min(2, "State is required").max(80),
  pincode: z
    .string()
    .trim()
    .regex(/^[1-9][0-9]{5}$/, "Enter a valid 6-digit Indian pincode"),
  country: z.string().default("India"),
  isDefault: z.boolean().optional().default(false),
});

export const productSchema = z.object({
  name: z.string().trim().min(2).max(180),
  sku: z.string().trim().max(60).optional(),
  slug: z.string().trim().max(200).optional(),
  description: z.string().trim().min(5, "Add a description"),
  originalBrand: z.string().trim().max(100).default("Unbranded Vintage"),
  category: z.string().min(1, "Category is required"),
  subcategory: z.string().trim().max(100).optional().default(""),
  gender: z.enum(["men", "women", "unisex"]).default("unisex"),
  aesthetics: z.array(z.string()).default([]),
  originalRetailPriceRupees: z.coerce.number().min(0).optional().default(0),
  sellingPriceRupees: z.coerce.number().min(1, "Price must be at least ₹1"),
  costPriceRupees: z.coerce.number().min(0).optional().default(0),
  labelSize: z.string().trim().min(1, "Label size is required"),
  measuredSize: z.string().trim().optional().default(""),
  fitType: z.string().trim().optional().default("regular"),
  measurementsCm: z
    .object({
      chest: z.coerce.number().nullable().optional(),
      shoulder: z.coerce.number().nullable().optional(),
      length: z.coerce.number().nullable().optional(),
      sleeve: z.coerce.number().nullable().optional(),
      waist: z.coerce.number().nullable().optional(),
      inseam: z.coerce.number().nullable().optional(),
      hip: z.coerce.number().nullable().optional(),
      rise: z.coerce.number().nullable().optional(),
    })
    .optional()
    .default({}),
  color: z.string().trim().min(1, "Color is required"),
  fabric: z.string().trim().optional().default(""),
  material: z.string().trim().optional().default(""),
  condition: z.enum(CONDITION_GRADES.map((g) => g.value)),
  quantity: z.coerce.number().int().min(0).default(1),
  isOneOfOne: z.boolean().optional().default(true),
  inventoryStatus: z
    .enum(["draft", "scheduled", "available", "reserved", "sold_out", "archived"])
    .default("available"),
  intakeStage: z
    .enum(["sourced", "cleaning", "quality_check", "photography", "listed", "sold"])
    .default("listed"),
  images: z
    .array(
      z.object({
        url: z.string().url(),
        publicId: z.string().optional().default(""),
        alt: z.string().optional().default(""),
        isPrimary: z.boolean().optional().default(false),
        order: z.number().optional().default(0),
      })
    )
    .default([]),
  defectImages: z
    .array(
      z.object({
        url: z.string().url(),
        publicId: z.string().optional().default(""),
        alt: z.string().optional().default(""),
      })
    )
    .optional()
    .default([]),
  defectDescription: z.string().trim().optional().default(""),
  careInstructions: z.string().trim().optional().default(""),
  weightGrams: z.coerce.number().int().min(50).max(20000).default(350),
  tags: z.array(z.string()).default([]),
  collections: z.array(z.string()).optional().default([]),
  dropId: z.string().nullable().optional(),
  isFeatured: z.boolean().optional().default(false),
  isTrending: z.boolean().optional().default(false),
  isBestSeller: z.boolean().optional().default(false),
  isReturnable: z.boolean().optional().default(true),
  codEligible: z.boolean().optional().default(true),
  isPublished: z.boolean().optional().default(true),
  releaseAt: z.string().nullable().optional(),
});

export const couponSchema = z.object({
  code: z.string().trim().toUpperCase().min(2).max(40),
  description: z.string().trim().max(300).optional().default(""),
  type: z.enum(["percentage", "fixed", "free_shipping", "bmsm"]),
  value: z.coerce.number().min(0),
  maxDiscountRupees: z.coerce.number().min(0).nullable().optional(),
  minOrderValueRupees: z.coerce.number().min(0).default(0),
  usageLimit: z.coerce.number().int().min(1).nullable().optional(),
  perUserLimit: z.coerce.number().int().min(1).default(1),
  firstOrderOnly: z.boolean().optional().default(false),
  autoApply: z.boolean().optional().default(false),
  minItemCount: z.coerce.number().int().min(0).optional().default(0),
  startsAt: z.string().nullable().optional(),
  expiresAt: z.string().nullable().optional(),
  isActive: z.boolean().optional().default(true),
});

export const checkoutCreateSchema = z.object({
  items: z
    .array(
      z.object({
        productId: z.string().min(1),
        quantity: z.coerce.number().int().min(1).max(20).default(1),
      })
    )
    .min(1, "Your bag is empty"),
  email: z.string().trim().toLowerCase().email("Valid email required"),
  shippingAddress: addressSchema,
  billingSameAsShipping: z.boolean().optional().default(true),
  billingAddress: addressSchema.optional(),
  paymentMethod: z.enum(["razorpay", "cod", "store_credit"]).default("razorpay"),
  couponCode: z.string().trim().toUpperCase().optional().default(""),
  useStoreCreditPaise: z.coerce.number().int().min(0).optional().default(0),
  usePoints: z.coerce.number().int().min(0).optional().default(0),
  customerNote: z.string().trim().max(500).optional().default(""),
  acceptedTerms: z.literal(true, {
    message: "Please accept terms and return policy",
  }),
  idempotencyKey: z.string().trim().max(120).optional(),
  guestToken: z.string().trim().max(120).optional(),
});

export const reviewSchema = z.object({
  productId: z.string().optional().nullable(),
  orderId: z.string().optional().nullable(),
  reviewType: z.enum(["product", "experience"]).default("product"),
  rating: z.coerce.number().int().min(1).max(5),
  title: z.string().trim().max(140).optional().default(""),
  comment: z.string().trim().min(5, "Write at least a few words").max(2000),
  images: z
    .array(z.object({ url: z.string().url(), publicId: z.string().optional().default("") }))
    .optional()
    .default([]),
});

export const returnRequestSchema = z.object({
  orderId: z.string().min(1),
  reason: z.string().min(3),
  description: z.string().trim().max(1500).optional().default(""),
  preferredResolution: z.enum(["refund", "store_credit", "exchange"]).default("refund"),
  productIds: z.array(z.string()).min(1, "Select at least one item"),
  evidenceImages: z
    .array(z.object({ url: z.string().url(), publicId: z.string().optional().default("") }))
    .optional()
    .default([]),
});

export const supportTicketSchema = z.object({
  name: z.string().trim().min(2).max(120),
  email: z.string().trim().toLowerCase().email(),
  category: z.string().min(2),
  subject: z.string().trim().min(3).max(200),
  message: z.string().trim().min(5).max(3000),
  orderNumber: z.string().trim().optional().default(""),
  attachments: z
    .array(z.object({ url: z.string().url(), publicId: z.string().optional().default("") }))
    .optional()
    .default([]),
});

export const sellSubmissionSchema = z.object({
  sellerName: z.string().trim().min(2),
  sellerEmail: z.string().trim().toLowerCase().email(),
  sellerPhone: z.string().trim().min(10).max(15),
  itemTitle: z.string().trim().min(3).max(180),
  brand: z.string().trim().max(100).default("Unbranded"),
  category: z.string().min(2),
  size: z.string().min(1),
  condition: z.string().min(2),
  description: z.string().trim().min(10).max(2000),
  expectedPriceRupees: z.coerce.number().min(50).max(100000),
  images: z
    .array(z.object({ url: z.string().url(), publicId: z.string().optional().default("") }))
    .optional()
    .default([]),
});

export const staffRoleSchema = z.object({
  email: z.string().trim().toLowerCase().email(),
  role: z.enum(Object.values(ROLES)),
  permissions: z.array(z.string()).optional().default([]),
});

