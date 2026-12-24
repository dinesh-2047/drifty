"use client";

import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import {
  ShoppingBag,
  Zap,
  Heart,
  Share2,
  Ruler,
  Truck,
  RotateCcw,
  ShieldAlert,
  Maximize2,
  X,
  Star,
  CheckCircle2,
  Bell,
} from "lucide-react";
import { ConditionBadge, Badge } from "@/components/ui/Badge";
import { CONDITION_GRADES } from "@/constants";
import { formatINR, cmToInches } from "@/utils/currency";
import { useCartStore } from "@/store/cart-store";
import { useWishlistStore } from "@/store/wishlist-store";
import { toast } from "sonner";
import { cn } from "@/utils/helpers";

export default function ProductDetailClient({ product, reviews = [], similar = [] }) {
  const router = useRouter();
  const [selectedIdx, setSelectedIdx] = useState(0);
  const [fullscreen, setFullscreen] = useState(false);
  const [unit, setUnit] = useState("cm");
  const [pincode, setPincode] = useState("");
  const [pinResult, setPinResult] = useState(null);
  const [checkingPin, setCheckingPin] = useState(false);
  const [mounted, setMounted] = useState(false);

  const addItem = useCartStore((s) => s.addItem);
  const toggleWishlist = useWishlistStore((s) => s.toggleWishlist);
  const addRecentlyViewed = useWishlistStore((s) => s.addRecentlyViewed);
  const wishlisted = useWishlistStore((s) =>
    s.items.some((i) => i.productId === product._id)
  );

  const allImages = [
    ...(product.images || []),
    ...(product.defectImages || []).map((d) => ({ ...d, isDefect: true })),
  ];
  const primaryImage = allImages[0]?.url || "/placeholder-garment.svg";
  const currentImg = allImages[selectedIdx]?.url || primaryImage;

  const available = Math.max(
    0,
    (product.quantity ?? 1) - (product.reservedQuantity ?? 0)
  );
  const isSoldOut = product.inventoryStatus === "sold_out" || available <= 0;
  const isReserved = product.inventoryStatus === "reserved" && available <= 0;
  const conditionMeta = CONDITION_GRADES.find((g) => g.value === product.condition);

  useEffect(() => {
    setMounted(true);
    addRecentlyViewed({
      productId: product._id,
      slug: product.slug,
      name: product.name,
      brand: product.originalBrand,
      imageUrl: primaryImage,
      sellingPricePaise: product.sellingPricePaise,
      labelSize: product.labelSize,
      condition: product.condition,
    });
  }, [product._id]); // eslint-disable-line react-hooks/exhaustive-deps

  const cartPayload = {
    productId: product._id,
    slug: product.slug,
    name: product.name,
    brand: product.originalBrand,
    imageUrl: primaryImage,
    labelSize: product.labelSize,
    condition: product.condition,
    sellingPricePaise: product.sellingPricePaise,
    originalPricePaise: product.originalRetailPricePaise || 0,
    quantity: 1,
    maxQuantity: available || 1,
    isOneOfOne: product.isOneOfOne !== false,
  };

  const handleAddToBag = () => {
    if (isSoldOut || isReserved) return;
    addItem(cartPayload, true);
    toast.success("Added to your bag");
  };

  const handleBuyNow = () => {
    if (isSoldOut || isReserved) return;
    addItem(cartPayload, false);
    router.push("/checkout");
  };

  const handleShare = async () => {
    try {
      await navigator.clipboard.writeText(window.location.href);
      toast.success("Product link copied!");
    } catch {
      toast.info("Copy the URL from your address bar to share.");
    }
  };

  const handlePriceDropAlert = async () => {
    const res = await fetch("/api/account/wishlist/price-alert", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ productId: product._id }),
    });
    if (res.status === 401) {
      toast.info("Sign in to enable Drifty Price Drop alerts.");
      router.push("/login");
      return;
    }
    if (res.ok) toast.success("Price drop alert enabled for this piece!");
    else toast.error("Could not enable alert.");
  };

  const checkPincode = async (e) => {
    e.preventDefault();
    if (!/^[1-9][0-9]{5}$/.test(pincode.trim())) {
      setPinResult({ serviceable: false, message: "Enter a valid 6-digit Indian pincode." });
      return;
    }
    setCheckingPin(true);
    try {
      const res = await fetch(
        `/api/shipping/serviceability?pincode=${encodeURIComponent(pincode.trim())}&weight=${product.weightGrams || 350}`
      );
      const json = await res.json();
      setPinResult(json.data || json);
    } catch {
      setPinResult({ serviceable: false, message: "Unable to check pincode right now." });
    } finally {
      setCheckingPin(false);
    }
  };

  const measurements = Object.entries(product.measurementsCm || {}).filter(
    ([, val]) => val !== null && val !== undefined && val !== ""
  );

  return (
    <div className="max-w-[1440px] mx-auto px-4 md:px-6 py-8">
      {/* Breadcrumb */}
      <nav aria-label="Breadcrumb" className="mb-6 font-mono text-xs font-bold uppercase flex flex-wrap items-center gap-2 text-[#555555]">
        <Link href="/" className="hover:underline text-[#111111]">Home</Link>
        <span>/</span>
        <Link href="/shop" className="hover:underline text-[#111111]">Shop</Link>
        {product.category?.name ? (
          <>
            <span>/</span>
            <Link href={`/category/${product.category.slug}`} className="hover:underline text-[#111111]">
              {product.category.name}
            </Link>
          </>
        ) : null}
        <span>/</span>
        <span className="truncate max-w-[200px]">{product.name}</span>
      </nav>

      {/* Main Split Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12">
        {/* Gallery */}
        <div className="lg:col-span-7 space-y-4">
          <div className="relative aspect-[4/5] border-[3px] border-[#111111] shadow-[6px_6px_0px_#111111] rounded-[6px] overflow-hidden bg-[#F3F0E2] group">
            <img
              src={currentImg}
              alt={product.name}
              className={cn(
                "w-full h-full object-cover transition-transform duration-300 group-hover:scale-105 cursor-zoom-in",
                isSoldOut && "grayscale opacity-80"
              )}
              onClick={() => setFullscreen(true)}
            />
            {allImages[selectedIdx]?.isDefect ? (
              <span className="absolute top-3 left-3 px-3 py-1 bg-[#FF7849] border-2 border-[#111111] font-mono text-xs font-bold uppercase">
                Defect Close-up
              </span>
            ) : null}
            {isSoldOut ? (
              <span className="absolute inset-x-0 top-1/2 -translate-y-1/2 mx-auto w-fit px-8 py-3 bg-[#111111] text-[#D4FF3F] font-mono text-2xl font-bold uppercase border-4 border-[#D4FF3F] -rotate-6">
                SOLD · ARCHIVED
              </span>
            ) : null}
            <button
              type="button"
              onClick={() => setFullscreen(true)}
              aria-label="Open full-screen gallery"
              className="absolute bottom-3 right-3 p-2.5 bg-[#FFFFFF] border-2 border-[#111111] shadow-[2px_2px_0px_#111111] rounded-[4px] cursor-pointer"
            >
              <Maximize2 className="w-4 h-4" />
            </button>
          </div>

          {allImages.length > 1 ? (
            <div className="flex gap-3 overflow-x-auto pb-2">
              {allImages.map((img, i) => (
                <button
                  key={i}
                  type="button"
                  onClick={() => setSelectedIdx(i)}
                  className={cn(
                    "relative shrink-0 w-20 aspect-[4/5] border-2 rounded-[4px] overflow-hidden cursor-pointer",
                    selectedIdx === i
                      ? "border-[#111111] shadow-[3px_3px_0px_#D4FF3F]"
                      : "border-[#111111]/40 opacity-75 hover:opacity-100"
                  )}
                >
                  <img src={img.url} alt="" className="w-full h-full object-cover" />
                  {img.isDefect ? (
                    <span className="absolute inset-x-0 bottom-0 bg-[#FF7849] text-[9px] font-mono font-bold uppercase text-center">
                      Flaw
                    </span>
                  ) : null}
                </button>
              ))}
            </div>
          ) : null}

          {product.video?.url ? (
            <div className="border-[3px] border-[#111111] rounded-[6px] overflow-hidden bg-[#111111]">
              <video src={product.video.url} controls className="w-full max-h-[480px]" />
            </div>
          ) : null}
        </div>

        {/* Info Column */}
        <div className="lg:col-span-5 space-y-6">
          <div className="space-y-3">
            <div className="flex flex-wrap items-center gap-2">
              <ConditionBadge condition={product.condition} showScore />
              <Badge tone="white">{product.originalBrand}</Badge>
              <Badge tone="lavender">{product.gender}</Badge>
              <span className="font-mono text-[11px] font-bold text-[#666666] ml-auto">
                SKU: {product.sku}
              </span>
            </div>

            <h1 className="text-3xl md:text-4xl font-black uppercase tracking-tight leading-[1.05]">
              {product.name}
            </h1>

            <div className="flex items-baseline gap-3 pt-1">
              <span className="font-mono text-3xl font-bold">
                {formatINR(product.sellingPricePaise)}
              </span>
              {product.originalRetailPricePaise > product.sellingPricePaise ? (
                <>
                  <span className="font-mono text-lg text-[#666666] line-through">
                    {formatINR(product.originalRetailPricePaise)}
                  </span>
                  <Badge tone="orange">SAVE {product.discountPercent}%</Badge>
                </>
              ) : null}
            </div>
            <p className="font-mono text-[11px] text-[#555555]">
              Inclusive of applicable taxes. Free shipping above ₹999.
            </p>
          </div>

          {/* 1-of-1 Honest Scarcity Banner */}
          {product.isOneOfOne !== false && !isSoldOut ? (
            <div className="px-4 py-3 bg-[#D4FF3F] border-2 border-[#111111] shadow-[3px_3px_0px_#111111] rounded-[4px] font-mono text-xs font-bold uppercase">
              Only 1 exists. Once it is gone, it is gone.
            </div>
          ) : isSoldOut ? (
            <div className="px-4 py-3 bg-[#111111] text-[#D4FF3F] border-2 border-[#111111] rounded-[4px] font-mono text-xs font-bold uppercase">
              This 1-of-1 piece has been sold &amp; archived. Check similar finds below.
            </div>
          ) : isReserved ? (
            <div className="px-4 py-3 bg-[#FF7849] border-2 border-[#111111] rounded-[4px] font-mono text-xs font-bold uppercase">
              Currently reserved in another shopper&apos;s checkout. Check back shortly.
            </div>
          ) : null}

          {/* Size & Fit */}
          <div className="grid grid-cols-3 gap-2 font-mono text-xs">
            <div className="p-3 bg-[#FFFFFF] border-2 border-[#111111] rounded-[4px]">
              <p className="text-[10px] text-[#666666] uppercase">Label Size</p>
              <p className="font-bold text-sm">{product.labelSize}</p>
            </div>
            <div className="p-3 bg-[#FFFFFF] border-2 border-[#111111] rounded-[4px]">
              <p className="text-[10px] text-[#666666] uppercase">Fit</p>
              <p className="font-bold text-sm capitalize">{product.fitType || "Regular"}</p>
            </div>
            <div className="p-3 bg-[#FFFFFF] border-2 border-[#111111] rounded-[4px]">
              <p className="text-[10px] text-[#666666] uppercase">Color</p>
              <p className="font-bold text-sm capitalize">{product.color}</p>
            </div>
          </div>

          {/* Action Buttons */}
          <div className="space-y-3">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <button
                type="button"
                disabled={isSoldOut || isReserved}
                onClick={handleAddToBag}
                className="min-h-[52px] px-6 bg-[#D4FF3F] text-[#111111] font-bold uppercase text-sm border-[3px] border-[#111111] shadow-[4px_4px_0px_#111111] rounded-[4px] brutal-press flex items-center justify-center gap-2 cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed"
              >
                <ShoppingBag className="w-5 h-5" />
                {isSoldOut ? "Sold Out" : isReserved ? "Reserved" : "Add to Bag"}
              </button>
              <button
                type="button"
                disabled={isSoldOut || isReserved}
                onClick={handleBuyNow}
                className="min-h-[52px] px-6 bg-[#111111] text-[#D4FF3F] font-bold uppercase text-sm border-[3px] border-[#111111] shadow-[4px_4px_0px_#111111] rounded-[4px] brutal-press flex items-center justify-center gap-2 cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed"
              >
                <Zap className="w-5 h-5" /> Buy Now
              </button>
            </div>

            <div className="grid grid-cols-3 gap-2">
              <button
                type="button"
                onClick={() => {
                  const added = toggleWishlist({
                    productId: product._id,
                    slug: product.slug,
                    name: product.name,
                    brand: product.originalBrand,
                    imageUrl: primaryImage,
                    sellingPricePaise: product.sellingPricePaise,
                    labelSize: product.labelSize,
                    condition: product.condition,
                  });
                  toast.success(added ? "Saved to wishlist" : "Removed from wishlist");
                }}
                className={cn(
                  "min-h-[44px] border-2 border-[#111111] rounded-[4px] font-mono text-xs font-bold uppercase flex items-center justify-center gap-1.5 cursor-pointer",
                  mounted && wishlisted ? "bg-[#FF90C2]" : "bg-[#FFFFFF] hover:bg-[#FF90C2]"
                )}
              >
                <Heart className={cn("w-4 h-4", mounted && wishlisted && "fill-[#111111]")} />
                Wishlist
              </button>
              <button
                type="button"
                onClick={handlePriceDropAlert}
                className="min-h-[44px] bg-[#FFFFFF] hover:bg-[#A6DDFF] border-2 border-[#111111] rounded-[4px] font-mono text-xs font-bold uppercase flex items-center justify-center gap-1.5 cursor-pointer"
              >
                <Bell className="w-4 h-4" /> Price Alert
              </button>
              <button
                type="button"
                onClick={handleShare}
                className="min-h-[44px] bg-[#FFFFFF] hover:bg-[#B9A5FF] border-2 border-[#111111] rounded-[4px] font-mono text-xs font-bold uppercase flex items-center justify-center gap-1.5 cursor-pointer"
              >
                <Share2 className="w-4 h-4" /> Share
              </button>
            </div>
          </div>

          {/* Measurements Table */}
          {measurements.length > 0 ? (
            <div className="p-4 bg-[#FFFFFF] border-[3px] border-[#111111] shadow-[4px_4px_0px_#111111] rounded-[6px] space-y-3">
              <div className="flex items-center justify-between">
                <h2 className="font-black uppercase text-sm flex items-center gap-2">
                  <Ruler className="w-4 h-4" /> Actual Measurements
                </h2>
                <div className="flex border-2 border-[#111111] rounded-[3px] overflow-hidden font-mono text-[11px] font-bold">
                  <button
                    type="button"
                    onClick={() => setUnit("cm")}
                    className={cn(
                      "px-2.5 py-1 cursor-pointer",
                      unit === "cm" ? "bg-[#111111] text-[#D4FF3F]" : "bg-[#FFFDF5]"
                    )}
                  >
                    CM
                  </button>
                  <button
                    type="button"
                    onClick={() => setUnit("in")}
                    className={cn(
                      "px-2.5 py-1 border-l-2 border-[#111111] cursor-pointer",
                      unit === "in" ? "bg-[#111111] text-[#D4FF3F]" : "bg-[#FFFDF5]"
                    )}
                  >
                    IN
                  </button>
                </div>
              </div>
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
                {measurements.map(([k, val]) => (
                  <div key={k} className="p-2 bg-[#FFFDF5] border-2 border-[#111111] rounded-[3px]">
                    <p className="font-mono text-[10px] uppercase text-[#555555]">{k}</p>
                    <p className="font-mono text-sm font-bold">
                      {unit === "cm" ? `${val} cm` : `${cmToInches(val)} in`}
                    </p>
                  </div>
                ))}
              </div>
              <Link
                href="/fit-finder"
                className="inline-block font-mono text-[11px] font-bold underline"
              >
                Compare with your saved measurements in Fit Finder →
              </Link>
            </div>
          ) : null}

          {/* Condition & Defects */}
          <div className="p-4 bg-[#FFFDF5] border-2 border-[#111111] rounded-[6px] space-y-2">
            <h2 className="font-black uppercase text-sm">
              Condition: {conditionMeta?.label || product.condition}
            </h2>
            <p className="text-xs text-[#333333] leading-relaxed">
              {conditionMeta?.description}
            </p>
            {product.defectDescription ? (
              <div className="mt-2 p-3 bg-[#FF7849]/25 border-2 border-[#111111] rounded-[4px] flex gap-2">
                <ShieldAlert className="w-4 h-4 shrink-0 mt-0.5" />
                <div className="text-xs">
                  <p className="font-bold uppercase">Honest Flaw Note</p>
                  <p>{product.defectDescription}</p>
                </div>
              </div>
            ) : (
              <p className="font-mono text-[11px] font-bold text-[#166534] flex items-center gap-1 pt-1">
                <CheckCircle2 className="w-3.5 h-3.5" /> No visible defects noted on inspection.
              </p>
            )}
          </div>

          {/* Pincode Checker */}
          <div className="p-4 bg-[#FFFFFF] border-2 border-[#111111] rounded-[6px] space-y-3">
            <h2 className="font-black uppercase text-sm flex items-center gap-2">
              <Truck className="w-4 h-4" /> Delivery &amp; Serviceability
            </h2>
            <form onSubmit={checkPincode} className="flex gap-2">
              <input
                type="text"
                inputMode="numeric"
                maxLength={6}
                value={pincode}
                onChange={(e) => setPincode(e.target.value.replace(/\D/g, ""))}
                placeholder="Enter 6-digit pincode"
                className="flex-1 min-h-[42px] px-3 border-2 border-[#111111] rounded-[4px] font-mono text-xs"
              />
              <button
                type="submit"
                disabled={checkingPin}
                className="px-4 min-h-[42px] bg-[#111111] text-[#D4FF3F] font-mono text-xs font-bold uppercase rounded-[4px] cursor-pointer"
              >
                {checkingPin ? "..." : "Check"}
              </button>
            </form>
            {pinResult ? (
              <p
                className={cn(
                  "text-xs font-bold",
                  pinResult.serviceable ? "text-[#166534]" : "text-[#C62828]"
                )}
              >
                {pinResult.message}
              </p>
            ) : null}
            <div className="flex flex-wrap gap-3 pt-1 font-mono text-[11px] text-[#444444]">
              <span className="flex items-center gap-1">
                <RotateCcw className="w-3.5 h-3.5" />
                {product.isReturnable !== false
                  ? `${product.returnWindowDays || 7}-day return eligible`
                  : "Final sale (non-returnable)"}
              </span>
              <span>
                {product.codEligible !== false ? "COD Available" : "Prepaid Only"}
              </span>
            </div>
          </div>

          {/* Description & Care */}
          <div className="space-y-3 pt-2">
            <h2 className="font-black uppercase text-sm border-b-2 border-[#111111] pb-1">
              Details &amp; Story
            </h2>
            <p className="text-sm text-[#222222] leading-relaxed whitespace-pre-line">
              {product.description}
            </p>
            <div className="grid grid-cols-2 gap-3 text-xs pt-2">
              {product.material || product.fabric ? (
                <div>
                  <span className="font-mono uppercase text-[#666666] block">Material</span>
                  <span className="font-bold">{product.material || product.fabric}</span>
                </div>
              ) : null}
              {product.careInstructions ? (
                <div>
                  <span className="font-mono uppercase text-[#666666] block">Care</span>
                  <span className="font-bold">{product.careInstructions}</span>
                </div>
              ) : null}
            </div>
            {product.aesthetics?.length ? (
              <div className="flex flex-wrap gap-1.5 pt-2">
                {product.aesthetics.map((a) => (
                  <Link
                    key={a}
                    href={`/shop?aesthetic=${encodeURIComponent(a)}`}
                    className="px-2.5 py-1 bg-[#B9A5FF] border-2 border-[#111111] font-mono text-[10px] font-bold uppercase rounded-[3px]"
                  >
                    #{a}
                  </Link>
                ))}
              </div>
            ) : null}
          </div>
        </div>
      </div>

      {/* Reviews */}
      {reviews.length > 0 ? (
        <section className="mt-16 pt-10 border-t-[3px] border-[#111111]">
          <h2 className="text-2xl md:text-3xl font-black uppercase mb-6">
            Customer Reviews ({reviews.length})
          </h2>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            {reviews.map((rev) => (
              <div
                key={rev._id}
                className="p-4 bg-[#FFFFFF] border-2 border-[#111111] shadow-[3px_3px_0px_#111111] rounded-[6px] space-y-2"
              >
                <div className="flex items-center justify-between">
                  <div className="flex gap-0.5">
                    {Array.from({ length: 5 }).map((_, i) => (
                      <Star
                        key={i}
                        className={`w-4 h-4 ${i < rev.rating ? "fill-[#111111]" : "text-[#CCC]"}`}
                      />
                    ))}
                  </div>
                  {rev.isVerifiedPurchase ? <Badge tone="lime">Verified</Badge> : null}
                </div>
                <p className="text-sm">{rev.comment}</p>
                <p className="font-mono text-[11px] font-bold uppercase text-[#555555]">
                  — {rev.userId?.name || "Buyer"}
                </p>
              </div>
            ))}
          </div>
        </section>
      ) : null}

      {/* Fullscreen Lightbox */}
      {fullscreen ? (
        <div
          className="fixed inset-0 z-50 bg-[#111111]/95 flex items-center justify-center p-4"
          role="dialog"
          aria-modal="true"
          onClick={() => setFullscreen(false)}
        >
          <button
            type="button"
            aria-label="Close gallery"
            onClick={() => setFullscreen(false)}
            className="absolute top-4 right-4 p-2.5 bg-[#D4FF3F] border-2 border-[#111111] rounded-[4px] cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
          <img
            src={currentImg}
            alt={product.name}
            className="max-h-[90vh] max-w-[90vw] object-contain border-[3px] border-[#FFFDF5]"
            onClick={(e) => e.stopPropagation()}
          />
        </div>
      ) : null}
    </div>
  );
}

