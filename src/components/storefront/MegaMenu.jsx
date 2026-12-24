"use client";

import Link from "next/link";
import { ArrowRight, Sparkles } from "lucide-react";

const DEPT_META = {
  men: {
    label: "Men",
    tagline: "Outerwear, heavyweight tees, denim & utility fits",
    accent: "#A6DDFF",
    href: "/men",
  },
  women: {
    label: "Women",
    tagline: "Curated tops, Y2K layers, dresses & vintage bottoms",
    accent: "#FF90C2",
    href: "/women",
  },
  unisex: {
    label: "Unisex",
    tagline: "Boxy silhouettes, hoodies & everyday shared staples",
    accent: "#B9A5FF",
    href: "/unisex",
  },
};

export const DEFAULT_DEPT_GROUPS = {
  men: [
    {
      title: "Topwear",
      items: [
        { name: "T-shirts", slug: "t-shirts" },
        { name: "Shirts", slug: "shirts" },
        { name: "Hoodies", slug: "hoodies" },
        { name: "Sweatshirts", slug: "sweatshirts" },
        { name: "Sweaters", slug: "sweaters" },
      ],
    },
    {
      title: "Outerwear & Bottoms",
      items: [
        { name: "Jackets", slug: "jackets" },
        { name: "Jeans", slug: "jeans" },
        { name: "Cargo Pants", slug: "cargo-pants" },
        { name: "Trousers", slug: "trousers" },
        { name: "Shorts", slug: "shorts" },
      ],
    },
    {
      title: "Footwear & Gear",
      items: [
        { name: "Shoes", slug: "shoes" },
        { name: "Caps", slug: "caps" },
        { name: "Bags", slug: "bags" },
        { name: "Accessories", slug: "accessories" },
      ],
    },
  ],
  women: [
    {
      title: "Topwear & Dresses",
      items: [
        { name: "T-shirts", slug: "t-shirts" },
        { name: "Shirts", slug: "shirts" },
        { name: "Dresses", slug: "dresses" },
        { name: "Sweaters", slug: "sweaters" },
        { name: "Hoodies", slug: "hoodies" },
      ],
    },
    {
      title: "Outerwear & Bottoms",
      items: [
        { name: "Jackets", slug: "jackets" },
        { name: "Sweatshirts", slug: "sweatshirts" },
        { name: "Jeans", slug: "jeans" },
        { name: "Cargo Pants", slug: "cargo-pants" },
        { name: "Trousers", slug: "trousers" },
      ],
    },
    {
      title: "Footwear & Gear",
      items: [
        { name: "Shoes", slug: "shoes" },
        { name: "Bags", slug: "bags" },
        { name: "Caps", slug: "caps" },
        { name: "Accessories", slug: "accessories" },
      ],
    },
  ],
  unisex: [
    {
      title: "Essentials",
      items: [
        { name: "T-shirts", slug: "t-shirts" },
        { name: "Hoodies", slug: "hoodies" },
        { name: "Sweatshirts", slug: "sweatshirts" },
        { name: "Shirts", slug: "shirts" },
        { name: "Sweaters", slug: "sweaters" },
      ],
    },
    {
      title: "Outerwear & Bottoms",
      items: [
        { name: "Jackets", slug: "jackets" },
        { name: "Jeans", slug: "jeans" },
        { name: "Cargo Pants", slug: "cargo-pants" },
        { name: "Trousers", slug: "trousers" },
        { name: "Shorts", slug: "shorts" },
      ],
    },
    {
      title: "Footwear & Gear",
      items: [
        { name: "Shoes", slug: "shoes" },
        { name: "Caps", slug: "caps" },
        { name: "Bags", slug: "bags" },
        { name: "Accessories", slug: "accessories" },
      ],
    },
  ],
};

const QUICK_VIBES = [
  "Streetwear",
  "Vintage",
  "Y2K",
  "Minimalist",
  "Oversized",
  "Retro",
];

