"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { X, Trash2, Heart, ShoppingBag, Plus, Minus, ArrowRight } from "lucide-react";
import { useCartStore } from "@/store/cart-store";
import { useWishlistStore } from "@/store/wishlist-store";
import { formatINR } from "@/utils/currency";
import { BRAND } from "@/constants";
import { toast } from "sonner";

export default function CartDrawer() {
  const [mounted, setMounted] = useState(false);
  const { items, isOpen, closeCart, removeItem, updateQuantity, subtotalPaise } =
    useCartStore();
  const toggleWishlist = useWishlistStore((s) => s.toggleWishlist);

  useEffect(() => {
    setMounted(true);
  }, []);

  useEffect(() => {
    if (!isOpen) return;
    const onKey = (e) => {
      if (e.key === "Escape") closeCart();
    };
    window.addEventListener("keydown", onKey);
    document.body.style.overflow = "hidden";
    return () => {
      window.removeEventListener("keydown", onKey);
      document.body.style.overflow = "";
    };
  }, [isOpen, closeCart]);

  if (!mounted || !isOpen) return null;

  const subtotal = subtotalPaise();
  const threshold = BRAND.defaultFreeShippingThresholdPaise;
  const remaining = Math.max(0, threshold - subtotal);
  const progress = Math.min(100, Math.round((subtotal / threshold) * 100));

  return (
    <div
      className="fixed inset-0 z-50 flex justify-end"
      role="dialog"
      aria-modal="true"
      aria-label="Shopping bag"
    >
      <div className="fixed inset-0 bg-[#111111]/60" onClick={closeCart} />

      <div className="relative z-10 w-full max-w-md h-full bg-[#FFFDF5] border-l-[3px] border-[#111111] flex flex-col">
        {/* Header */}
        <div className="flex items-center justify-between px-5 h-16 bg-[#D4FF3F] border-b-[3px] border-[#111111]">
          <div className="flex items-center gap-2">
            <ShoppingBag className="w-5 h-5" />
            <h2 className="font-black uppercase text-lg tracking-tight">
              Your Bag ({items.reduce((a, b) => a + b.quantity, 0)})
            </h2>
          </div>
          <button
            type="button"
            onClick={closeCart}
            aria-label="Close shopping bag"
            className="flex items-center justify-center w-9 h-9 bg-[#FFFFFF] border-2 border-[#111111] rounded-[4px] shadow-[2px_2px_0px_#111111] cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Free Shipping Bar */}
        <div className="px-5 py-3 bg-[#FFFFFF] border-b-2 border-[#111111]">
          <p className="font-mono text-xs font-bold mb-1.5">
            {remaining === 0
              ? "UNLOCKED: Free shipping across India!"
              : `Add ${formatINR(remaining)} more for FREE shipping`}
          </p>
          <div className="w-full h-3 bg-[#F3F0E2] border-2 border-[#111111] overflow-hidden">
            <div
              className="h-full bg-[#D4FF3F] transition-all duration-300"
              style={{ width: `${progress}%` }}
            />
          </div>
        </div>

        {/* Items */}
        <div className="flex-1 overflow-y-auto p-4 space-y-3">
          {items.length === 0 ? (
            <div className="h-full flex flex-col items-center justify-center text-center p-6">
              <div className="w-16 h-16 mb-4 flex items-center justify-center bg-[#B9A5FF] border-[3px] border-[#111111] shadow-[4px_4px_0px_#111111] rounded-[4px] -rotate-3">
                <ShoppingBag className="w-8 h-8" />
              </div>
              <p className="font-black uppercase text-lg mb-1">Bag is empty</p>
              <p className="text-sm text-[#444444] mb-5">
                Good stuff goes fast. Hunt the racks before your size vanishes.
              </p>
              <Link
                href="/shop"
                onClick={closeCart}
                className="px-6 py-2.5 bg-[#111111] text-[#D4FF3F] font-bold uppercase text-sm border-2 border-[#111111] shadow-[4px_4px_0px_#111111] rounded-[4px]"
              >
                Explore Thrift Finds
              </Link>
            </div>
          ) : (
            items.map((item) => (
              <div
                key={item.productId}
                className="flex gap-3 p-3 bg-[#FFFFFF] border-2 border-[#111111] shadow-[3px_3px_0px_#111111] rounded-[4px]"
              >
                <Link
                  href={`/product/${item.slug}`}
                  onClick={closeCart}
                  className="shrink-0 w-20 aspect-[4/5] border-2 border-[#111111] overflow-hidden bg-[#F3F0E2]"
                >
                  <img
                    src={item.imageUrl || "/placeholder-garment.svg"}
                    alt={item.name}
                    className="w-full h-full object-cover"
                  />
                </Link>
                <div className="flex-1 min-w-0 flex flex-col justify-between">
                  <div>
                    <Link
                      href={`/product/${item.slug}`}
                      onClick={closeCart}
                      className="font-bold text-sm leading-tight line-clamp-2 hover:underline"
                    >
                      {item.name}
                    </Link>
                    <p className="font-mono text-[11px] text-[#555555] mt-0.5 uppercase">
                      Size {item.labelSize}
                      {item.isOneOfOne ? " · 1 of 1" : ""}
                    </p>
                  </div>

                  <div className="flex items-center justify-between mt-2">
                    <span className="font-mono text-sm font-bold">
                      {formatINR(item.sellingPricePaise * item.quantity)}
                    </span>

                    <div className="flex items-center gap-1.5">
                      {!item.isOneOfOne && item.maxQuantity > 1 ? (
                        <div className="flex items-center border-2 border-[#111111] rounded-[3px]">
                          <button
                            type="button"
                            aria-label="Decrease quantity"
                            onClick={() =>
                              updateQuantity(item.productId, item.quantity - 1)
                            }
                            className="p-1 hover:bg-[#F3F0E2] cursor-pointer"
                          >
                            <Minus className="w-3 h-3" />
                          </button>
                          <span className="px-2 font-mono text-xs font-bold">
                            {item.quantity}
                          </span>
                          <button
                            type="button"
                            aria-label="Increase quantity"
                            onClick={() =>
                              updateQuantity(item.productId, item.quantity + 1)
                            }
                            className="p-1 hover:bg-[#F3F0E2] cursor-pointer"
                          >
                            <Plus className="w-3 h-3" />
                          </button>
                        </div>
                      ) : null}

                      <button
                        type="button"
                        aria-label="Move to wishlist"
                        onClick={() => {
                          toggleWishlist(item);
                          removeItem(item.productId);
                          toast.success("Moved to wishlist");
                        }}
                        className="p-1.5 border-2 border-[#111111] rounded-[3px] hover:bg-[#FF90C2] cursor-pointer"
                      >
                        <Heart className="w-3.5 h-3.5" />
                      </button>

                      <button
                        type="button"
                        aria-label="Remove item"
                        onClick={() => removeItem(item.productId)}
                        className="p-1.5 border-2 border-[#111111] rounded-[3px] hover:bg-[#FF7849] cursor-pointer"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </div>
                </div>
              </div>
            ))
          )}
        </div>

        {/* Footer */}
        {items.length > 0 ? (
          <div className="p-4 border-t-[3px] border-[#111111] bg-[#FFFFFF] space-y-3">
            <p className="font-mono text-[11px] text-[#555555]">
              Items in bag are not reserved until you start checkout.
            </p>
            <div className="flex items-center justify-between text-base font-black">
              <span className="uppercase">Subtotal</span>
              <span className="font-mono">{formatINR(subtotal)}</span>
            </div>
            <div className="grid grid-cols-2 gap-2">
              <Link
                href="/cart"
                onClick={closeCart}
                className="flex items-center justify-center min-h-[46px] bg-[#FFFFFF] text-[#111111] font-bold uppercase text-xs border-2 border-[#111111] shadow-[3px_3px_0px_#111111] rounded-[4px] brutal-press"
              >
                View Bag
              </Link>
              <Link
                href="/checkout"
                onClick={closeCart}
                className="flex items-center justify-center gap-1.5 min-h-[46px] bg-[#111111] text-[#D4FF3F] font-bold uppercase text-xs border-2 border-[#111111] shadow-[3px_3px_0px_#111111] rounded-[4px] brutal-press"
              >
                Checkout <ArrowRight className="w-4 h-4" />
              </Link>
            </div>
          </div>
        ) : null}
      </div>
    </div>
  );
}

