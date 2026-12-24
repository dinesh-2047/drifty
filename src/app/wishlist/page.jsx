"use client";

import { useState, useEffect } from "react";
import Link from "next/link";
import { Heart, ShoppingBag, Trash2, Share2 } from "lucide-react";
import StorefrontShell from "@/components/storefront/StorefrontShell";
import { EmptyState } from "@/components/ui/Misc";
import { ConditionBadge } from "@/components/ui/Badge";
import { useWishlistStore } from "@/store/wishlist-store";
import { useCartStore } from "@/store/cart-store";
import { formatINR } from "@/utils/currency";
import { toast } from "sonner";

export default function WishlistPage() {
  const [mounted, setMounted] = useState(false);
  const { items, removeItem } = useWishlistStore();
  const addItem = useCartStore((s) => s.addItem);

  useEffect(() => {
    setMounted(true);
  }, []);

  return (
    <StorefrontShell>
      <div className="max-w-[1440px] mx-auto px-4 md:px-6 py-10">
        <div className="flex flex-wrap items-center justify-between gap-4 mb-8 p-6 bg-[#FF90C2] border-[3px] border-[#111111] shadow-[6px_6px_0px_#111111] rounded-[6px]">
          <div>
            <h1 className="text-3xl md:text-5xl font-black uppercase tracking-tight">
              Wishlist
            </h1>
            <p className="text-sm font-medium mt-1">
              Keep your favorites close — remember, most pieces are 1-of-1.
            </p>
          </div>
          <button
            type="button"
            onClick={() => {
              navigator.clipboard?.writeText(window.location.href);
              toast.success("Wishlist link copied!");
            }}
            className="px-4 py-2 bg-[#FFFFFF] border-2 border-[#111111] shadow-[3px_3px_0px_#111111] rounded-[4px] font-mono text-xs font-bold uppercase flex items-center gap-1.5 cursor-pointer"
          >
            <Share2 className="w-3.5 h-3.5" /> Share
          </button>
        </div>

        {!mounted ? (
          <div className="h-48 bg-[#F3F0E2] animate-pulse" />
        ) : items.length === 0 ? (
          <EmptyState
            icon={Heart}
            title="No saved finds yet"
            description="Tap the heart on any thrift piece to keep track of it here."
            actionHref="/shop"
            actionLabel="Browse Thrift"
          />
        ) : (
          <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-5">
            {items.map((item) => (
              <div
                key={item.productId}
                className="bg-[#FFFFFF] border-[3px] border-[#111111] shadow-[4px_4px_0px_#111111] rounded-[6px] overflow-hidden flex flex-col"
              >
                <Link
                  href={`/product/${item.slug}`}
                  className="aspect-[4/5] border-b-[3px] border-[#111111] overflow-hidden bg-[#F3F0E2]"
                >
                  <img
                    src={item.imageUrl || "/placeholder-garment.svg"}
                    alt={item.name}
                    className="w-full h-full object-cover"
                  />
                </Link>
                <div className="p-3.5 flex-1 flex flex-col gap-2">
                  <ConditionBadge condition={item.condition} />
                  <Link href={`/product/${item.slug}`} className="font-bold text-sm line-clamp-2 hover:underline">
                    {item.name}
                  </Link>
                  <p className="font-mono text-base font-bold mt-auto">
                    {formatINR(item.sellingPricePaise)}
                  </p>
                  <div className="flex gap-2 pt-1">
                    <button
                      type="button"
                      onClick={() => {
                        addItem({
                          ...item,
                          quantity: 1,
                          maxQuantity: 1,
                          isOneOfOne: true,
                        });
                        removeItem(item.productId);
                        toast.success("Moved to bag");
                      }}
                      className="flex-1 min-h-[40px] bg-[#D4FF3F] border-2 border-[#111111] rounded-[4px] font-mono text-xs font-bold uppercase flex items-center justify-center gap-1 cursor-pointer"
                    >
                      <ShoppingBag className="w-3.5 h-3.5" /> Move to Bag
                    </button>
                    <button
                      type="button"
                      aria-label="Remove"
                      onClick={() => removeItem(item.productId)}
                      className="w-10 min-h-[40px] bg-[#FFFFFF] hover:bg-[#FF7849] border-2 border-[#111111] rounded-[4px] flex items-center justify-center cursor-pointer"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </StorefrontShell>
  );
}

