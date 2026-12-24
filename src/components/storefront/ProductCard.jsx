"use client";

import Link from "next/link";
import { useState, useEffect } from "react";
import { Heart, ShoppingBag, Eye } from "lucide-react";
import { ConditionBadge, Badge } from "@/components/ui/Badge";
import { useCartStore } from "@/store/cart-store";
import { useWishlistStore } from "@/store/wishlist-store";
import { formatINR } from "@/utils/currency";
import { toast } from "sonner";
import { cn } from "@/utils/helpers";

export default function ProductCard({ product, onQuickView, className }) {
  const [mounted, setMounted] = useState(false);
  const addItem = useCartStore((s) => s.addItem);
  const toggleWishlist = useWishlistStore((s) => s.toggleWishlist);
  const wishlisted = useWishlistStore((s) =>
    s.items.some((i) => i.productId === product._id)
  );

  useEffect(() => {
    setMounted(true);
  }, []);

  if (!product) return null;

  const primaryImage =
    product.images?.find((img) => img.isPrimary)?.url ||
    product.images?.[0]?.url ||
    "/placeholder-garment.svg";
  const secondaryImage = product.images?.[1]?.url || null;
  const available = Math.max(
    0,
    (product.quantity ?? 1) - (product.reservedQuantity ?? 0)
  );
  const isSoldOut = product.inventoryStatus === "sold_out" || available <= 0;
  const isReserved = product.inventoryStatus === "reserved" && available <= 0;

  const handleQuickAdd = (e) => {
    e.preventDefault();
    e.stopPropagation();
    if (isSoldOut || isReserved) return;
    addItem({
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
    });
    toast.success(`Added "${product.name}" to bag`);
  };

  const handleWishlist = (e) => {
    e.preventDefault();
    e.stopPropagation();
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
  };

  return (
    <article
      className={cn(
        "group relative flex flex-col bg-[#FFFFFF] border-[3px] border-[#111111] rounded-[6px] shadow-[4px_4px_0px_#111111] brutal-card-hover overflow-hidden",
        className
      )}
    >
      {/* Image */}
      <Link
        href={`/product/${product.slug}`}
        className="relative block aspect-[4/5] w-full overflow-hidden border-b-[3px] border-[#111111] bg-[#F3F0E2]"
      >
        <img
          src={primaryImage}
          alt={product.name}
          loading="lazy"
          className={cn(
            "w-full h-full object-cover transition-transform duration-300 group-hover:scale-105",
            isSoldOut && "grayscale opacity-75"
          )}
        />
        {secondaryImage && !isSoldOut ? (
          <img
            src={secondaryImage}
            alt=""
            aria-hidden="true"
            loading="lazy"
            className="absolute inset-0 w-full h-full object-cover opacity-0 transition-opacity duration-300 group-hover:opacity-100"
          />
        ) : null}

        {/* Top Left Badges */}
        <div className="absolute top-2.5 left-2.5 flex flex-col items-start gap-1.5">
          {isSoldOut ? (
            <Badge tone="black">SOLD OUT</Badge>
          ) : isReserved ? (
            <Badge tone="orange">HOLD</Badge>
          ) : (
            <ConditionBadge condition={product.condition} />
          )}
          {!isSoldOut && product.discountPercent >= 10 ? (
            <Badge tone="orange">-{product.discountPercent}%</Badge>
          ) : null}
        </div>

        {/* Top Right Wishlist */}
        <button
          type="button"
          onClick={handleWishlist}
          aria-label={mounted && wishlisted ? "Remove from wishlist" : "Add to wishlist"}
          className={cn(
            "absolute top-2.5 right-2.5 w-10 h-10 flex items-center justify-center border-2 border-[#111111] rounded-[4px] shadow-[2px_2px_0px_#111111] transition-colors cursor-pointer",
            mounted && wishlisted ? "bg-[#FF90C2]" : "bg-[#FFFFFF] hover:bg-[#FF90C2]"
          )}
        >
          <Heart
            className={cn("w-4 h-4", mounted && wishlisted && "fill-[#111111]")}
          />
        </button>

        {/* Bottom Sticker */}
        {!isSoldOut && product.isOneOfOne !== false ? (
          <span className="absolute bottom-2.5 left-2.5 px-2 py-0.5 bg-[#111111] text-[#D4FF3F] font-mono text-[10px] font-bold uppercase tracking-wider border border-[#D4FF3F]">
            1 OF 1
          </span>
        ) : null}

        {/* Quick View */}
        {onQuickView ? (
          <button
            type="button"
            onClick={(e) => {
              e.preventDefault();
              e.stopPropagation();
              onQuickView(product);
            }}
            aria-label="Quick view"
            className="absolute bottom-2.5 right-2.5 w-9 h-9 hidden sm:flex items-center justify-center bg-[#FFFFFF] border-2 border-[#111111] rounded-[4px] shadow-[2px_2px_0px_#111111] opacity-0 group-hover:opacity-100 focus:opacity-100 transition-opacity cursor-pointer"
          >
            <Eye className="w-4 h-4" />
          </button>
        ) : null}
      </Link>

      {/* Details */}
      <div className="flex-1 flex flex-col p-3.5 gap-2">
        <div className="flex items-center justify-between gap-2 font-mono text-[11px] uppercase text-[#555555]">
          <span className="truncate font-bold">
            {product.originalBrand || "Vintage"}
          </span>
          <span className="px-1.5 py-0.5 bg-[#FFFDF5] border border-[#111111] text-[#111111] font-bold shrink-0">
            {product.labelSize}
          </span>
        </div>

        <Link
          href={`/product/${product.slug}`}
          className="font-bold text-sm md:text-[15px] leading-snug line-clamp-2 hover:underline"
        >
          {product.name}
        </Link>

        <div className="mt-auto pt-2 flex items-center justify-between gap-2">
          <div className="flex items-baseline gap-2 min-w-0">
            <span className="font-mono text-base font-bold text-[#111111]">
              {formatINR(product.sellingPricePaise)}
            </span>
            {product.originalRetailPricePaise > product.sellingPricePaise ? (
              <span className="font-mono text-xs text-[#666666] line-through truncate">
                {formatINR(product.originalRetailPricePaise)}
              </span>
            ) : null}
          </div>

          <button
            type="button"
            onClick={handleQuickAdd}
            disabled={isSoldOut || isReserved}
            aria-label={isSoldOut ? "Sold out" : `Quick add ${product.name}`}
            className={cn(
              "shrink-0 w-10 h-10 flex items-center justify-center border-2 border-[#111111] rounded-[4px] shadow-[2px_2px_0px_#111111] brutal-press",
              isSoldOut || isReserved
                ? "bg-[#E5E0CC] text-[#777777] cursor-not-allowed shadow-none"
                : "bg-[#D4FF3F] hover:bg-[#c5f02f] cursor-pointer"
            )}
          >
            <ShoppingBag className="w-4 h-4" />
          </button>
        </div>
      </div>
    </article>
  );
}

