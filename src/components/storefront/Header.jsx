"use client";

import { useState, useEffect, useRef } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useSession } from "next-auth/react";
import {
  Search,
  Heart,
  ShoppingBag,
  User,
  Menu,
  X,
  ChevronRight,
  ChevronDown,
  Sparkles,
} from "lucide-react";
import { Logo } from "@/components/ui/Misc";
import { useCartStore } from "@/store/cart-store";
import { useWishlistStore } from "@/store/wishlist-store";
import SearchModal from "@/components/storefront/SearchModal";
import MegaMenu, { DEFAULT_DEPT_GROUPS } from "@/components/storefront/MegaMenu";
import { cn } from "@/utils/helpers";

const NAV_LINKS = [
  { href: "/shop", label: "Shop" },
  { href: "/men", label: "Men", mega: "men" },
  { href: "/women", label: "Women", mega: "women" },
  { href: "/unisex", label: "Unisex", mega: "unisex" },
  { href: "/drops", label: "New Drops", highlight: true },
  { href: "/vintage", label: "Vintage" },
  { href: "/collections", label: "Collections" },
];

export default function Header({ announcements }) {
  const pathname = usePathname();
  const { data: session } = useSession();
  const [mounted, setMounted] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);
  const [searchOpen, setSearchOpen] = useState(false);
  const [annIdx, setAnnIdx] = useState(0);
  const [annDismissed, setAnnDismissed] = useState(false);
  const [fetchedAnnouncements, setFetchedAnnouncements] = useState([]);
  const [activeMega, setActiveMega] = useState(null);
  const [mobileDeptOpen, setMobileDeptOpen] = useState(null);
  const [navData, setNavData] = useState(null);
  const closeTimerRef = useRef(null);

  const openMega = (gender) => {
    if (closeTimerRef.current) clearTimeout(closeTimerRef.current);
    setActiveMega(gender);
  };

  const scheduleCloseMega = () => {
    if (closeTimerRef.current) clearTimeout(closeTimerRef.current);
    closeTimerRef.current = setTimeout(() => setActiveMega(null), 140);
  };

  const closeMegaNow = () => {
    if (closeTimerRef.current) clearTimeout(closeTimerRef.current);
    setActiveMega(null);
  };

  const openCart = useCartStore((s) => s.openCart);
  const cartCount = useCartStore((s) => s.itemCount());
  const wishlistCount = useWishlistStore((s) => s.items.length);

  const sourceAnnouncements =
    announcements !== undefined ? announcements : fetchedAnnouncements;
  const activeAnnouncements =
    sourceAnnouncements?.filter((a) => a.isActive !== false && a.text?.trim()) || [];

  useEffect(() => {
    setMounted(true);
    try {
      if (window.sessionStorage.getItem("drifty_ann_dismissed") === "1") {
        setAnnDismissed(true);
      }
    } catch {}
    if (announcements === undefined) {
      fetch("/api/content/announcements")
        .then((r) => r.json())
        .then((j) => {
          if (Array.isArray(j?.data)) setFetchedAnnouncements(j.data);
        })
        .catch(() => {});
    }
    fetch("/api/nav/categories")
      .then((r) => r.json())
      .then((j) => {
        if (j?.data) setNavData(j.data);
      })
      .catch(() => {});
  }, [announcements]);

  useEffect(() => {
    if (!activeMega) return;
    const onKey = (e) => {
      if (e.key === "Escape") closeMegaNow();
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [activeMega]);

  const dismissAnnouncement = () => {
    setAnnDismissed(true);
    try {
      window.sessionStorage.setItem("drifty_ann_dismissed", "1");
    } catch {}
  };

  useEffect(() => {
    if (activeAnnouncements.length <= 1) return;
    const timer = setInterval(() => {
      setAnnIdx((prev) => (prev + 1) % activeAnnouncements.length);
    }, 4500);
    return () => clearInterval(timer);
  }, [activeAnnouncements.length]);

  useEffect(() => {
    setMobileOpen(false);
    closeMegaNow();
  }, [pathname]);

  const currentAnnouncement =
    activeAnnouncements[annIdx % activeAnnouncements.length];

  return (
    <>
      <header className="sticky top-0 z-40 w-full bg-[#FFFDF5]">
        {/* Announcement Bar (dismissible) */}
        {currentAnnouncement && !annDismissed ? (
          <div className="relative bg-[#111111] text-[#D4FF3F] border-b border-[#111111] px-10 py-2 text-center">
            <Link
              href={currentAnnouncement.link || "/shop"}
              className="inline-flex items-center gap-2 font-mono text-[11px] sm:text-xs font-bold uppercase tracking-wider hover:underline"
            >
              <Sparkles className="w-3.5 h-3.5 shrink-0" />
              <span>{currentAnnouncement.text}</span>
            </Link>
            <button
              type="button"
              onClick={dismissAnnouncement}
              aria-label="Close announcement bar"
              className="absolute right-2 sm:right-3 top-1/2 -translate-y-1/2 w-7 h-7 flex items-center justify-center rounded-[4px] text-[#FFFDF5]/80 hover:text-[#111111] hover:bg-[#D4FF3F] transition-colors cursor-pointer"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        ) : null}

        {/* Main Navbar */}
        <div
          className="relative border-b-[3px] border-[#111111] bg-[#FFFDF5]"
          onMouseLeave={scheduleCloseMega}
        >
          <div className="max-w-[1440px] mx-auto px-4 md:px-6 h-16 flex items-center justify-between gap-4">
            {/* Mobile Menu + Logo */}
            <div className="flex items-center gap-3">
              <button
                type="button"
                onClick={() => setMobileOpen(true)}
                aria-label="Open navigation menu"
                className="lg:hidden flex items-center justify-center w-11 h-11 bg-[#FFFFFF] border-2 border-[#111111] rounded-[4px] shadow-[2px_2px_0px_#111111] brutal-press cursor-pointer"
              >
                <Menu className="w-5 h-5" />
              </button>
              <Link
                href="/"
                aria-label="Drifty Home"
                className="focus-visible:outline-offset-4"
              >
                <Logo className="text-3xl md:text-[34px]" />
              </Link>
            </div>

            {/* Desktop Nav */}
            <nav
              className="hidden lg:flex items-center gap-1"
              aria-label="Main navigation"
            >
              {NAV_LINKS.map((link) => {
                const active =
                  pathname === link.href ||
                  (link.href !== "/" && pathname?.startsWith(link.href));
                const megaOpen = link.mega && activeMega === link.mega;
                return (
                  <Link
                    key={link.href}
                    href={link.href}
                    onMouseEnter={() =>
                      link.mega ? openMega(link.mega) : scheduleCloseMega()
                    }
                    onFocus={() => (link.mega ? openMega(link.mega) : undefined)}
                    onClick={closeMegaNow}
                    aria-expanded={link.mega ? megaOpen : undefined}
                    aria-haspopup={link.mega ? "true" : undefined}
                    className={cn(
                      "inline-flex items-center gap-1 px-3 py-1.5 font-mono text-xs font-bold uppercase tracking-wider rounded-[4px] border-2 transition-colors whitespace-nowrap",
                      megaOpen
                        ? "bg-[#D4FF3F] text-[#111111] border-[#111111] shadow-[2px_2px_0px_#111111]"
                        : active
                        ? "bg-[#111111] text-[#D4FF3F] border-[#111111]"
                        : link.highlight
                        ? "bg-[#D4FF3F] text-[#111111] border-[#111111] shadow-[2px_2px_0px_#111111] hover:bg-[#c5f02f]"
                        : "border-transparent text-[#111111] hover:border-[#111111] hover:bg-[#FFFFFF]"
                    )}
                  >
                    <span>{link.label}</span>
                    {link.mega ? (
                      <ChevronDown
                        className={cn(
                          "w-3.5 h-3.5 transition-transform duration-150",
                          megaOpen && "rotate-180"
                        )}
                      />
                    ) : null}
                  </Link>
                );
              })}
            </nav>

            {/* Right Actions */}
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => setSearchOpen(true)}
                aria-label="Search products"
                className="flex items-center gap-2 h-11 px-3 bg-[#FFFFFF] border-2 border-[#111111] rounded-[4px] shadow-[2px_2px_0px_#111111] brutal-press cursor-pointer"
              >
                <Search className="w-4 h-4 shrink-0" />
                <span className="hidden xl:inline font-mono text-xs uppercase text-[#555555]">
                  Search...
                </span>
              </button>

              <Link
                href="/wishlist"
                aria-label={`Wishlist (${mounted ? wishlistCount : 0} items)`}
                className="relative flex items-center justify-center w-11 h-11 bg-[#FFFFFF] border-2 border-[#111111] rounded-[4px] shadow-[2px_2px_0px_#111111] brutal-press"
              >
                <Heart className="w-4 h-4" />
                {mounted && wishlistCount > 0 ? (
                  <span className="absolute -top-2 -right-2 min-w-[20px] h-5 px-1 flex items-center justify-center bg-[#FF90C2] text-[#111111] font-mono text-[10px] font-bold border-2 border-[#111111] rounded-full">
                    {wishlistCount}
                  </span>
                ) : null}
              </Link>

              <button
                type="button"
                onClick={openCart}
                aria-label={`Shopping bag (${mounted ? cartCount : 0} items)`}
                className="relative flex items-center justify-center w-11 h-11 bg-[#D4FF3F] border-2 border-[#111111] rounded-[4px] shadow-[2px_2px_0px_#111111] brutal-press cursor-pointer"
              >
                <ShoppingBag className="w-4 h-4" />
                {mounted && cartCount > 0 ? (
                  <span className="absolute -top-2 -right-2 min-w-[20px] h-5 px-1 flex items-center justify-center bg-[#111111] text-[#D4FF3F] font-mono text-[10px] font-bold border-2 border-[#111111] rounded-full">
                    {cartCount}
                  </span>
                ) : null}
              </button>

              <Link
                href={session?.user ? "/account" : "/login"}
                aria-label={session?.user ? "My account" : "Sign in"}
                className="hidden sm:flex items-center gap-1.5 h-11 px-3 bg-[#FFFFFF] border-2 border-[#111111] rounded-[4px] shadow-[2px_2px_0px_#111111] brutal-press font-mono text-xs font-bold uppercase"
              >
                <User className="w-4 h-4 shrink-0" />
                <span className="hidden md:inline max-w-[90px] truncate">
                  {session?.user
                    ? session.user.name?.split(" ")[0] || "Account"
                    : "Login"}
                </span>
              </Link>
            </div>
          </div>

          {activeMega ? (
            <MegaMenu
              gender={activeMega}
              navData={navData}
              onNavigate={closeMegaNow}
              onMouseEnter={() => openMega(activeMega)}
              onMouseLeave={scheduleCloseMega}
            />
          ) : null}
        </div>
      </header>

      {/* Mobile Navigation Drawer */}
      {mobileOpen ? (
        <div
          className="fixed inset-0 z-50 lg:hidden flex"
          role="dialog"
          aria-modal="true"
          aria-label="Mobile menu"
        >
          <div
            className="fixed inset-0 bg-[#111111]/60"
            onClick={() => setMobileOpen(false)}
          />
          <div className="relative z-10 w-[85vw] max-w-xs h-full bg-[#FFFDF5] border-r-[3px] border-[#111111] flex flex-col overflow-y-auto">
            <div className="flex items-center justify-between px-4 h-16 bg-[#D4FF3F] border-b-[3px] border-[#111111]">
              <Logo className="text-2xl" />
              <button
                type="button"
                onClick={() => setMobileOpen(false)}
                aria-label="Close navigation menu"
                className="flex items-center justify-center w-10 h-10 bg-[#FFFFFF] border-2 border-[#111111] rounded-[4px]"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <nav className="flex-1 p-4 space-y-2">
              {NAV_LINKS.map((link) => {
                const isExpanded = link.mega && mobileDeptOpen === link.mega;
                const cats = navData?.categories || [];
                const counts = link.mega
                  ? navData?.countsByGender?.[link.mega] || {}
                  : {};
                return (
                  <div key={link.href} className="space-y-1.5">
                    <div className="flex items-stretch gap-1.5">
                      <Link
                        href={link.href}
                        className={cn(
                          "flex-1 flex items-center justify-between px-4 py-3 font-bold uppercase text-sm border-2 border-[#111111] rounded-[4px] shadow-[3px_3px_0px_#111111]",
                          link.highlight ? "bg-[#D4FF3F]" : "bg-[#FFFFFF]"
                        )}
                      >
                        <span>{link.label}</span>
                        {!link.mega ? <ChevronRight className="w-4 h-4" /> : null}
                      </Link>
                      {link.mega ? (
                        <button
                          type="button"
                          onClick={() =>
                            setMobileDeptOpen(isExpanded ? null : link.mega)
                          }
                          aria-label={`Expand ${link.label} categories`}
                          aria-expanded={isExpanded}
                          className={cn(
                            "w-12 flex items-center justify-center border-2 border-[#111111] rounded-[4px] shadow-[3px_3px_0px_#111111] cursor-pointer",
                            isExpanded ? "bg-[#D4FF3F]" : "bg-[#FFFFFF]"
                          )}
                        >
                          <ChevronDown
                            className={cn(
                              "w-4 h-4 transition-transform",
                              isExpanded && "rotate-180"
                            )}
                          />
                        </button>
                      ) : null}
                    </div>

                    {isExpanded ? (
                      <div className="ml-2 p-2.5 bg-[#FFFFFF] border-2 border-[#111111] rounded-[4px] space-y-2">
                        <div className="grid grid-cols-1 gap-1">
                          {(cats.length > 0
                            ? cats
                            : (DEFAULT_DEPT_GROUPS[link.mega] || []).flatMap(
                                (g) => g.items
                              )
                          ).map((c) => {
                            const count =
                              (c._id ? counts[c._id] : undefined) ??
                              navData?.countsBySlug?.[link.mega]?.[c.slug] ??
                              0;
                            return (
                              <Link
                                key={c._id || c.slug}
                                href={`/category/${c.slug}?gender=${link.mega}`}
                                className="flex items-center justify-between px-2.5 py-1.5 text-xs font-bold rounded-[3px] hover:bg-[#D4FF3F]"
                              >
                                <span>{c.name}</span>
                                <span
                                  className={cn(
                                    "font-mono text-[10px]",
                                    count > 0
                                      ? "font-bold text-[#111111]"
                                      : "text-[#888888]"
                                  )}
                                >
                                  {count}
                                </span>
                              </Link>
                            );
                          })}
                        </div>
                        <div className="pt-2 border-t border-dashed border-[#111111]/30 flex flex-wrap gap-1.5">
                          {[299, 499, 999].map((max) => (
                            <Link
                              key={max}
                              href={`/shop?gender=${link.mega}&maxPrice=${max}`}
                              className="px-2 py-1 bg-[#FFFDF5] border border-[#111111] font-mono text-[10px] font-bold uppercase"
                            >
                              Under ₹{max}
                            </Link>
                          ))}
                        </div>
                      </div>
                    ) : null}
                  </div>
                );
              })}

              <div className="pt-4 mt-4 border-t-2 border-dashed border-[#111111] space-y-2">
                <p className="font-mono text-[11px] font-bold uppercase text-[#555555] px-1">
                  Drifty Specials
                </p>
                {[
                  { href: "/roulette", label: "Drifty Roulette" },
                  { href: "/fit-finder", label: "Fit Finder" },
                  { href: "/steals", label: "Drifty Steals" },
                  { href: "/archive", label: "The Archive" },
                  { href: "/bundles", label: "Outfit Bundles" },
                  { href: "/sell-to-drifty", label: "Sell to Drifty" },
                ].map((item) => (
                  <Link
                    key={item.href}
                    href={item.href}
                    className="block px-3 py-2 font-mono text-xs font-bold uppercase hover:bg-[#B9A5FF] rounded-[4px]"
                  >
                    {item.label}
                  </Link>
                ))}
              </div>
            </nav>

            <div className="p-4 border-t-[3px] border-[#111111] bg-[#F3F0E2] space-y-2">
              <Link
                href={session?.user ? "/account" : "/login"}
                className="flex items-center justify-center gap-2 w-full min-h-[44px] bg-[#111111] text-[#D4FF3F] font-bold uppercase text-sm border-2 border-[#111111] rounded-[4px]"
              >
                <User className="w-4 h-4" />
                {session?.user ? "My Account" : "Sign In / Register"}
              </Link>
            </div>
          </div>
        </div>
      ) : null}

      <SearchModal open={searchOpen} onClose={() => setSearchOpen(false)} />
    </>
  );
}