const BUDGET_TIERS = [
  { max: 299, label: "Under ₹299" },
  { max: 499, label: "Under ₹499" },
  { max: 999, label: "Under ₹999" },
  { max: 1999, label: "Under ₹1,999" },
];

export default function MegaMenu({
  gender,
  navData,
  onNavigate,
  onMouseEnter,
  onMouseLeave,
}) {
  const meta = DEPT_META[gender];
  if (!meta) return null;

  const dbCategories = navData?.categories || [];
  const deptCounts = navData?.countsByGender?.[gender] || {};
  const deptCountsBySlug = navData?.countsBySlug?.[gender] || {};
  const totalCount = navData?.totalsByGender?.[gender] || 0;

  // Use grouped standard Drifty categories when DB has none yet;
  // when DB categories exist, show every real DB category with its live stock count.
  const useDbFlat = dbCategories.length > 0;
  const groups = DEFAULT_DEPT_GROUPS[gender] || DEFAULT_DEPT_GROUPS.unisex;

  const getCountForSlug = (slug, id) =>
    (id ? deptCounts[id] : undefined) ?? deptCountsBySlug[slug] ?? 0;

  return (
    <div
      onMouseEnter={onMouseEnter}
      onMouseLeave={onMouseLeave}
      className="hidden lg:block absolute left-0 right-0 top-full z-40 px-4 md:px-6"
    >
      <div className="max-w-[1440px] mx-auto pt-2">
        <div className="bg-[#FFFDF5] border-2 border-[#111111] shadow-[0_8px_0_#111111] rounded-[6px] overflow-hidden grid grid-cols-12">
          {/* Left: Department Header + Always-Visible Categories Grid */}
          <div className="col-span-8 p-6 border-r-2 border-[#111111] flex flex-col">
            <div className="flex items-end justify-between gap-4 pb-4 mb-5 border-b-2 border-[#111111]">
              <div>
                <div className="flex items-center gap-2.5">
                  <span
                    className="px-2.5 py-0.5 font-mono text-[10px] font-bold uppercase tracking-widest border border-[#111111] rounded-[3px]"
                    style={{ backgroundColor: meta.accent }}
                  >
                    Department
                  </span>
                  <span className="font-mono text-[11px] font-bold text-[#555555]">
                    {totalCount} {totalCount === 1 ? "piece" : "pieces"} in stock
                  </span>
                </div>
                <h3 className="text-2xl font-black tracking-tight mt-1.5">
                  Shop {meta.label}
                </h3>
                <p className="text-xs text-[#555555] mt-0.5">{meta.tagline}</p>
              </div>
              <Link
                href={meta.href}
                onClick={onNavigate}
                className="shrink-0 inline-flex items-center gap-1.5 px-4 py-2 bg-[#111111] text-[#D4FF3F] font-mono text-xs font-bold uppercase rounded-[4px] hover:bg-[#D4FF3F] hover:text-[#111111] border border-[#111111] transition-colors"
              >
                All {meta.label} <ArrowRight className="w-3.5 h-3.5" />
              </Link>
            </div>

            {useDbFlat ? (
              <div className="grid grid-cols-2 xl:grid-cols-3 gap-x-6 gap-y-1.5">
                {dbCategories.map((cat) => {
                  const count = getCountForSlug(cat.slug, cat._id);
                  return (
                    <Link
                      key={cat._id}
                      href={`/category/${cat.slug}?gender=${gender}`}
                      onClick={onNavigate}
                      className="group flex items-center justify-between gap-2 px-3 py-2 rounded-[4px] border border-transparent hover:border-[#111111] hover:bg-[#D4FF3F] transition-colors"
                    >
                      <span className="text-sm font-bold text-[#111111] truncate">
                        {cat.name}
                      </span>
                      <span
                        className={`font-mono text-[11px] shrink-0 px-1.5 py-0.5 rounded-[2px] ${
                          count > 0
                            ? "font-bold text-[#111111] bg-[#FFFFFF] border border-[#111111]/25 group-hover:border-[#111111]"
                            : "text-[#888888]"
                        }`}
                      >
                        {count}
                      </span>
                    </Link>
                  );
                })}
              </div>
            ) : (
              <div className="grid grid-cols-3 gap-6">
                {groups.map((group) => (
                  <div key={group.title} className="space-y-2">
                    <p className="font-mono text-[10px] font-bold uppercase tracking-widest text-[#555555] pb-1.5 border-b border-[#111111]/25">
                      {group.title}
                    </p>
                    <div className="space-y-0.5">
                      {group.items.map((item) => {
                        const count = getCountForSlug(item.slug);
                        return (
                          <Link
                            key={item.slug}
                            href={`/category/${item.slug}?gender=${gender}`}
                            onClick={onNavigate}
                            className="group flex items-center justify-between gap-2 px-2 py-1.5 -mx-2 rounded-[4px] hover:bg-[#D4FF3F] transition-colors"
                          >
                            <span className="text-sm font-bold text-[#111111] truncate">
                              {item.name}
                            </span>
                            <span
                              className={`font-mono text-[11px] shrink-0 ${
                                count > 0
                                  ? "font-bold text-[#111111]"
                                  : "text-[#888888]"
                              }`}
                            >
                              {count}
                            </span>
                          </Link>
                        );
                      })}
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* Right: Editorial Quick Filters (Vibe + Budget) */}
          <div className="col-span-4 p-6 bg-[#FFFFFF] flex flex-col justify-between gap-6">
            <div className="space-y-3">
              <p className="flex items-center gap-1.5 font-mono text-[11px] font-bold uppercase tracking-widest text-[#555555]">
                <Sparkles className="w-3.5 h-3.5 text-[#111111]" /> Shop by Vibe
              </p>
              <div className="flex flex-wrap gap-2">
                {QUICK_VIBES.map((vibe) => (
                  <Link
                    key={vibe}
                    href={`/shop?gender=${gender}&aesthetic=${encodeURIComponent(vibe)}`}
                    onClick={onNavigate}
                    className="px-3 py-1.5 bg-[#FFFDF5] hover:bg-[#111111] hover:text-[#D4FF3F] border border-[#111111] rounded-[3px] font-mono text-[11px] font-bold uppercase transition-colors"
                  >
                    {vibe}
                  </Link>
                ))}
              </div>
            </div>

            <div className="space-y-3 pt-4 border-t border-dashed border-[#111111]/30">
              <p className="font-mono text-[11px] font-bold uppercase tracking-widest text-[#555555]">
                Shop by Budget
              </p>
              <div className="grid grid-cols-2 gap-2">
                {BUDGET_TIERS.map((tier, idx) => (
                  <Link
                    key={tier.max}
                    href={`/shop?gender=${gender}&maxPrice=${tier.max}`}
                    onClick={onNavigate}
                    className={`px-3 py-2.5 text-center border-2 border-[#111111] rounded-[4px] font-mono text-xs font-bold uppercase transition-transform hover:-translate-y-0.5 ${
                      idx === 1
                        ? "bg-[#D4FF3F] text-[#111111]"
                        : idx === 3
                        ? "bg-[#111111] text-[#D4FF3F]"
                        : "bg-[#FFFDF5] text-[#111111] hover:bg-[#F3F0E2]"
                    }`}
                  >
                    {tier.label}
                  </Link>
                ))}
              </div>
            </div>

            <div className="pt-2 flex items-center justify-between text-xs font-mono">
              <Link
                href="/fit-finder"
                onClick={onNavigate}
                className="font-bold underline underline-offset-4 hover:text-[#555555]"
              >
                Try Fit Finder →
              </Link>
              <Link
                href="/roulette"
                onClick={onNavigate}
                className="font-bold underline underline-offset-4 hover:text-[#555555]"
              >
                Spin Roulette →
              </Link>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
