"use client";

import { useState, useEffect } from "react";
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
  Sparkles,
} from "lucide-react";
import { Logo } from "@/components/ui/Misc";
import { useCartStore } from "@/store/cart-store";
import { useWishlistStore } from "@/store/wishlist-store";
import SearchModal from "@/components/storefront/SearchModal";
import { cn } from "@/utils/helpers";

const NAV_LINKS = [
  { href: "/shop", label: "Shop" },
  { href: "/men", label: "Men" },
  { href: "/women", label: "Women" },
  { href: "/unisex", label: "Unisex" },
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
  }, [announcements]);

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
        <div className="border-b-[3px] border-[#111111] bg-[#FFFDF5]">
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
                return (
                  <Link
                    key={link.href}
                    href={link.href}
                    className={cn(
                      "px-3 py-1.5 font-mono text-xs font-bold uppercase tracking-wider rounded-[4px] border-2 transition-colors whitespace-nowrap",
                      active
                        ? "bg-[#111111] text-[#D4FF3F] border-[#111111]"
                        : link.highlight
                        ? "bg-[#D4FF3F] text-[#111111] border-[#111111] shadow-[2px_2px_0px_#111111] hover:bg-[#c5f02f]"
                        : "border-transparent text-[#111111] hover:border-[#111111] hover:bg-[#FFFFFF]"
                    )}
                  >
                    {link.label}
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
              {NAV_LINKS.map((link) => (
                <Link
                  key={link.href}
                  href={link.href}
                  className={cn(
                    "flex items-center justify-between px-4 py-3 font-bold uppercase text-sm border-2 border-[#111111] rounded-[4px] shadow-[3px_3px_0px_#111111]",
                    link.highlight ? "bg-[#D4FF3F]" : "bg-[#FFFFFF]"
                  )}
                >
                  <span>{link.label}</span>
                  <ChevronRight className="w-4 h-4" />
                </Link>
              ))}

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

