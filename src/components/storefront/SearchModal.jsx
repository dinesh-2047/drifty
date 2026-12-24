"use client";

import { useState, useEffect } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Search, X, Clock, ArrowUpRight } from "lucide-react";
import { useWishlistStore } from "@/store/wishlist-store";
import { formatINR } from "@/utils/currency";

export default function SearchModal({ open, onClose }) {
  const router = useRouter();
  const [query, setQuery] = useState("");
  const [results, setResults] = useState([]);
  const [loading, setLoading] = useState(false);

  const recentSearches = useWishlistStore((s) => s.recentSearches);
  const addRecentSearch = useWishlistStore((s) => s.addRecentSearch);

  useEffect(() => {
    if (!open) return;
    const onKey = (e) => {
      if (e.key === "Escape") onClose?.();
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [open, onClose]);

  useEffect(() => {
    if (!open || query.trim().length < 2) {
      setResults([]);
      return;
    }
    const timer = setTimeout(async () => {
      setLoading(true);
      try {
        const res = await fetch(
          `/api/products?q=${encodeURIComponent(query.trim())}&limit=6`
        );
        const json = await res.json();
        setResults(json?.data?.products || []);
      } catch {
        setResults([]);
      } finally {
        setLoading(false);
      }
    }, 250);
    return () => clearTimeout(timer);
  }, [query, open]);

  if (!open) return null;

  const submitSearch = (q) => {
    const clean = (q ?? query).trim();
    if (!clean) return;
    addRecentSearch(clean);
    onClose?.();
    router.push(`/search?q=${encodeURIComponent(clean)}`);
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-start justify-center pt-16 sm:pt-24 px-4 bg-[#111111]/65"
      role="dialog"
      aria-modal="true"
      aria-label="Search Drifty"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose?.();
      }}
    >
      <div className="w-full max-w-2xl bg-[#FFFDF5] border-[3px] border-[#111111] shadow-[8px_8px_0px_#111111] rounded-[6px] overflow-hidden">
        <form
          onSubmit={(e) => {
            e.preventDefault();
            submitSearch();
          }}
          className="flex items-center gap-3 px-4 py-3 bg-[#D4FF3F] border-b-[3px] border-[#111111]"
        >
          <Search className="w-5 h-5 shrink-0" />
          <input
            autoFocus
            type="search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search vintage jackets, baggy jeans, Nike, Y2K..."
            className="flex-1 bg-transparent text-[#111111] font-bold placeholder:text-[#111111]/60 focus:outline-none text-base"
          />
          <button
            type="button"
            onClick={onClose}
            aria-label="Close search"
            className="flex items-center justify-center w-9 h-9 bg-[#FFFFFF] border-2 border-[#111111] rounded-[4px] cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </form>

        <div className="p-5 max-h-[65vh] overflow-y-auto space-y-5">
          {query.trim().length >= 2 ? (
            <div>
              <p className="font-mono text-xs font-bold uppercase text-[#555555] mb-3">
                {loading ? "Searching racks..." : `Matches (${results.length})`}
              </p>
              {results.length > 0 ? (
                <div className="space-y-2">
                  {results.map((p) => (
                    <Link
                      key={p._id}
                      href={`/product/${p.slug}`}
                      onClick={() => {
                        addRecentSearch(query);
                        onClose?.();
                      }}
                      className="flex items-center gap-3 p-2 bg-[#FFFFFF] border-2 border-[#111111] rounded-[4px] hover:bg-[#D4FF3F] transition-colors"
                    >
                      <img
                        src={p.images?.[0]?.url || "/placeholder-garment.svg"}
                        alt={p.name}
                        className="w-12 h-14 object-cover border-2 border-[#111111] shrink-0"
                      />
                      <div className="flex-1 min-w-0">
                        <p className="font-bold text-sm truncate">{p.name}</p>
                        <p className="font-mono text-xs text-[#444444]">
                          {p.originalBrand} · Size {p.labelSize}
                        </p>
                      </div>
                      <span className="font-mono text-sm font-bold">
                        {formatINR(p.sellingPricePaise)}
                      </span>
                    </Link>
                  ))}
                  <button
                    type="button"
                    onClick={() => submitSearch()}
                    className="w-full py-2.5 mt-2 bg-[#111111] text-[#D4FF3F] font-mono text-xs font-bold uppercase rounded-[4px] flex items-center justify-center gap-1 cursor-pointer"
                  >
                    View all results for &quot;{query}&quot;
                    <ArrowUpRight className="w-3.5 h-3.5" />
                  </button>
                </div>
              ) : !loading ? (
                <p className="text-sm text-[#444444] py-4 text-center border-2 border-dashed border-[#111111]">
                  No exact matches yet — press Enter to browse full search.
                </p>
              ) : null}
            </div>
          ) : (
            <>
              {recentSearches.length > 0 ? (
                <div>
                  <p className="flex items-center gap-1.5 font-mono text-xs font-bold uppercase text-[#555555] mb-2.5">
                    <Clock className="w-3.5 h-3.5" /> Recent Searches
                  </p>
                  <div className="flex flex-wrap gap-2">
                    {recentSearches.map((term) => (
                      <button
                        key={term}
                        type="button"
                        onClick={() => submitSearch(term)}
                        className="px-3 py-1.5 bg-[#FFFFFF] border-2 border-[#111111] rounded-[4px] font-mono text-xs font-bold hover:bg-[#A6DDFF] cursor-pointer"
                      >
                        {term}
                      </button>
                    ))}
                  </div>
                </div>
              ) : null}

              {recentSearches.length === 0 ? (
                <p className="text-sm text-[#555555] py-4 text-center">
                  Start typing to search live products by name, brand, color, or SKU.
                </p>
              ) : null}
            </>
          )}
        </div>
      </div>
    </div>
  );
}

