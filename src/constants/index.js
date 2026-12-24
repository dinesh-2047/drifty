export const BRAND = {
  name: "drifty",
  title: "Drifty — Thrift Different.",
  tagline: "Thrift Different.",
  phrases: [
    "Good Fits. Better Prices.",
    "Previously Loved. Newly Yours.",
    "Old Clothes. New Stories.",
    "Good Style Never Dies.",
    "Once Gone, Gone.",
    "Wear More. Waste Less.",
    "Not New. Still You.",
    "The Good Stuff Goes Fast.",
  ],
  currency: "INR",
  currencySymbol: "₹",
  defaultFreeShippingThresholdPaise: 99900, // ₹999
  defaultFlatShippingPaise: 7900, // ₹79
  defaultCodFeePaise: 4900, // ₹49
  defaultReservationMinutes: 15,
  defaultReturnWindowDays: 7,
  pointsPerHundredRupees: 5,
  pointValuePaise: 100, // 1 Drifty Point = ₹1
};

export const ROLES = {
  CUSTOMER: "customer",
  ADMIN: "admin",
  SUPER_ADMIN: "super_admin",
  INVENTORY_MANAGER: "inventory_manager",
  ORDER_MANAGER: "order_manager",
  CUSTOMER_SUPPORT: "customer_support",
  MARKETING_MANAGER: "marketing_manager",
};

export const STAFF_ROLES = [
  ROLES.ADMIN,
  ROLES.SUPER_ADMIN,
  ROLES.INVENTORY_MANAGER,
  ROLES.ORDER_MANAGER,
  ROLES.CUSTOMER_SUPPORT,
  ROLES.MARKETING_MANAGER,
];

export const PERMISSIONS = {
  DASHBOARD_VIEW: "dashboard:view",
  PRODUCTS_READ: "products:read",
  PRODUCTS_WRITE: "products:write",
  PRODUCTS_DELETE: "products:delete",
  INVENTORY_MANAGE: "inventory:manage",
  CATEGORIES_MANAGE: "categories:manage",
  DROPS_MANAGE: "drops:manage",
  ORDERS_READ: "orders:read",
  ORDERS_WRITE: "orders:write",
  SHIPMENTS_MANAGE: "shipments:manage",
  RETURNS_MANAGE: "returns:manage",
  REFUNDS_MANAGE: "refunds:manage",
  CUSTOMERS_READ: "customers:read",
  CUSTOMERS_SENSITIVE: "customers:sensitive",
  COUPONS_MANAGE: "coupons:manage",
  REVIEWS_MANAGE: "reviews:manage",
  MARKETING_MANAGE: "marketing:manage",
  ANALYTICS_VIEW: "analytics:view",
  EXPENSES_MANAGE: "expenses:manage",
  MEDIA_MANAGE: "media:manage",
  CONTENT_MANAGE: "content:manage",
  SUPPORT_MANAGE: "support:manage",
  STAFF_MANAGE: "staff:manage",
  AUDIT_VIEW: "audit:view",
  SETTINGS_MANAGE: "settings:manage",
  SELL_SUBMISSIONS_MANAGE: "sell_submissions:manage",
};

