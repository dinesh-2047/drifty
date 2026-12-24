"use client";

import { useState } from "react";
import { useRouter, useSearchParams, usePathname } from "next/navigation";
import Link from "next/link";
import {
  SlidersHorizontal,
  X,
  Grid2x2,
  List,
  ShoppingBag,
  Heart,
} from "lucide-react";
import ProductCard from "@/components/storefront/ProductCard";
import { EmptyState } from "@/components/ui/Misc";
import { Modal } from "@/components/ui/Modal";
import { ConditionBadge } from "@/components/ui/Badge";
import {
  AESTHETICS,
  CONDITION_GRADES,
  SIZES,
  COLORS,
  FIT_TYPES,
} from "@/constants";
import { formatINR } from "@/utils/currency";
import { useCartStore } from "@/store/cart-store";
import { useWishlistStore } from "@/store/wishlist-store";
import { toast } from "sonner";
import { cn } from "@/utils/helpers";

export default function ProductCatalog({
  initialData,
  categories = [],
  collections = [],
  title = "Shop All Thrift",
  subtitle = "One-of-one curated vintage, streetwear, and everyday thrift finds.",
  lockedParams = {},
  accent = "#D4FF3F",
}) {
  const router = useRouter();
  const pathname = usePathname();
  const searchParams = useSearchParams();
  const [view, setView] = useState("grid");
  const [mobileFiltersOpen, setMobileFiltersOpen] = useState(false);
  const [quickProduct, setQuickProduct] = useState(null);

  const addItem = useCartStore((s) => s.addItem);
  const toggleWishlist = useWishlistStore((s) => s.toggleWishlist);

  const { products = [], total = 0, page = 1, totalPages = 1 } = initialData || {};

  const updateParam = (key, value) => {
    const params = new URLSearchParams(searchParams.toString());
    if (!value) params.delete(key);
    else params.set(key, value);
    params.delete("page");
    router.push(`${pathname}?${params.toString()}`, { scroll: false });
  };

  const toggleMultiParam = (key, value) => {
    const params = new URLSearchParams(searchParams.toString());
    const current = (params.get(key) || "").split(",").filter(Boolean);
    const exists = current.includes(value);
    const next = exists ? current.filter((v) => v !== value) : [...current, value];
    if (next.length) params.set(key, next.join(","));
    else params.delete(key);
    params.delete("page");
    router.push(`${pathname}?${params.toString()}`, { scroll: false });
  };

  const clearFilters = () => {
    router.push(pathname, { scroll: false });
  };

  const activeEntries = [];
  searchParams.forEach((val, key) => {
    if (["page", "sort", "limit"].includes(key)) return;
    if (val) activeEntries.push([key, val]);
  });

  const filterPanel = (
    <div className="space-y-6">
      {/* Gender */}
      {!lockedParams.gender ? (
        <FilterGroup title="Department">
          <div className="flex flex-wrap gap-2">
            {["men", "women", "unisex"].map((g) => {
              const active = searchParams.get("gender") === g;
              return (
                <Chip
                  key={g}
                  active={active}
                  onClick={() => updateParam("gender", active ? "" : g)}
                >
                  {g}
                </Chip>
              );
            })}
          </div>
        </FilterGroup>
      ) : null}

      {/* Categories */}
      {categories.length > 0 && !lockedParams.category ? (
        <FilterGroup title="Category">
          <div className="flex flex-wrap gap-1.5 max-h-48 overflow-y-auto pr-1">
            {categories.map((cat) => {
              const active = searchParams.get("category") === cat.slug;
              return (
                <Chip
                  key={cat._id}
                  active={active}
                  onClick={() => updateParam("category", active ? "" : cat.slug)}
                >
                  {cat.name}
                </Chip>
              );
            })}
          </div>
        </FilterGroup>
      ) : null}

      {/* Price */}
      <FilterGroup title="Price Range (₹)">
        <div className="grid grid-cols-2 gap-2">
          <input
            type="number"
            min="0"
            placeholder="Min ₹"
            defaultValue={searchParams.get("minPrice") || ""}
            onBlur={(e) => updateParam("minPrice", e.target.value)}
            className="px-2.5 py-2 bg-[#FFFFFF] border-2 border-[#111111] rounded-[4px] font-mono text-xs"
          />
          <input
            type="number"
            min="0"
            placeholder="Max ₹"
            defaultValue={searchParams.get("maxPrice") || ""}
            onBlur={(e) => updateParam("maxPrice", e.target.value)}
            className="px-2.5 py-2 bg-[#FFFFFF] border-2 border-[#111111] rounded-[4px] font-mono text-xs"
          />
        </div>
        <div className="flex flex-wrap gap-1.5 pt-2">
          {[499, 999, 1999].map((cap) => (
            <Chip
              key={cap}
              active={searchParams.get("maxPrice") === String(cap)}
              onClick={() => updateParam("maxPrice", String(cap))}
            >
              Under ₹{cap}
            </Chip>
          ))}
        </div>
      </FilterGroup>

      {/* Size */}
      <FilterGroup title="Size">
        <div className="flex flex-wrap gap-1.5">
          {SIZES.slice(0, 12).map((s) => {
            const active = (searchParams.get("size") || "").split(",").includes(s);
            return (
              <Chip key={s} active={active} onClick={() => toggleMultiParam("size", s)}>
                {s}
              </Chip>
            );
          })}
        </div>
      </FilterGroup>

      {/* Condition */}
      <FilterGroup title="Condition">
        <div className="flex flex-wrap gap-1.5">
          {CONDITION_GRADES.map((g) => {
            const active = (searchParams.get("condition") || "")
              .split(",")
              .includes(g.value);
            return (
              <Chip
                key={g.value}
                active={active}
                onClick={() => toggleMultiParam("condition", g.value)}
              >
                {g.label}
              </Chip>
            );
          })}
        </div>
      </FilterGroup>

      {/* Aesthetic */}
      <FilterGroup title="Aesthetic">
        <div className="flex flex-wrap gap-1.5">
          {AESTHETICS.map((a) => {
            const active = (searchParams.get("aesthetic") || "")
              .split(",")
              .includes(a);
            return (
              <Chip
                key={a}
                active={active}
                onClick={() => toggleMultiParam("aesthetic", a)}
              >
                {a}
              </Chip>
            );
          })}
        </div>
      </FilterGroup>

      {/* Fit */}
      <FilterGroup title="Fit">
        <div className="flex flex-wrap gap-1.5">
          {FIT_TYPES.map((f) => {
            const active = (searchParams.get("fit") || "").split(",").includes(f);
            return (
              <Chip key={f} active={active} onClick={() => toggleMultiParam("fit", f)}>
                {f}
              </Chip>
            );
          })}
        </div>
      </FilterGroup>

      {/* Color */}
      <FilterGroup title="Color">
        <div className="flex flex-wrap gap-1.5">
          {COLORS.slice(0, 12).map((c) => {
            const active = (searchParams.get("color") || "").split(",").includes(c);
            return (
              <Chip key={c} active={active} onClick={() => toggleMultiParam("color", c)}>
                {c}
              </Chip>
            );
          })}
        </div>
      </FilterGroup>

      {/* Collections */}
      {collections.length > 0 && !lockedParams.collection ? (
        <FilterGroup title="Collection">
          <div className="flex flex-wrap gap-1.5">
            {collections.map((col) => {
              const active = searchParams.get("collection") === col.slug;
              return (
                <Chip
                  key={col._id}
                  active={active}
                  onClick={() => updateParam("collection", active ? "" : col.slug)}
                >
                  {col.name}
                </Chip>
              );
            })}
          </div>
        </FilterGroup>
      ) : null}

      {activeEntries.length > 0 ? (
        <button
          type="button"
          onClick={clearFilters}
          className="w-full py-2.5 bg-[#111111] text-[#D4FF3F] font-mono text-xs font-bold uppercase border-2 border-[#111111] rounded-[4px] cursor-pointer"
        >
          Clear All Filters
        </button>
      ) : null}
    </div>
  );

  return (
    <div className="max-w-[1440px] mx-auto px-4 md:px-6 py-8 md:py-10">
      {/* Banner Header */}
      <div
        className="mb-8 p-6 md:p-8 border-[3px] border-[#111111] shadow-[6px_6px_0px_#111111] rounded-[6px] flex flex-col md:flex-row md:items-end justify-between gap-4"
        style={{ backgroundColor: accent }}
      >
        <div>
          <span className="inline-block mb-2 px-2.5 py-0.5 bg-[#111111] text-[#D4FF3F] font-mono text-xs font-bold uppercase">
            {total} {total === 1 ? "Piece" : "Pieces"} Found
          </span>
          <h1 className="text-3xl md:text-5xl font-black uppercase tracking-tight leading-none">
            {title}
          </h1>
          {subtitle ? (
            <p className="mt-2 text-sm md:text-base font-medium text-[#111111]/85 max-w-2xl">
              {subtitle}
            </p>
          ) : null}
        </div>
      </div>

      {/* Toolbar */}
      <div className="flex flex-wrap items-center justify-between gap-3 mb-6 pb-4 border-b-2 border-[#111111]">
        <div className="flex items-center gap-2 flex-wrap">
          <button
            type="button"
            onClick={() => setMobileFiltersOpen(true)}
            className="lg:hidden inline-flex items-center gap-2 px-4 min-h-[42px] bg-[#FFFFFF] border-2 border-[#111111] shadow-[2px_2px_0px_#111111] rounded-[4px] font-mono text-xs font-bold uppercase cursor-pointer"
          >
            <SlidersHorizontal className="w-4 h-4" /> Filters
          </button>

          {activeEntries.map(([key, val]) => (
            <button
              key={key}
              type="button"
              onClick={() => updateParam(key, "")}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 bg-[#D4FF3F] border-2 border-[#111111] rounded-[4px] font-mono text-[11px] font-bold uppercase cursor-pointer"
            >
              <span>
                {key}: {val}
              </span>
              <X className="w-3 h-3" />
            </button>
          ))}

          {activeEntries.length > 0 ? (
            <button
              type="button"
              onClick={clearFilters}
              className="font-mono text-xs font-bold underline px-2 cursor-pointer"
            >
              Clear all
            </button>
          ) : null}
        </div>

        <div className="flex items-center gap-2 ml-auto">
          <label htmlFor="sort-select" className="sr-only">
            Sort products
          </label>
          <select
            id="sort-select"
            value={searchParams.get("sort") || "newest"}
            onChange={(e) => updateParam("sort", e.target.value)}
            className="min-h-[42px] px-3 bg-[#FFFFFF] border-2 border-[#111111] rounded-[4px] font-mono text-xs font-bold uppercase cursor-pointer"
          >
            <option value="newest">Newest Arrivals</option>
            <option value="price_asc">Price: Low to High</option>
            <option value="price_desc">Price: High to Low</option>
            <option value="popular">Most Popular</option>
            <option value="discount">Highest Discount</option>
            <option value="wishlisted">Most Wishlisted</option>
          </select>

          <div className="hidden sm:flex border-2 border-[#111111] rounded-[4px] overflow-hidden">
            <button
              type="button"
              onClick={() => setView("grid")}
              aria-label="Grid view"
              className={cn(
                "p-2.5 cursor-pointer",
                view === "grid" ? "bg-[#111111] text-[#D4FF3F]" : "bg-[#FFFFFF]"
              )}
            >
              <Grid2x2 className="w-4 h-4" />
            </button>
            <button
              type="button"
              onClick={() => setView("list")}
              aria-label="List view"
              className={cn(
                "p-2.5 border-l-2 border-[#111111] cursor-pointer",
                view === "list" ? "bg-[#111111] text-[#D4FF3F]" : "bg-[#FFFFFF]"
              )}
            >
              <List className="w-4 h-4" />
            </button>
          </div>
        </div>
      </div>

      {/* Main Layout */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
        {/* Desktop Sidebar */}
        <aside className="hidden lg:block lg:col-span-3">
          <div className="sticky top-28 p-5 bg-[#FFFFFF] border-[3px] border-[#111111] shadow-[4px_4px_0px_#111111] rounded-[6px] max-h-[82vh] overflow-y-auto">
            <div className="flex items-center justify-between pb-3 mb-4 border-b-2 border-[#111111]">
              <h2 className="font-black uppercase text-sm flex items-center gap-2">
                <SlidersHorizontal className="w-4 h-4" /> Filter Racks
              </h2>
            </div>
            {filterPanel}
          </div>
        </aside>

        {/* Results */}
        <div className="lg:col-span-9">
          {products.length === 0 ? (
            <EmptyState
              title="No matching thrift pieces"
              description="Try removing a filter or check out our latest drops before they sell out."
              actionLabel="Reset Filters"
              onAction={clearFilters}
            />
          ) : view === "grid" ? (
            <div className="grid grid-cols-2 md:grid-cols-3 gap-4 md:gap-5">
              {products.map((p) => (
                <ProductCard
                  key={p._id}
                  product={p}
                  onQuickView={setQuickProduct}
                />
              ))}
            </div>
          ) : (
            <div className="space-y-4">
              {products.map((p) => (
                <div
                  key={p._id}
                  className="flex flex-col sm:flex-row gap-4 p-4 bg-[#FFFFFF] border-[3px] border-[#111111] shadow-[4px_4px_0px_#111111] rounded-[6px]"
                >
                  <Link
                    href={`/product/${p.slug}`}
                    className="shrink-0 w-full sm:w-36 aspect-[4/5] border-2 border-[#111111] overflow-hidden bg-[#F3F0E2]"
                  >
                    <img
                      src={p.images?.[0]?.url || "/placeholder-garment.svg"}
                      alt={p.name}
                      className="w-full h-full object-cover"
                    />
                  </Link>
                  <div className="flex-1 flex flex-col justify-between gap-2">
                    <div>
                      <div className="flex flex-wrap items-center gap-2 mb-1.5">
                        <ConditionBadge condition={p.condition} />
                        <span className="font-mono text-xs font-bold uppercase text-[#555555]">
                          {p.originalBrand} · Size {p.labelSize}
                        </span>
                      </div>
                      <Link
                        href={`/product/${p.slug}`}
                        className="text-xl font-black hover:underline"
                      >
                        {p.name}
                      </Link>
                      <p className="text-sm text-[#444444] mt-1 line-clamp-2">
                        {p.description}
                      </p>
                    </div>
                    <div className="flex items-center justify-between pt-2">
                      <span className="font-mono text-xl font-bold">
                        {formatINR(p.sellingPricePaise)}
                      </span>
                      <Link
                        href={`/product/${p.slug}`}
                        className="px-4 py-2 bg-[#111111] text-[#D4FF3F] font-mono text-xs font-bold uppercase rounded-[4px]"
                      >
                        Inspect Piece
                      </Link>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}

          {/* Pagination */}
          {totalPages > 1 ? (
            <div className="flex items-center justify-center gap-2 mt-10">
              {Array.from({ length: totalPages }).map((_, idx) => {
                const pNum = idx + 1;
                const active = pNum === page;
                return (
                  <button
                    key={pNum}
                    type="button"
                    onClick={() => {
                      const params = new URLSearchParams(searchParams.toString());
                      params.set("page", String(pNum));
                      router.push(`${pathname}?${params.toString()}`);
                    }}
                    className={cn(
                      "w-11 h-11 font-mono text-sm font-bold border-2 border-[#111111] rounded-[4px] cursor-pointer",
                      active
                        ? "bg-[#111111] text-[#D4FF3F] shadow-none"
                        : "bg-[#FFFFFF] shadow-[3px_3px_0px_#111111] hover:bg-[#D4FF3F]"
                    )}
                  >
                    {pNum}
                  </button>
                );
              })}
            </div>
          ) : null}
        </div>
      </div>

      {/* Mobile Filter Drawer */}
      {mobileFiltersOpen ? (
        <div
          className="fixed inset-0 z-50 lg:hidden flex justify-end"
          role="dialog"
          aria-modal="true"
        >
          <div
            className="fixed inset-0 bg-[#111111]/60"
            onClick={() => setMobileFiltersOpen(false)}
          />
          <div className="relative z-10 w-[88vw] max-w-sm h-full bg-[#FFFDF5] border-l-[3px] border-[#111111] flex flex-col">
            <div className="flex items-center justify-between px-4 h-14 bg-[#D4FF3F] border-b-[3px] border-[#111111]">
              <span className="font-black uppercase">Filters</span>
              <button
                type="button"
                onClick={() => setMobileFiltersOpen(false)}
                className="p-1.5 bg-[#FFFFFF] border-2 border-[#111111] rounded-[4px]"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
            <div className="flex-1 overflow-y-auto p-4">{filterPanel}</div>
          </div>
        </div>
      ) : null}

      {/* Quick View Modal */}
      <Modal
        open={Boolean(quickProduct)}
        onClose={() => setQuickProduct(null)}
        title="Quick View"
        size="lg"
      >
        {quickProduct ? (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div className="aspect-[4/5] border-[3px] border-[#111111] rounded-[4px] overflow-hidden bg-[#F3F0E2]">
              <img
                src={quickProduct.images?.[0]?.url || "/placeholder-garment.svg"}
                alt={quickProduct.name}
                className="w-full h-full object-cover"
              />
            </div>
            <div className="flex flex-col gap-3">
              <ConditionBadge condition={quickProduct.condition} showScore />
              <p className="font-mono text-xs font-bold uppercase text-[#555555]">
                {quickProduct.originalBrand} · Size {quickProduct.labelSize}
              </p>
              <h3 className="text-2xl font-black uppercase leading-tight">
                {quickProduct.name}
              </h3>
              <p className="font-mono text-2xl font-bold">
                {formatINR(quickProduct.sellingPricePaise)}
              </p>
              <p className="text-sm text-[#333333] line-clamp-4">
                {quickProduct.description}
              </p>
              <div className="mt-auto space-y-2 pt-4">
                <button
                  type="button"
                  onClick={() => {
                    addItem({
                      productId: quickProduct._id,
                      slug: quickProduct.slug,
                      name: quickProduct.name,
                      brand: quickProduct.originalBrand,
                      imageUrl: quickProduct.images?.[0]?.url || "",
                      labelSize: quickProduct.labelSize,
                      condition: quickProduct.condition,
                      sellingPricePaise: quickProduct.sellingPricePaise,
                      originalPricePaise: quickProduct.originalRetailPricePaise || 0,
                      quantity: 1,
                      maxQuantity: 1,
                      isOneOfOne: quickProduct.isOneOfOne !== false,
                    });
                    setQuickProduct(null);
                    toast.success("Added to bag");
                  }}
                  className="w-full min-h-[48px] bg-[#D4FF3F] border-2 border-[#111111] shadow-[4px_4px_0px_#111111] rounded-[4px] font-bold uppercase text-sm flex items-center justify-center gap-2 cursor-pointer"
                >
                  <ShoppingBag className="w-4 h-4" /> Add to Bag
                </button>
                <div className="grid grid-cols-2 gap-2">
                  <button
                    type="button"
                    onClick={() => {
                      toggleWishlist({
                        productId: quickProduct._id,
                        slug: quickProduct.slug,
                        name: quickProduct.name,
                        brand: quickProduct.originalBrand,
                        imageUrl: quickProduct.images?.[0]?.url || "",
                        sellingPricePaise: quickProduct.sellingPricePaise,
                        labelSize: quickProduct.labelSize,
                        condition: quickProduct.condition,
                      });
                      toast.success("Wishlist updated");
                    }}
                    className="min-h-[44px] bg-[#FFFFFF] border-2 border-[#111111] rounded-[4px] font-bold uppercase text-xs flex items-center justify-center gap-1 cursor-pointer"
                  >
                    <Heart className="w-3.5 h-3.5" /> Wishlist
                  </button>
                  <Link
                    href={`/product/${quickProduct.slug}`}
                    onClick={() => setQuickProduct(null)}
                    className="min-h-[44px] bg-[#111111] text-[#D4FF3F] border-2 border-[#111111] rounded-[4px] font-bold uppercase text-xs flex items-center justify-center"
                  >
                    Full Details
                  </Link>
                </div>
              </div>
            </div>
          </div>
        ) : null}
      </Modal>
    </div>
  );
}

function FilterGroup({ title, children }) {
  return (
    <div className="space-y-2">
      <h3 className="font-mono text-xs font-bold uppercase tracking-wider text-[#111111]">
        {title}
      </h3>
      {children}
    </div>
  );
}

function Chip({ active, children, onClick }) {
  return (
    <button
      type="button"
      onClick={onClick}
      className={cn(
        "px-2.5 py-1 font-mono text-[11px] font-bold uppercase border-2 border-[#111111] rounded-[3px] cursor-pointer transition-colors",
        active
          ? "bg-[#111111] text-[#D4FF3F]"
          : "bg-[#FFFDF5] text-[#111111] hover:bg-[#D4FF3F]"
      )}
    >
      {children}
    </button>
  );
}

