"use client";

import { useState, useEffect } from "react";
import Link from "next/link";
import { Trash2, Heart, ArrowRight, ShoppingBag } from "lucide-react";
import StorefrontShell from "@/components/storefront/StorefrontShell";
import { EmptyState } from "@/components/ui/Misc";
import { Button } from "@/components/ui/Button";
import { useCartStore } from "@/store/cart-store";
import { useWishlistStore } from "@/store/wishlist-store";
import { formatINR } from "@/utils/currency";
import { BRAND } from "@/constants";
import { toast } from "sonner";

export default function CartPage() {
  const [mounted, setMounted] = useState(false);
  const {
    items,
    savedForLater,
    removeItem,
    saveForLater,
    moveToCart,
    couponCode,
    setCouponCode,
    subtotalPaise,
  } = useCartStore();
  const toggleWishlist = useWishlistStore((s) => s.toggleWishlist);

  const [couponInput, setCouponInput] = useState(couponCode || "");
  const [discountPaise, setDiscountPaise] = useState(0);

  useEffect(() => {
    setMounted(true);
  }, []);

  const subtotal = mounted ? subtotalPaise() : 0;
  const threshold = BRAND.defaultFreeShippingThresholdPaise;
  const shipping = subtotal >= threshold || subtotal === 0 ? 0 : BRAND.defaultFlatShippingPaise;
  const total = Math.max(0, subtotal - discountPaise + shipping);

  const applyCoupon = async (e) => {
    e.preventDefault();
    if (!couponInput.trim()) return;
    try {
      const res = await fetch("/api/coupons/validate", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          code: couponInput.trim(),
          subtotalPaise: subtotal,
          items: items.map((i) => ({
            productId: i.productId,
            quantity: i.quantity,
            lineTotalPaise: i.sellingPricePaise * i.quantity,
          })),
        }),
      });
      const json = await res.json();
      if (!res.ok) throw new Error(json.error || "Invalid coupon");
      setCouponCode(json.data.code);
      setDiscountPaise(json.data.discountPaise || 0);
      toast.success(`Coupon ${json.data.code} applied!`);
    } catch (err) {
      setDiscountPaise(0);
      toast.error(err.message);
    }
  };

  return (
    <StorefrontShell>
      <div className="max-w-[1280px] mx-auto px-4 md:px-6 py-10 space-y-10">
        <div className="flex items-end justify-between border-b-[3px] border-[#111111] pb-4">
          <h1 className="text-3xl md:text-5xl font-black uppercase tracking-tight">
            Shopping Bag
          </h1>
          <span className="font-mono text-sm font-bold">
            {mounted ? items.reduce((a, b) => a + b.quantity, 0) : 0} item(s)
          </span>
        </div>

        {!mounted ? (
          <div className="h-48 bg-[#F3F0E2] border-2 border-[#111111] animate-pulse" />
        ) : items.length === 0 ? (
          <EmptyState
            icon={ShoppingBag}
            title="Your bag is empty"
            description="One-of-one pieces don't wait around. Go hunt something fire."
            actionHref="/shop"
            actionLabel="Start Thrifting"
          />
        ) : (
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
            <div className="lg:col-span-8 space-y-4">
              {items.map((item) => (
                <div
                  key={item.productId}
                  className="flex gap-4 p-4 bg-[#FFFFFF] border-[3px] border-[#111111] shadow-[4px_4px_0px_#111111] rounded-[6px]"
                >
                  <Link
                    href={`/product/${item.slug}`}
                    className="shrink-0 w-24 sm:w-28 aspect-[4/5] border-2 border-[#111111] overflow-hidden"
                  >
                    <img
                      src={item.imageUrl || "/placeholder-garment.svg"}
                      alt={item.name}
                      className="w-full h-full object-cover"
                    />
                  </Link>
                  <div className="flex-1 flex flex-col justify-between gap-2">
                    <div>
                      <p className="font-mono text-[11px] uppercase text-[#555555]">
                        {item.brand} · Size {item.labelSize}
                      </p>
                      <Link
                        href={`/product/${item.slug}`}
                        className="font-black text-lg hover:underline"
                      >
                        {item.name}
                      </Link>
                      {item.isOneOfOne ? (
                        <p className="font-mono text-[11px] font-bold text-[#166534]">
                          1-of-1 piece (not reserved until checkout)
                        </p>
                      ) : null}
                    </div>
                    <div className="flex flex-wrap items-center justify-between gap-3">
                      <span className="font-mono text-xl font-bold">
                        {formatINR(item.sellingPricePaise * item.quantity)}
                      </span>
                      <div className="flex items-center gap-2">
                        <button
                          type="button"
                          onClick={() => saveForLater(item.productId)}
                          className="px-3 py-1.5 border-2 border-[#111111] rounded-[4px] font-mono text-[11px] font-bold uppercase hover:bg-[#A6DDFF] cursor-pointer"
                        >
                          Save Later
                        </button>
                        <button
                          type="button"
                          onClick={() => {
                            toggleWishlist(item);
                            removeItem(item.productId);
                            toast.success("Moved to wishlist");
                          }}
                          className="p-2 border-2 border-[#111111] rounded-[4px] hover:bg-[#FF90C2] cursor-pointer"
                          aria-label="Move to wishlist"
                        >
                          <Heart className="w-4 h-4" />
                        </button>
                        <button
                          type="button"
                          onClick={() => removeItem(item.productId)}
                          className="p-2 border-2 border-[#111111] rounded-[4px] hover:bg-[#FF7849] cursor-pointer"
                          aria-label="Remove item"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>
                    </div>
                  </div>
                </div>
              ))}
            </div>

            <aside className="lg:col-span-4">
              <div className="sticky top-28 p-6 bg-[#FFFFFF] border-[3px] border-[#111111] shadow-[6px_6px_0px_#111111] rounded-[6px] space-y-5">
                <h2 className="text-xl font-black uppercase border-b-2 border-[#111111] pb-2">
                  Order Summary
                </h2>

                <form onSubmit={applyCoupon} className="flex gap-2">
                  <input
                    value={couponInput}
                    onChange={(e) => setCouponInput(e.target.value.toUpperCase())}
                    placeholder="COUPON (e.g. FIRST10)"
                    className="flex-1 min-h-[42px] px-3 border-2 border-[#111111] rounded-[4px] font-mono text-xs uppercase"
                  />
                  <Button type="submit" size="sm" variant="white">
                    Apply
                  </Button>
                </form>

                <div className="space-y-2 font-mono text-sm border-y-2 border-dashed border-[#111111] py-4">
                  <div className="flex justify-between">
                    <span>Subtotal</span>
                    <span className="font-bold">{formatINR(subtotal)}</span>
                  </div>
                  {discountPaise > 0 ? (
                    <div className="flex justify-between text-[#166534]">
                      <span>Discount ({couponCode})</span>
                      <span className="font-bold">-{formatINR(discountPaise)}</span>
                    </div>
                  ) : null}
                  <div className="flex justify-between">
                    <span>Estimated Shipping</span>
                    <span className="font-bold">
                      {shipping === 0 ? "FREE" : formatINR(shipping)}
                    </span>
                  </div>
                </div>

                <div className="flex justify-between text-xl font-black">
                  <span>TOTAL</span>
                  <span className="font-mono">{formatINR(total)}</span>
                </div>

                <Link
                  href="/checkout"
                  className="flex items-center justify-center gap-2 w-full min-h-[52px] bg-[#D4FF3F] text-[#111111] font-bold uppercase text-sm border-[3px] border-[#111111] shadow-[4px_4px_0px_#111111] rounded-[4px] brutal-press"
                >
                  Proceed to Checkout <ArrowRight className="w-4 h-4" />
                </Link>
                <p className="font-mono text-[10px] text-[#555555] text-center">
                  Inventory &amp; prices are revalidated server-side at checkout.
                </p>
              </div>
            </aside>
          </div>
        )}

        {mounted && savedForLater.length > 0 ? (
          <section className="pt-8 border-t-[3px] border-[#111111]">
            <h2 className="text-2xl font-black uppercase mb-4">Saved for Later</h2>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
              {savedForLater.map((item) => (
                <div
                  key={item.productId}
                  className="flex items-center gap-3 p-3 bg-[#FFFDF5] border-2 border-[#111111] rounded-[4px]"
                >
                  <img
                    src={item.imageUrl || "/placeholder-garment.svg"}
                    alt={item.name}
                    className="w-16 h-20 object-cover border-2 border-[#111111]"
                  />
                  <div className="flex-1 min-w-0">
                    <p className="font-bold text-sm truncate">{item.name}</p>
                    <p className="font-mono text-xs">{formatINR(item.sellingPricePaise)}</p>
                    <button
                      type="button"
                      onClick={() => moveToCart(item.productId)}
                      className="mt-1.5 font-mono text-[11px] font-bold underline cursor-pointer"
                    >
                      Move back to bag
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </section>
        ) : null}
      </div>
    </StorefrontShell>
  );
}