export const ROLE_PERMISSIONS = {
  [ROLES.CUSTOMER]: [],
  [ROLES.SUPER_ADMIN]: Object.values(PERMISSIONS),
  [ROLES.ADMIN]: Object.values(PERMISSIONS).filter(
    (p) => p !== PERMISSIONS.STAFF_MANAGE
  ),
  [ROLES.INVENTORY_MANAGER]: [
    PERMISSIONS.DASHBOARD_VIEW,
    PERMISSIONS.PRODUCTS_READ,
    PERMISSIONS.PRODUCTS_WRITE,
    PERMISSIONS.INVENTORY_MANAGE,
    PERMISSIONS.CATEGORIES_MANAGE,
    PERMISSIONS.DROPS_MANAGE,
    PERMISSIONS.MEDIA_MANAGE,
    PERMISSIONS.SELL_SUBMISSIONS_MANAGE,
  ],
  [ROLES.ORDER_MANAGER]: [
    PERMISSIONS.DASHBOARD_VIEW,
    PERMISSIONS.ORDERS_READ,
    PERMISSIONS.ORDERS_WRITE,
    PERMISSIONS.SHIPMENTS_MANAGE,
    PERMISSIONS.RETURNS_MANAGE,
    PERMISSIONS.REFUNDS_MANAGE,
    PERMISSIONS.CUSTOMERS_READ,
  ],
  [ROLES.CUSTOMER_SUPPORT]: [
    PERMISSIONS.DASHBOARD_VIEW,
    PERMISSIONS.ORDERS_READ,
    PERMISSIONS.RETURNS_MANAGE,
    PERMISSIONS.CUSTOMERS_READ,
    PERMISSIONS.SUPPORT_MANAGE,
    PERMISSIONS.REVIEWS_MANAGE,
  ],
  [ROLES.MARKETING_MANAGER]: [
    PERMISSIONS.DASHBOARD_VIEW,
    PERMISSIONS.COUPONS_MANAGE,
    PERMISSIONS.MARKETING_MANAGE,
    PERMISSIONS.CONTENT_MANAGE,
    PERMISSIONS.DROPS_MANAGE,
    PERMISSIONS.MEDIA_MANAGE,
    PERMISSIONS.ANALYTICS_VIEW,
    PERMISSIONS.REVIEWS_MANAGE,
  ],
};

export const CONDITION_GRADES = [
  {
    value: "new_with_tags",
    label: "New With Tags",
    short: "NWT",
    color: "#D4FF3F",
    description:
      "Unworn deadstock or original-tag item. Zero signs of wash, wear, or defects.",
  },
  {
    value: "like_new",
    label: "Like New",
    short: "9.5/10",
    color: "#A6DDFF",
    description:
      "Worn once or twice max. Crisp fabric, intact prints/hardware, no visible flaws.",
  },
  {
    value: "excellent",
    label: "Excellent",
    short: "9/10",
    color: "#B9A5FF",
    description:
      "Lightly pre-owned with minimal wash wear. No noticeable stains, holes, or pilling.",
  },
  {
    value: "very_good",
    label: "Very Good",
    short: "8/10",
    color: "#FF90C2",
    description:
      "Honest vintage character or gentle fading. Any minor flaw is photographed clearly.",
  },
  {
    value: "good",
    label: "Good",
    short: "7/10",
    color: "#FF7849",
    description:
      "Visible wear, soft fade, or tiny flaw documented in defect photos. Structurally solid.",
  },
  {
    value: "fair",
    label: "Fair",
    short: "6/10",
    color: "#FFFDF5",
    description:
      "Heavily loved archival/distressed piece. Distinct wear/repairs priced accordingly.",
  },
];

export const INVENTORY_STATUSES = [
  "draft",
  "scheduled",
  "available",
  "reserved",
  "sold_out",
  "archived",
];

export const INTAKE_STAGES = [
  "sourced",
  "cleaning",
  "quality_check",
  "photography",
  "listed",
  "sold",
];

export const ORDER_STATUSES = [
  "pending_payment",
  "confirmed",
  "processing",
  "packed",
  "shipped",
  "out_for_delivery",
  "delivered",
  "cancelled",
  "return_requested",
  "returned",
];

export const PAYMENT_STATUSES = [
  "pending",
  "authorized",
  "paid",
  "failed",
  "partially_refunded",
  "refunded",
  "cod_pending",
  "cod_collected",
];

export const REFUND_STATUSES = [
  "none",
  "pending",
  "processing",
  "completed",
  "failed",
];

export const AESTHETICS = [
  "Streetwear",
  "Vintage",
  "Y2K",
  "Old Money",
  "Minimalist",
  "Oversized",
  "Grunge",
  "Retro",
  "Casual",
  "Korean Fashion",
  "Workwear",
  "Sportswear",
];

