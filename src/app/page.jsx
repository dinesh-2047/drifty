import Link from "next/link";
import {
  ArrowRight,
  Sparkles,
  SearchCheck,
  Droplets,
  Camera,
  ShoppingBag,
  Recycle,
  ShieldCheck,
  Tag,
  Star,
  Shuffle,
  Ruler,
  Layers,
  Archive,
  Upload,
  Camera as FeedIcon,
  AlertCircle,
} from "lucide-react";
import StorefrontShell from "@/components/storefront/StorefrontShell";
import ProductCard from "@/components/storefront/ProductCard";
import { Badge, EmptyState } from "@/components/ui/Misc";
import {
  SectionHeader,
  DropCountdown,
  FaqAccordion,
  NewsletterBanner,
} from "@/components/storefront/HomeSections";
import {
  WomenArt,
  MenArt,
  VintageArt,
  StealsArt,
} from "@/components/storefront/DepartmentArt";
import { getHomepageData } from "@/lib/queries/storefront";
import { AESTHETICS } from "@/constants";

export const dynamic = "force-dynamic";

const AESTHETIC_COLORS = [
  "#D4FF3F",
  "#B9A5FF",
  "#FF7849",
  "#FF90C2",
  "#A6DDFF",
  "#FFFDF5",
];

export default async function HomePage() {
  const data = await getHomepageData();
  const { content, dbConnected } = data;
  if (!dbConnected) {
    console.error("[Drifty Storefront] Database connection unavailable.");
  }
  const hero = content.hero || {};
  const categories = data.categories || [];
  const galleryImages = Array.isArray(content.galleryImages)
    ? content.galleryImages.filter((g) => g?.imageUrl)
    : [];

  return (
    <StorefrontShell announcements={content.announcements}>
      {/* Subtle customer-facing maintenance notice when store data is temporarily unavailable */}
      {!dbConnected ? (
        <div className="bg-[#111111] text-[#FFFDF5] border-b border-[#222222] px-4 py-2.5 text-center">
          <p className="inline-flex items-center gap-2 text-xs font-medium">
            <AlertCircle className="w-3.5 h-3.5 shrink-0 text-[#D4FF3F]" />
            We&apos;re updating our catalog right now. Please check back in a few moments.
          </p>
        </div>
      ) : null}

      {/* 1. MODERN FASHION SHOPPING HERO */}
      <section className="relative bg-[#FFFFFF] border-b-2 border-[#111111]">
        <div className="max-w-[1440px] mx-auto grid grid-cols-1 lg:grid-cols-12 min-h-[480px] lg:min-h-[560px]">
          {/* Left: Clean Shopping Editorial Copy */}
          <div className="lg:col-span-6 flex flex-col justify-center px-6 md:px-10 lg:px-14 py-12 lg:py-16 space-y-6 bg-[#FFFDF5]">
            {hero.badgeText ? (
              <p className="font-mono text-xs font-bold uppercase tracking-[0.18em] text-[#555555]">
                {hero.badgeText}
              </p>
            ) : null}

            <h1 className="text-4xl sm:text-5xl lg:text-6xl font-black tracking-[-0.03em] leading-[1.03] text-[#111111] whitespace-pre-line">
              {hero.headline || "Curated thrift.\nWorn your way."}
            </h1>

            <p className="text-base md:text-lg text-[#3A3A3A] max-w-lg leading-relaxed">
              {hero.subheadline ||
                "One-of-one pre-owned, vintage, and streetwear essentials — cleaned, flat-lay measured, and ready to wear."}
            </p>

            {/* Primary Shopping CTAs */}
            <div className="flex flex-wrap items-center gap-3 pt-1">
              <Link
                href={hero.primaryCtaLink || "/shop"}
                className="inline-flex items-center justify-center gap-2 min-h-[48px] px-7 bg-[#111111] text-[#FFFDF5] font-semibold text-sm uppercase tracking-wider rounded-[2px] hover:bg-[#D4FF3F] hover:text-[#111111] transition-colors border-2 border-[#111111]"
              >
                {hero.primaryCtaText || "Shop All"}
                <ArrowRight className="w-4 h-4" />
              </Link>
              <Link
                href={hero.secondaryCtaLink || "/drops"}
                className="inline-flex items-center justify-center gap-2 min-h-[48px] px-7 bg-transparent text-[#111111] font-semibold text-sm uppercase tracking-wider rounded-[2px] border-2 border-[#111111] hover:bg-[#111111] hover:text-[#FFFDF5] transition-colors"
              >
                {hero.secondaryCtaText || "New Drops"}
              </Link>
            </div>

            {/* Quick Shopping Department Links */}
            <div className="pt-4 border-t border-[#E0DCCB] flex flex-wrap items-center gap-x-5 gap-y-2 text-xs font-mono font-bold uppercase tracking-wider text-[#333333]">
              <Link href="/women" className="hover:text-[#111111] hover:underline underline-offset-4">
                Women
              </Link>
              <Link href="/men" className="hover:text-[#111111] hover:underline underline-offset-4">
                Men
              </Link>
              <Link href="/unisex" className="hover:text-[#111111] hover:underline underline-offset-4">
                Unisex
              </Link>
              <Link href="/vintage" className="hover:text-[#111111] hover:underline underline-offset-4">
                Vintage
              </Link>
              <Link href="/steals?max=499" className="hover:text-[#111111] hover:underline underline-offset-4">
                Under ₹499
              </Link>
            </div>
          </div>

          {/* Right: Full-Bleed Fashion Visual OR Clean Department Navigation Tiles */}
          <div className="lg:col-span-6 relative bg-[#F3F0E2] border-t-2 lg:border-t-0 lg:border-l-2 border-[#111111] flex flex-col">
            {hero.mainImageUrl ? (
              <img
                src={hero.mainImageUrl}
                alt={hero.headline || "Drifty featured fashion look"}
                className="w-full h-full min-h-[340px] lg:min-h-full object-cover"
              />
            ) : (
              <div className="flex-1 grid grid-cols-2 grid-rows-2 min-h-[320px] lg:min-h-full">
                {[
                  { href: "/women", label: "Women", sub: "Tops, Dresses & More", bg: "#F5F1E6", Art: WomenArt },
                  { href: "/men", label: "Men", sub: "Jackets, Tees & Denim", bg: "#EAE6DA", Art: MenArt },
                  { href: "/vintage", label: "Vintage", sub: "90s & Archival Finds", bg: "#111111", dark: true, Art: VintageArt },
                  { href: "/steals?max=499", label: "Under ₹499", sub: "Everyday Thrift Steals", bg: "#D4FF3F", Art: StealsArt },
                ].map((tile, idx) => {
                  const Art = tile.Art;
                  return (
                    <Link
                      key={tile.href}
                      href={tile.href}
                      className={`group relative overflow-hidden p-6 md:p-8 flex flex-col justify-between transition-colors ${
                        tile.dark ? "text-[#FFFDF5] hover:bg-[#191919]" : "text-[#111111] hover:brightness-[0.98]"
                      } ${idx % 2 === 0 ? "border-r border-[#111111]/20" : ""} ${
                        idx < 2 ? "border-b border-[#111111]/20" : ""
                      }`}
                      style={{ backgroundColor: tile.bg }}
                    >
                      <span className="relative z-10 font-mono text-[10px] font-bold uppercase tracking-[0.16em] opacity-70">
                        0{idx + 1} / Department
                      </span>

                      <div className="pointer-events-none flex items-center justify-end sm:justify-center my-2 sm:my-1">
                        <Art className="w-36 sm:w-44 lg:w-48 h-auto transition-transform duration-300 ease-out group-hover:-translate-y-1 group-hover:scale-105 group-hover:-rotate-2" />
                      </div>

                      <div className="relative z-10">
                        <div className="flex items-center justify-between gap-2">
                          <span className="text-2xl md:text-3xl font-black tracking-tight">
                            {tile.label}
                          </span>
                          <ArrowRight className="w-5 h-5 shrink-0 transition-transform group-hover:translate-x-1" />
                        </div>
                        <p className="text-xs md:text-sm opacity-75 mt-1">{tile.sub}</p>
                      </div>
                    </Link>
                  );
                })}
              </div>
            )}
          </div>
        </div>
      </section>

      {/* 2. SUBTLE VALUE STRIP */}
      <div className="bg-[#111111] text-[#FFFDF5] border-b-2 border-[#111111]">
        <div className="max-w-[1440px] mx-auto px-4 md:px-6 py-3 flex flex-wrap items-center justify-between gap-3 font-mono text-[11px] uppercase tracking-wider">
          <span>One-of-one curated pieces</span>
          <span className="hidden sm:inline text-[#D4FF3F]">•</span>
          <span>Exact cm &amp; inch measurements</span>
          <span className="hidden sm:inline text-[#D4FF3F]">•</span>
          <span>Cleaned &amp; quality inspected</span>
          <span className="hidden md:inline text-[#D4FF3F]">•</span>
          <span className="hidden md:inline">COD &amp; Razorpay UPI available</span>
        </div>
      </div>

      {/* 3. UPCOMING / LIVE DROPS */}
      {data.upcomingDrops.length > 0 ? (
        <section className="max-w-[1440px] mx-auto px-4 md:px-6 py-14">
          <SectionHeader
            eyebrow="Limited Editions"
            title="Drifty Drops"
            href="/drops"
            linkLabel="All Drops"
            accent="#FF90C2"
          />
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {data.upcomingDrops.map((drop) => (
              <Link
                key={drop._id}
                href={`/drops/${drop.slug}`}
                className="group block border-[3px] border-[#111111] rounded-[6px] shadow-[5px_5px_0px_#111111] brutal-card-hover overflow-hidden bg-[#FFFFFF]"
              >
                <div className="aspect-[16/9] border-b-[3px] border-[#111111] overflow-hidden bg-[#F3F0E2] flex items-center justify-center">
                  {drop.banner?.url ? (
                    <img
                      src={drop.banner.url}
                      alt={drop.name}
                      className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                    />
                  ) : (
                    <span className="font-mono text-sm font-bold uppercase text-[#555555]">
                      {drop.name}
                    </span>
                  )}
                </div>
                <div className="p-5 space-y-3">
                  <DropCountdown releaseAt={drop.releaseAt} />
                  <h3 className="text-xl font-black uppercase leading-tight">
                    {drop.name}
                  </h3>
                  <p className="text-sm text-[#444444] line-clamp-2">
                    {drop.subtitle || drop.description}
                  </p>
                </div>
              </Link>
            ))}
          </div>
        </section>
      ) : null}

      {/* 4. SHOP BY CATEGORY (Real DB categories only) */}
      {categories.length > 0 ? (
      <section className="max-w-[1440px] mx-auto px-4 md:px-6 py-14">
        <SectionHeader
          eyebrow="Browse Racks"
          title="Shop by Category"
          href="/shop"
          linkLabel="Full Catalog"
          accent="#A6DDFF"
        />
        <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-5 gap-3 md:gap-4">
          {categories.slice(0, 10).map((cat, idx) => (
            <Link
              key={cat._id}
              href={`/category/${cat.slug}`}
              className="group p-4 border-[3px] border-[#111111] rounded-[6px] shadow-[4px_4px_0px_#111111] brutal-card-hover flex flex-col justify-between min-h-[104px]"
              style={{
                backgroundColor:
                  cat.accentColor || AESTHETIC_COLORS[idx % AESTHETIC_COLORS.length],
              }}
            >
              <span className="font-mono text-[10px] font-bold uppercase opacity-75">
                {String(idx + 1).padStart(2, "0")}
              </span>
              <div className="flex items-center justify-between gap-2">
                <span className="font-black uppercase text-base md:text-lg leading-tight">
                  {cat.name}
                </span>
                <ArrowRight className="w-4 h-4 shrink-0 group-hover:translate-x-1 transition-transform" />
              </div>
            </Link>
          ))}
        </div>
      </section>
      ) : null}

      {/* 5. FRESH DROPS */}
      <section className="bg-[#FFFFFF] border-y-[3px] border-[#111111] py-14">
        <div className="max-w-[1440px] mx-auto px-4 md:px-6">
          <SectionHeader
            eyebrow="Just Listed"
            title="Fresh Drops"
            href="/new-arrivals"
            linkLabel="See All New"
            accent="#D4FF3F"
          />
          {data.freshDrops.length > 0 ? (
            <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4 md:gap-6">
              {data.freshDrops.map((p) => (
                <ProductCard key={p._id} product={p} />
              ))}
            </div>
          ) : (
            <EmptyState
              title="Fresh drop arriving soon"
              description="We're inspecting and measuring the next batch of curated one-of-one pieces. Subscribe below for early drop alerts."
              actionHref="/drops"
              actionLabel="View Drops"
            />
          )}
        </div>
      </section>

      {/* 6. SHOP BY AESTHETIC */}
      <section className="max-w-[1440px] mx-auto px-4 md:px-6 py-14">
        <SectionHeader
          eyebrow="Pick Your Vibe"
          title="Shop by Aesthetic"
          href="/collections"
          accent="#B9A5FF"
        />
        <div className="flex flex-wrap gap-3">
          {AESTHETICS.map((aesthetic, i) => (
            <Link
              key={aesthetic}
              href={`/shop?aesthetic=${encodeURIComponent(aesthetic)}`}
              className="px-5 py-3 border-[3px] border-[#111111] rounded-[4px] shadow-[4px_4px_0px_#111111] font-black uppercase text-sm md:text-base brutal-press"
              style={{
                backgroundColor: AESTHETIC_COLORS[i % AESTHETIC_COLORS.length],
              }}
            >
              {aesthetic}
            </Link>
          ))}
        </div>
      </section>

      {/* 7. PRICE STEALS: UNDER ₹499 & UNDER ₹999 */}
      <section className="bg-[#FF7849] border-y-[3px] border-[#111111] py-14">
        <div className="max-w-[1440px] mx-auto px-4 md:px-6">
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 mb-7">
            <div>
              <span className="inline-block mb-2 px-2.5 py-0.5 bg-[#111111] text-[#D4FF3F] font-mono text-[11px] font-bold uppercase">
                Drifty Steals
              </span>
              <h2 className="text-3xl md:text-5xl font-black uppercase tracking-tight text-[#111111]">
                Under ₹499 Heat
              </h2>
            </div>
            <div className="flex flex-wrap gap-2">
              <Link
                href="/steals?max=299"
                className="px-4 py-2 bg-[#FFFDF5] border-2 border-[#111111] shadow-[3px_3px_0px_#111111] rounded-[4px] font-mono text-xs font-bold uppercase brutal-press"
              >
                Under ₹299
              </Link>
              <Link
                href="/steals?max=499"
                className="px-4 py-2 bg-[#D4FF3F] border-2 border-[#111111] shadow-[3px_3px_0px_#111111] rounded-[4px] font-mono text-xs font-bold uppercase brutal-press"
              >
                Under ₹499
              </Link>
              <Link
                href="/steals?max=999"
                className="px-4 py-2 bg-[#FFFDF5] border-2 border-[#111111] shadow-[3px_3px_0px_#111111] rounded-[4px] font-mono text-xs font-bold uppercase brutal-press"
              >
                Under ₹999
              </Link>
            </div>
          </div>

          {data.under499.length > 0 ? (
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4 md:gap-6">
              {data.under499.slice(0, 4).map((p) => (
                <ProductCard key={p._id} product={p} />
              ))}
            </div>
          ) : (
            <div className="p-8 bg-[#FFFDF5] border-[3px] border-[#111111] text-center font-bold">
              Budget steals appear here automatically from your live catalog.
            </div>
          )}
        </div>
      </section>

      {/* 8. TRENDING NOW */}
      {data.trending.length > 0 ? (
        <section className="max-w-[1440px] mx-auto px-4 md:px-6 py-14">
          <SectionHeader
            eyebrow="Most Wanted"
            title="Trending Right Now"
            href="/shop?sort=popular"
            accent="#FF90C2"
          />
          <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4 md:gap-6">
            {data.trending.slice(0, 4).map((p) => (
              <ProductCard key={p._id} product={p} />
            ))}
          </div>
        </section>
      ) : null}

      {/* 9. COLLECTIONS */}
      {data.collections.length > 0 ? (
        <section className="bg-[#B9A5FF] border-y-[3px] border-[#111111] py-14">
          <div className="max-w-[1440px] mx-auto px-4 md:px-6">
            <SectionHeader
              eyebrow="Curated Edits"
              title="Collections"
              href="/collections"
              accent="#FFFDF5"
            />
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              {data.collections.slice(0, 3).map((col) => (
                <Link
                  key={col._id}
                  href={`/collections/${col.slug}`}
                  className="group relative flex flex-col justify-end min-h-[280px] p-6 border-[3px] border-[#111111] rounded-[6px] shadow-[5px_5px_0px_#111111] overflow-hidden brutal-card-hover"
                  style={{ backgroundColor: col.accentColor || "#FFFFFF" }}
                >
                  {col.banner?.url ? (
                    <img
                      src={col.banner.url}
                      alt={col.name}
                      className="absolute inset-0 w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                    />
                  ) : null}
                  <div className="relative z-10 p-4 bg-[#FFFDF5] border-[3px] border-[#111111] shadow-[4px_4px_0px_#111111]">
                    <p className="font-mono text-[10px] font-bold uppercase text-[#555555]">
                      {col.tagline || "CURATED EDIT"}
                    </p>
                    <h3 className="text-xl font-black uppercase mt-0.5 flex items-center justify-between">
                      {col.name}
                      <ArrowRight className="w-5 h-5" />
                    </h3>
                  </div>
                </Link>
              ))}
            </div>
          </div>
        </section>
      ) : null}

      {/* 10. DRIFTY LAB (UNIQUE FEATURES) */}
      <section className="max-w-[1440px] mx-auto px-4 md:px-6 py-14">
        <SectionHeader
          eyebrow="Only on Drifty"
          title="The Drifty Lab"
          accent="#D4FF3F"
        />
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-4">
          {[
            {
              href: "/fit-finder",
              icon: Ruler,
              title: "Fit Finder",
              desc: "Match real garment cm/in measurements.",
              bg: "#A6DDFF",
            },
            {
              href: "/roulette",
              icon: Shuffle,
              title: "Drifty Roulette",
              desc: "Spin random gems by size & budget.",
              bg: "#D4FF3F",
            },
            {
              href: "/bundles",
              icon: Layers,
              title: "Outfit Bundles",
              desc: "Curated full fits at bundle discounts.",
              bg: "#FF90C2",
            },
            {
              href: "/archive",
              icon: Archive,
              title: "The Archive",
              desc: "Past 1-of-1 legends that already sold.",
              bg: "#B9A5FF",
            },
            {
              href: "/sell-to-drifty",
              icon: Upload,
              title: "Sell to Drifty",
              desc: "Submit pre-owned heat for our curators.",
              bg: "#FF7849",
            },
          ].map((feat) => {
            const Icon = feat.icon;
            return (
              <Link
                key={feat.href}
                href={feat.href}
                className="p-5 border-[3px] border-[#111111] rounded-[6px] shadow-[4px_4px_0px_#111111] brutal-card-hover flex flex-col gap-3"
                style={{ backgroundColor: feat.bg }}
              >
                <div className="w-11 h-11 flex items-center justify-center bg-[#FFFFFF] border-2 border-[#111111] rounded-[4px]">
                  <Icon className="w-5 h-5" />
                </div>
                <h3 className="font-black uppercase text-lg leading-tight">
                  {feat.title}
                </h3>
                <p className="text-sm font-medium text-[#111111]/85">
                  {feat.desc}
                </p>
              </Link>
            );
          })}
        </div>
      </section>

      {/* 11. UNDER ₹999 */}
      {data.under999.length > 0 ? (
        <section className="max-w-[1440px] mx-auto px-4 md:px-6 pb-14">
          <SectionHeader
            eyebrow="Smart Budget"
            title="Best Finds Under ₹999"
            href="/steals?max=999"
            accent="#A6DDFF"
          />
          <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4 md:gap-6">
            {data.under999.slice(0, 4).map((p) => (
              <ProductCard key={p._id} product={p} />
            ))}
          </div>
        </section>
      ) : null}

      {/* 12. HOW DRIFTY WORKS */}
      <section className="bg-[#111111] text-[#FFFDF5] border-y-[3px] border-[#111111] py-14">
        <div className="max-w-[1440px] mx-auto px-4 md:px-6">
          <div className="mb-8">
            <Badge tone="lime" className="mb-3">
              Zero Guesswork Pipeline
            </Badge>
            <h2 className="text-3xl md:text-5xl font-black uppercase tracking-tight">
              How Drifty Works
            </h2>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
            {[
              {
                step: "01",
                icon: SearchCheck,
                title: "Sourced One by One",
                desc: "Every piece is handpicked for silhouette, fabric, print, and character.",
                color: "#D4FF3F",
              },
              {
                step: "02",
                icon: Droplets,
                title: "Cleaned & Inspected",
                desc: "Washed, steamed, and checked closely. Every minor flaw gets its own photo.",
                color: "#A6DDFF",
              },
              {
                step: "03",
                icon: Camera,
                title: "Measured & Shot",
                desc: "Flat-lay chest, waist, length, and sleeve measurements in cm and inches.",
                color: "#FF90C2",
              },
              {
                step: "04",
                icon: ShoppingBag,
                title: "Dropped to You",
                desc: "Atomic checkout locks your 1-of-1 piece immediately and ships across India.",
                color: "#B9A5FF",
              },
            ].map((item) => {
              const Icon = item.icon;
              return (
                <div
                  key={item.step}
                  className="p-5 bg-[#1B1B1B] border-2 border-[#FFFDF5] rounded-[6px] space-y-3"
                >
                  <div className="flex items-center justify-between">
                    <span
                      className="px-2.5 py-1 font-mono text-xs font-bold text-[#111111] border-2 border-[#111111]"
                      style={{ backgroundColor: item.color }}
                    >
                      STEP {item.step}
                    </span>
                    <Icon className="w-6 h-6" style={{ color: item.color }} />
                  </div>
                  <h3 className="text-xl font-black uppercase">{item.title}</h3>
                  <p className="text-sm text-[#CCCCCC] leading-relaxed">
                    {item.desc}
                  </p>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* 13. WHY SHOP THRIFT / SUSTAINABILITY */}
      <section className="max-w-[1440px] mx-auto px-4 md:px-6 py-14">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch">
          <div className="lg:col-span-5 bg-[#D4FF3F] border-[3px] border-[#111111] shadow-[6px_6px_0px_#111111] rounded-[6px] p-8 flex flex-col justify-between">
            <div className="space-y-4">
              <Recycle className="w-10 h-10" />
              <h2 className="text-3xl md:text-4xl font-black uppercase leading-none">
                Wear More.
                <br />
                Waste Less.
              </h2>
              <p className="text-sm md:text-base font-medium leading-relaxed">
                Buying pre-owned keeps great garments in rotation and cuts down
                demand for brand-new fast fashion runs. No exaggerated numbers —
                just honest reuse and better personal style.
              </p>
            </div>
            <Link
              href="/about"
              className="mt-6 inline-flex items-center gap-2 self-start px-5 py-2.5 bg-[#111111] text-[#D4FF3F] font-bold uppercase text-xs border-2 border-[#111111] rounded-[4px]"
            >
              Read Our Story <ArrowRight className="w-4 h-4" />
            </Link>
          </div>

          <div className="lg:col-span-7 grid grid-cols-1 sm:grid-cols-2 gap-4">
            {[
              {
                icon: Tag,
                title: "Better Prices",
                desc: "Archive brands and heavyweight cotton at a fraction of original retail MRP.",
                bg: "#FFFFFF",
              },
              {
                icon: Sparkles,
                title: "Zero Clones",
                desc: "Nobody else in the room is wearing the same 1-of-1 drop you grabbed.",
                bg: "#FFFDF5",
              },
              {
                icon: ShieldCheck,
                title: "Brutal Honesty",
                desc: "Dedicated defect close-ups and accurate measurements before you buy.",
                bg: "#A6DDFF",
              },
              {
                icon: Star,
                title: "Drifty Points",
                desc: "Earn points on every delivered order and unlock rewards on your next hunt.",
                bg: "#FF90C2",
              },
            ].map((card) => {
              const Icon = card.icon;
              return (
                <div
                  key={card.title}
                  className="p-6 border-[3px] border-[#111111] shadow-[4px_4px_0px_#111111] rounded-[6px] space-y-2.5"
                  style={{ backgroundColor: card.bg }}
                >
                  <Icon className="w-6 h-6" />
                  <h3 className="text-xl font-black uppercase">{card.title}</h3>
                  <p className="text-sm text-[#222222] leading-relaxed">
                    {card.desc}
                  </p>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* 14. INSTAGRAM-INSPIRED GALLERY (Real CMS images only) */}
      {galleryImages.length > 0 ? (
        <section className="max-w-[1440px] mx-auto px-4 md:px-6 pb-14">
          <SectionHeader
            eyebrow="@drifty.in"
            title="Seen on the Feed"
            accent="#FF90C2"
          />
          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-3">
            {galleryImages.map((photo, idx) => (
              <div
                key={idx}
                className="group relative aspect-[4/5] border-[3px] border-[#111111] rounded-[4px] shadow-[3px_3px_0px_#111111] overflow-hidden bg-[#F3F0E2]"
              >
                <img
                  src={photo.imageUrl}
                  alt={photo.alt || "Drifty lookbook"}
                  loading="lazy"
                  className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                />
                {photo.tag ? (
                  <span className="absolute bottom-2 left-2 inline-flex items-center gap-1 px-2 py-0.5 bg-[#111111] text-[#D4FF3F] font-mono text-[10px] font-bold">
                    <FeedIcon className="w-3 h-3" /> {photo.tag}
                  </span>
                ) : null}
              </div>
            ))}
          </div>
        </section>
      ) : null}

      {/* 15. CUSTOMER REVIEWS (REAL DB ONLY) */}
      {data.reviews.length > 0 ? (
        <section className="bg-[#FFFDF5] border-t-[3px] border-[#111111] py-14">
          <div className="max-w-[1440px] mx-auto px-4 md:px-6">
            <SectionHeader
              eyebrow="Verified Buyers"
              title="Real Fit Feedback"
              accent="#D4FF3F"
            />
            <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
              {data.reviews.slice(0, 6).map((rev) => (
                <div
                  key={rev._id}
                  className="p-5 bg-[#FFFFFF] border-[3px] border-[#111111] shadow-[4px_4px_0px_#111111] rounded-[6px] flex flex-col gap-3"
                >
                  <div className="flex items-center justify-between">
                    <div className="flex gap-0.5">
                      {Array.from({ length: 5 }).map((_, i) => (
                        <Star
                          key={i}
                          className={`w-4 h-4 ${
                            i < rev.rating
                              ? "fill-[#111111] text-[#111111]"
                              : "text-[#CCCCCC]"
                          }`}
                        />
                      ))}
                    </div>
                    {rev.isVerifiedPurchase ? (
                      <Badge tone="lime">Verified</Badge>
                    ) : null}
                  </div>
                  {rev.title ? (
                    <h3 className="font-bold text-base">{rev.title}</h3>
                  ) : null}
                  <p className="text-sm text-[#333333] leading-relaxed flex-1">
                    {rev.comment}
                  </p>
                  <p className="font-mono text-xs font-bold uppercase text-[#555555]">
                    — {rev.userId?.name || "Drifty Buyer"}
                  </p>
                </div>
              ))}
            </div>
          </div>
        </section>
      ) : null}

      {/* 16. FAQ */}
      <section className="max-w-[1000px] mx-auto px-4 md:px-6 py-14">
        <SectionHeader
          eyebrow="Got Questions?"
          title="Frequently Asked"
          href="/faq"
          linkLabel="Full FAQ"
          accent="#A6DDFF"
        />
        <FaqAccordion faqs={content.faqs || []} />
      </section>

      {/* 17. NEWSLETTER */}
      <section className="max-w-[1440px] mx-auto px-4 md:px-6 pb-16">
        <NewsletterBanner />
      </section>
    </StorefrontShell>
  );
}
