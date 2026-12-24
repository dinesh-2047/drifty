import { Product, Coupon, CouponRedemption, Order, Settings, User } from "@/models";
import { BRAND } from "@/constants";
import { AppError } from "@/lib/api-response";

export async function getStoreSettings() {
  const settings = await Settings.findOne({ key: "store" }).lean();
  return (
    settings || {
      shipping: {
        flatChargePaise: BRAND.defaultFlatShippingPaise,
        freeThresholdPaise: BRAND.defaultFreeShippingThresholdPaise,
        codFeePaise: BRAND.defaultCodFeePaise,
        codEnabled: true,
        codMaxOrderPaise: 500000,
        restrictedPincodes: [],
        defaultEstimateDays: "4–6 business days",
      },
      inventory: {
        reservationMinutes: BRAND.defaultReservationMinutes,
      },
      loyalty: {
        enabled: true,
        pointsPerHundredRupees: BRAND.pointsPerHundredRupees,
        pointValuePaise: BRAND.pointValuePaise,
      },
      tax: {
        gstIncluded: true,
        gstRatePercent: 5,
      },
    }
  );
}

export async function validateCoupon({
  code,
  subtotalPaise,
  items = [],
  userId = null,
  email = "",
}) {
  if (!code) return { valid: false, discountPaise: 0, coupon: null, freeShipping: false };
  const cleanCode = String(code).trim().toUpperCase();
  const coupon = await Coupon.findOne({ code: cleanCode, isActive: true }).lean();

  if (!coupon) {
    throw new AppError(`Coupon "${cleanCode}" is invalid or inactive.`, 400);
  }

  const now = new Date();
  if (coupon.startsAt && new Date(coupon.startsAt) > now) {
    throw new AppError(`Coupon "${cleanCode}" is not active yet.`, 400);
  }
  if (coupon.expiresAt && new Date(coupon.expiresAt) < now) {
    throw new AppError(`Coupon "${cleanCode}" has expired.`, 400);
  }
  if (coupon.usageLimit && coupon.usageCount >= coupon.usageLimit) {
    throw new AppError(`Coupon "${cleanCode}" has reached its usage limit.`, 400);
  }
  if (coupon.minOrderValuePaise && subtotalPaise < coupon.minOrderValuePaise) {
    throw new AppError(
      `Minimum order value of ₹${Math.round(coupon.minOrderValuePaise / 100)} required for "${cleanCode}".`,
      400
    );
  }

  const totalItems = items.reduce((acc, i) => acc + (Number(i.quantity) || 1), 0);
  if (coupon.minItemCount && totalItems < coupon.minItemCount) {
    throw new AppError(
      `Add at least ${coupon.minItemCount} items to use "${cleanCode}".`,
      400
    );
  }

  // Per-user usage check
  if (coupon.perUserLimit && (userId || email)) {
    const query = { couponId: coupon._id };
    if (userId) query.userId = userId;
    else query.email = String(email).toLowerCase();
    const used = await CouponRedemption.countDocuments(query);
    if (used >= coupon.perUserLimit) {
      throw new AppError(`You have already used coupon "${cleanCode}".`, 400);
    }
  }

  // First-order only check
  if (coupon.firstOrderOnly && (userId || email)) {
    const prevOrders = await Order.countDocuments({
      $or: [
        ...(userId ? [{ userId }] : []),
        ...(email ? [{ guestEmail: String(email).toLowerCase() }] : []),
      ],
      status: { $nin: ["cancelled", "pending_payment"] },
    });
    if (prevOrders > 0) {
      throw new AppError(`"${cleanCode}" is valid on your first order only.`, 400);
    }
  }

  // Eligible subtotal based on category/product scope
  let eligibleSubtotal = subtotalPaise;
  if (coupon.categoryIds?.length || coupon.productIds?.length) {
    const catSet = new Set((coupon.categoryIds || []).map(String));
    const prodSet = new Set((coupon.productIds || []).map(String));
    eligibleSubtotal = items.reduce((sum, item) => {
      const matchesProd = prodSet.has(String(item.productId));
      const matchesCat = catSet.has(String(item.categoryId || ""));
      return matchesProd || matchesCat ? sum + item.lineTotalPaise : sum;
    }, 0);
    if (eligibleSubtotal === 0) {
      throw new AppError(`"${cleanCode}" does not apply to items in your bag.`, 400);
    }
  }

  let discountPaise = 0;
  let freeShipping = false;

  if (coupon.type === "percentage" || coupon.type === "bmsm") {
    discountPaise = Math.round((eligibleSubtotal * coupon.value) / 100);
    if (coupon.maxDiscountPaise) {
      discountPaise = Math.min(discountPaise, coupon.maxDiscountPaise);
    }
  } else if (coupon.type === "fixed") {
    discountPaise = Math.min(eligibleSubtotal, coupon.value);
  } else if (coupon.type === "free_shipping") {
    freeShipping = true;
  }

  return {
    valid: true,
    coupon,
    discountPaise: Math.min(subtotalPaise, Math.max(0, discountPaise)),
    freeShipping,
  };
}

