/**
 * All monetary amounts in Drifty are stored in integer paise (₹1 = 100 paise)
 * to eliminate IEEE-754 floating-point errors.
 */

export function rupeesToPaise(rupees) {
  const num = Number(rupees);
  if (!Number.isFinite(num)) return 0;
  return Math.round(num * 100);
}

export function paiseToRupees(paise) {
  const num = Number(paise);
  if (!Number.isFinite(num)) return 0;
  return num / 100;
}

export function formatINR(paise, options = {}) {
  const { showDecimals = false, compact = false } = options;
  const rupees = paiseToRupees(paise);
  if (compact && Math.abs(rupees) >= 100000) {
    return `₹${(rupees / 100000).toFixed(1)}L`;
  }
  return new Intl.NumberFormat("en-IN", {
    style: "currency",
    currency: "INR",
    minimumFractionDigits: showDecimals ? 2 : 0,
    maximumFractionDigits: showDecimals ? 2 : 0,
  }).format(rupees);
}

export function calcDiscountPercent(sellingPaise, originalPaise) {
  if (!originalPaise || originalPaise <= sellingPaise) return 0;
  return Math.round(((originalPaise - sellingPaise) / originalPaise) * 100);
}

export function cmToInches(cm) {
  if (cm === null || cm === undefined || cm === "") return null;
  const num = Number(cm);
  if (!Number.isFinite(num)) return null;
  return Math.round((num / 2.54) * 10) / 10;
}

export function inchesToCm(inches) {
  if (inches === null || inches === undefined || inches === "") return null;
  const num = Number(inches);
  if (!Number.isFinite(num)) return null;
  return Math.round(num * 2.54 * 10) / 10;
}