export const INITIAL_CATEGORIES = [
  { name: "T-shirts", slug: "t-shirts", accent: "#D4FF3F" },
  { name: "Shirts", slug: "shirts", accent: "#A6DDFF" },
  { name: "Hoodies", slug: "hoodies", accent: "#B9A5FF" },
  { name: "Sweatshirts", slug: "sweatshirts", accent: "#FF90C2" },
  { name: "Jackets", slug: "jackets", accent: "#FF7849" },
  { name: "Jeans", slug: "jeans", accent: "#A6DDFF" },
  { name: "Cargo Pants", slug: "cargo-pants", accent: "#D4FF3F" },
  { name: "Trousers", slug: "trousers", accent: "#B9A5FF" },
  { name: "Shorts", slug: "shorts", accent: "#FF7849" },
  { name: "Sweaters", slug: "sweaters", accent: "#FF90C2" },
  { name: "Dresses", slug: "dresses", accent: "#FF90C2" },
  { name: "Accessories", slug: "accessories", accent: "#D4FF3F" },
  { name: "Shoes", slug: "shoes", accent: "#FF7849" },
  { name: "Bags", slug: "bags", accent: "#B9A5FF" },
  { name: "Caps", slug: "caps", accent: "#A6DDFF" },
];

export const GENDERS = ["men", "women", "unisex"];

export const FIT_TYPES = [
  "oversized",
  "boxy",
  "relaxed",
  "regular",
  "slim",
  "cropped",
  "wide-leg",
  "tailored",
];

export const SIZES = ["XS", "S", "M", "L", "XL", "XXL", "Free Size", "28", "30", "32", "34", "36", "UK 7", "UK 8", "UK 9", "UK 10"];

export const COLORS = [
  "Black",
  "White",
  "Cream",
  "Grey",
  "Navy",
  "Blue",
  "Olive",
  "Green",
  "Brown",
  "Beige",
  "Red",
  "Orange",
  "Pink",
  "Purple",
  "Yellow",
  "Multi",
];

export const INDIAN_STATES = [
  "Andhra Pradesh",
  "Arunachal Pradesh",
  "Assam",
  "Bihar",
  "Chhattisgarh",
  "Delhi",
  "Goa",
  "Gujarat",
  "Haryana",
  "Himachal Pradesh",
  "Jammu and Kashmir",
  "Jharkhand",
  "Karnataka",
  "Kerala",
  "Ladakh",
  "Madhya Pradesh",
  "Maharashtra",
  "Manipur",
  "Meghalaya",
  "Mizoram",
  "Nagaland",
  "Odisha",
  "Puducherry",
  "Punjab",
  "Rajasthan",
  "Sikkim",
  "Tamil Nadu",
  "Telangana",
  "Tripura",
  "Uttar Pradesh",
  "Uttarakhand",
  "West Bengal",
];

export const RETURN_REASONS = [
  "Measurements did not match listing",
  "Undisclosed defect or stain",
  "Wrong item received",
  "Damaged in transit",
  "Fit preference (eligible items only)",
  "Other",
];

export const SUPPORT_CATEGORIES = [
  "Order Status",
  "Payment Issue",
  "Shipping & Delivery",
  "Return & Refund",
  "Product Sizing",
  "Account & Points",
  "Sell to Drifty",
  "General Inquiry",
];

export const PAYMENT_METHOD_LABELS = {
  razorpay: "UPI / Card / Net Banking (Razorpay)",
  cod: "Cash on Delivery",
  store_credit: "Drifty Store Credit",
};

export const ORDER_STATUS_META = {
  pending_payment: { label: "Pending Payment", color: "#FFFDF5" },
  confirmed: { label: "Confirmed", color: "#D4FF3F" },
  processing: { label: "Processing", color: "#A6DDFF" },
  packed: { label: "Packed", color: "#B9A5FF" },
  shipped: { label: "Shipped", color: "#A6DDFF" },
  out_for_delivery: { label: "Out for Delivery", color: "#FF90C2" },
  delivered: { label: "Delivered", color: "#D4FF3F" },
  cancelled: { label: "Cancelled", color: "#FF7849" },
  return_requested: { label: "Return Requested", color: "#FF90C2" },
  returned: { label: "Returned", color: "#F3F0E2" },
};