/**
 * Revalidates every cart item against MongoDB and computes authoritative server-side totals in integer paise.
 */
export async function calculateCheckoutTotals({
  items,
  pincode = "",
  paymentMethod = "razorpay",
  couponCode = "",
  useStoreCreditPaise = 0,
  usePoints = 0,
  userId = null,
  email = "",
  strictStock = true,
}) {
  const settings = await getStoreSettings();
  const productIds = items.map((i) => i.productId);
  const dbProducts = await Product.find({ _id: { $in: productIds } })
    .select("+costPricePaise")
    .lean();
  const prodMap = new Map(dbProducts.map((p) => [String(p._id), p]));

  const lineItems = [];
  let subtotalPaise = 0;
  let allCodEligible = true;
  let totalWeightGrams = 0;

  for (const reqItem of items) {
    const product = prodMap.get(String(reqItem.productId));
    if (!product || !product.isPublished) {
      throw new AppError("One or more products in your bag are no longer available.", 400);
    }
    const qty = Math.max(1, Number(reqItem.quantity) || 1);
    const avail = Math.max(0, (product.quantity || 0) - (product.reservedQuantity || 0));

    if (strictStock && (product.inventoryStatus === "sold_out" || avail < qty)) {
      throw new AppError(
        `"${product.name}" is out of stock or currently reserved by another shopper.`,
        409
      );
    }
    if (!product.codEligible) allCodEligible = false;

    const unitPricePaise = product.sellingPricePaise;
    const lineTotalPaise = unitPricePaise * qty;
    subtotalPaise += lineTotalPaise;
    totalWeightGrams += (product.weightGrams || 350) * qty;

    const primaryImg =
      product.images?.find((img) => img.isPrimary)?.url ||
      product.images?.[0]?.url ||
      "";

    lineItems.push({
      productId: product._id,
      categoryId: product.category,
      sku: product.sku,
      slug: product.slug,
      name: product.name,
      originalBrand: product.originalBrand || "",
      imageUrl: primaryImg,
      labelSize: product.labelSize,
      condition: product.condition,
      color: product.color,
      quantity: qty,
      unitPricePaise,
      originalPricePaise: product.originalRetailPricePaise || 0,
      costPricePaise: product.costPricePaise || 0,
      lineTotalPaise,
      isReturnable: product.isReturnable !== false,
      returnWindowDays: product.returnWindowDays || 7,
      weightGrams: product.weightGrams || 350,
      vendorId: product.vendorId || null,
    });
  }

  // Restricted pincode check
  if (pincode && settings.shipping?.restrictedPincodes?.includes(pincode)) {
    throw new AppError(`Sorry, we currently do not deliver to pincode ${pincode}.`, 400);
  }

  // Coupon validation
  let discountPaise = 0;
  let freeShippingByCoupon = false;
  let appliedCoupon = null;

  if (couponCode) {
    const couponResult = await validateCoupon({
      code: couponCode,
      subtotalPaise,
      items: lineItems,
      userId,
      email,
    });
    discountPaise = couponResult.discountPaise;
    freeShippingByCoupon = couponResult.freeShipping;
    appliedCoupon = couponResult.coupon;
  }

  const afterDiscount = Math.max(0, subtotalPaise - discountPaise);

  // Shipping charge
  let shippingPaise = 0;
  const freeThreshold = settings.shipping?.freeThresholdPaise ?? BRAND.defaultFreeShippingThresholdPaise;
  if (!freeShippingByCoupon && afterDiscount < freeThreshold) {
    shippingPaise = settings.shipping?.flatChargePaise ?? BRAND.defaultFlatShippingPaise;
  }

  // COD fee & eligibility
  let codFeePaise = 0;
  if (paymentMethod === "cod") {
    if (!settings.shipping?.codEnabled) {
      throw new AppError("Cash on Delivery is currently disabled.", 400);
    }
    if (!allCodEligible) {
      throw new AppError("One or more items in your bag are not eligible for Cash on Delivery.", 400);
    }
    if (afterDiscount > (settings.shipping?.codMaxOrderPaise ?? 500000)) {
      throw new AppError("Order value exceeds the Cash on Delivery limit. Please pay online.", 400);
    }
    codFeePaise = settings.shipping?.codFeePaise ?? BRAND.defaultCodFeePaise;
  }

  // Loyalty points & store credit (authenticated users only)
  let pointsUsed = 0;
  let pointsDiscountPaise = 0;
  let storeCreditUsedPaise = 0;

  if (userId && (usePoints > 0 || useStoreCreditPaise > 0)) {
    const user = await User.findById(userId).select("loyaltyPoints storeCreditPaise").lean();
    if (user) {
      const pointValue = settings.loyalty?.pointValuePaise ?? BRAND.pointValuePaise;
      if (usePoints > 0 && settings.loyalty?.enabled !== false) {
        const maxPointsAllowed = Math.min(user.loyaltyPoints || 0, Number(usePoints));
        const maxPointsByTotal = Math.floor((afterDiscount + shippingPaise) / pointValue);
        pointsUsed = Math.max(0, Math.min(maxPointsAllowed, maxPointsByTotal));
        pointsDiscountPaise = pointsUsed * pointValue;
      }

      if (useStoreCreditPaise > 0) {
        const remaining = Math.max(0, afterDiscount + shippingPaise + codFeePaise - pointsDiscountPaise);
        storeCreditUsedPaise = Math.max(
          0,
          Math.min(user.storeCreditPaise || 0, Number(useStoreCreditPaise), remaining)
        );
      }
    }
  }

  // Tax calculation (GST inclusive display or exclusive)
  const gstRate = settings.tax?.gstRatePercent ?? 5;
  const gstIncluded = settings.tax?.gstIncluded !== false;
  const taxableBase = Math.max(0, afterDiscount - pointsDiscountPaise);
  const taxPaise = gstIncluded
    ? Math.round(taxableBase - taxableBase / (1 + gstRate / 100))
    : Math.round((taxableBase * gstRate) / 100);

  const totalPaise = Math.max(
    0,
    afterDiscount +
      shippingPaise +
      codFeePaise -
      pointsDiscountPaise -
      storeCreditUsedPaise +
      (gstIncluded ? 0 : taxPaise)
  );

  // Points earned after delivery
  const ptsPer100 = settings.loyalty?.pointsPerHundredRupees ?? BRAND.pointsPerHundredRupees;
  const pointsEarned =
    settings.loyalty?.enabled !== false
      ? Math.floor((afterDiscount / 10000) * ptsPer100)
      : 0;

  return {
    lineItems,
    totalWeightGrams,
    pricing: {
      subtotalPaise,
      discountPaise,
      couponCode: appliedCoupon?.code || "",
      storeCreditUsedPaise,
      pointsUsed,
      pointsDiscountPaise,
      shippingPaise,
      codFeePaise,
      taxPaise,
      totalPaise,
      currency: "INR",
    },
    pointsEarned,
    appliedCoupon,
    settings,
    freeThresholdPaise: freeThreshold,
    amountToFreeShippingPaise: Math.max(0, freeThreshold - afterDiscount),
  };
}

