"use client";

import { create } from "zustand";
import { persist, createJSONStorage } from "zustand/middleware";

export const useWishlistStore = create(
  persist(
    (set, get) => ({
      items: [], // [{ productId, slug, name, brand, imageUrl, sellingPricePaise, labelSize, condition }]
      recentSearches: [],
      recentlyViewed: [],

      toggleWishlist: (item) => {
        const exists = get().items.some((i) => i.productId === item.productId);
        set((state) => ({
          items: exists
            ? state.items.filter((i) => i.productId !== item.productId)
            : [item, ...state.items],
        }));
        return !exists;
      },

      isWishlisted: (productId) =>
        get().items.some((i) => i.productId === productId),

      removeItem: (productId) =>
        set((state) => ({
          items: state.items.filter((i) => i.productId !== productId),
        })),

      setItems: (items) => set({ items }),

      addRecentSearch: (query) => {
        const clean = String(query || "").trim();
        if (!clean || clean.length < 2) return;
        set((state) => ({
          recentSearches: [
            clean,
            ...state.recentSearches.filter(
              (q) => q.toLowerCase() !== clean.toLowerCase()
            ),
          ].slice(0, 8),
        }));
      },

      addRecentlyViewed: (item) => {
        if (!item?.productId) return;
        set((state) => ({
          recentlyViewed: [
            item,
            ...state.recentlyViewed.filter((i) => i.productId !== item.productId),
          ].slice(0, 12),
        }));
      },
    }),
    {
      name: "drifty-wishlist-v1",
      storage: createJSONStorage(() => localStorage),
    }
  )
);

