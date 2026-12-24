import { integrations } from "@/config/env";
import { getStoreSettings } from "@/services/pricing.service";

const cachedToken =
  globalThis.__driftyShiprocketToken ||
  (globalThis.__driftyShiprocketToken = { token: null, expiresAt: 0 });

async function getShiprocketToken() {
  if (!integrations.hasShiprocket()) return null;
  if (cachedToken.token && Date.now() < cachedToken.expiresAt) {
    return cachedToken.token;
  }

  const res = await fetch("https://apiv2.shiprocket.in/v1/external/auth/login", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      email: process.env.SHIPROCKET_EMAIL,
      password: process.env.SHIPROCKET_PASSWORD,
    }),
  });

  if (!res.ok) {
    throw new Error("Failed to authenticate with Shiprocket API.");
  }

  const data = await res.json();
  cachedToken.token = data.token;
  // Shiprocket tokens expire in 10 days; cache for 8 days
  cachedToken.expiresAt = Date.now() + 8 * 24 * 60 * 60 * 1000;
  return data.token;
}

export async function checkPincodeServiceability({ pincode, weightGrams = 350, cod = true }) {
  const settings = await getStoreSettings();
  const cleanPin = String(pincode || "").trim();

  if (!/^[1-9][0-9]{5}$/.test(cleanPin)) {
    return { serviceable: false, message: "Enter a valid 6-digit Indian pincode." };
  }

  if (settings.shipping?.restrictedPincodes?.includes(cleanPin)) {
    return {
      serviceable: false,
      message: `Delivery is currently unavailable for pincode ${cleanPin}.`,
    };
  }

  if (!integrations.hasShiprocket()) {
    // Manual shipping fallback clearly labeled
    const zoneDigit = Number(cleanPin[0]);
    const days = zoneDigit <= 4 ? "3–5 business days" : "5–7 business days";
    const etaDate = new Date(Date.now() + (zoneDigit <= 4 ? 4 : 6) * 24 * 60 * 60 * 1000);
    return {
      serviceable: true,
      mode: "manual",
      codAvailable: Boolean(settings.shipping?.codEnabled && cod),
      estimatedDays: days,
      estimatedDeliveryDate: etaDate.toISOString(),
      shippingChargePaise: settings.shipping?.flatChargePaise ?? 7900,
      freeShippingThresholdPaise: settings.shipping?.freeThresholdPaise ?? 99900,
      courierName: "Standard Courier (Manual Mode)",
      message: `Deliverable in ${days}. Free shipping above ₹${Math.round(
        (settings.shipping?.freeThresholdPaise ?? 99900) / 100
      )}.`,
    };
  }

  try {
    const token = await getShiprocketToken();
    const pickup = process.env.SHIPROCKET_PICKUP_PINDODE || "400001";
    const weightKg = Math.max(0.25, weightGrams / 1000);
    const url = `https://apiv2.shiprocket.in/v1/external/courier/serviceability/?pickup_postcode=${pickup}&delivery_postcode=${cleanPin}&weight=${weightKg}&cod=${cod ? 1 : 0}`;
    const res = await fetch(url, {
      headers: { Authorization: `Bearer ${token}` },
    });
    const data = await res.json();
    const couriers = data?.data?.available_courier_companies || [];
    if (couriers.length === 0) {
      return { serviceable: false, mode: "shiprocket", message: "No couriers service this pincode." };
    }
    const fastest = couriers.sort((a, b) => a.estimated_delivery_days - b.estimated_delivery_days)[0];
    return {
      serviceable: true,
      mode: "shiprocket",
      codAvailable: Boolean(fastest.cod),
      estimatedDays: `${fastest.estimated_delivery_days} days`,
      estimatedDeliveryDate: fastest.etd || "",
      shippingChargePaise: Math.round((fastest.rate || 79) * 100),
      freeShippingThresholdPaise: settings.shipping?.freeThresholdPaise ?? 99900,
      courierName: fastest.courier_name,
      message: `Deliverable via ${fastest.courier_name} in ~${fastest.estimated_delivery_days} days.`,
    };
  } catch (err) {
    console.error("[Shiprocket] Serviceability error:", err?.message);
    return {
      serviceable: true,
      mode: "manual_fallback",
      codAvailable: Boolean(settings.shipping?.codEnabled),
      estimatedDays: settings.shipping?.defaultEstimateDays || "4–6 business days",
      shippingChargePaise: settings.shipping?.flatChargePaise ?? 7900,
      message: "Estimated delivery 4–6 business days (standard shipping).",
    };
  }
}

export async function createShipmentOrder(order, dimensions = { length: 30, breadth: 25, height: 6 }) {
  if (!integrations.hasShiprocket()) {
    return {
      provider: "manual",
      awbCode: `DRFMAN${Date.now().toString().slice(-8)}`,
      courierName: "Manual Dispatch",
      status: "created",
      note: "Shiprocket credentials not configured. Using manual shipping mode.",
    };
  }

  const token = await getShiprocketToken();
  const payload = {
    order_id: order.orderNumber,
    order_date: new Date(order.createdAt).toISOString().slice(0, 16).replace("T", " "),
    pickup_location: process.env.SHIPROCKET_PICKUP_LOCATION || "Primary",
    billing_customer_name: order.billingAddress.fullName,
    billing_last_name: "",
    billing_address: order.billingAddress.addressLine1,
    billing_address_2: order.billingAddress.addressLine2 || "",
    billing_city: order.billingAddress.city,
    billing_pincode: order.billingAddress.pincode,
    billing_state: order.billingAddress.state,
    billing_country: "India",
    billing_email: order.billingAddress.email || order.guestEmail || "customer@drifty.in",
    billing_phone: order.billingAddress.phone,
    shipping_is_billing: true,
    order_items: order.items.map((i) => ({
      name: i.name,
      sku: i.sku,
      units: i.quantity,
      selling_price: i.unitPricePaise / 100,
    })),
    payment_method: order.paymentMethod === "cod" ? "COD" : "Prepaid",
    sub_total: order.pricing.totalPaise / 100,
    length: dimensions.length,
    breadth: dimensions.breadth,
    height: dimensions.height,
    weight: Math.max(0.25, order.items.reduce((w, i) => w + (i.weightGrams || 350) * i.quantity, 0) / 1000),
  };

  const res = await fetch("https://apiv2.shiprocket.in/v1/external/orders/create/adhoc", {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${token}`,
    },
    body: JSON.stringify(payload),
  });

  const data = await res.json();
  if (!res.ok) {
    throw new Error(data?.message || "Shiprocket order creation failed.");
  }

  return {
    provider: "shiprocket",
    shiprocketOrderId: String(data.order_id || ""),
    shiprocketShipmentId: String(data.shipment_id || ""),
    awbCode: data.awb_code || "",
    courierName: data.courier_name || "",
    status: data.awb_code ? "awb_assigned" : "created",
  };
}

