"use client";

import { create } from "zustand";
import { persist, createJSONStorage } from "zustand/middleware";

function getGuestToken() {
  if (typeof window === "undefined") return "";
  let token = window.localStorage.getItem("drifty_guest_token");
  if (!token) {
    token = "gst_" + Math.random().toString(36).slice(2) + Date.now().toString(36);
    window.localStorage.setItem("drifty_guest_token", token);
  }
  return token;
}

export const useCartStore = create(
  persist(
    (set, get) => ({
      items: [], // [{ productId, slug, name, brand, imageUrl, labelSize, condition, sellingPricePaise, originalPricePaise, quantity, maxQuantity, isOneOfOne }]
      savedForLater: [],
      couponCode: "",
      isOpen: false,
      guestToken: "",

      openCart: () => set({ isOpen: true }),
      closeCart: () => set({ isOpen: false }),
      toggleCart: () => set((s) => ({ isOpen: !s.isOpen })),
      ensureGuestToken: () => {
        const current = get().guestToken;
        if (current) return current;
        const token = getGuestToken();
        set({ guestToken: token });
        return token;
      },

      addItem: (item, openDrawer = true) => {
        set((state) => {
          const existingIdx = state.items.findIndex(
            (i) => i.productId === item.productId
          );
          const maxQty = item.maxQuantity ?? (item.isOneOfOne ? 1 : 10);
          let nextItems;
          if (existingIdx >= 0) {
            const current = state.items[existingIdx];
            const nextQty = Math.min(maxQty, current.quantity + (item.quantity || 1));
            nextItems = [...state.items];
            nextItems[existingIdx] = { ...current, quantity: nextQty };
          } else {
            nextItems = [
              ...state.items,
              {
                ...item,
                quantity: Math.min(maxQty, item.quantity || 1),
                maxQuantity: maxQty,
              },
            ];
          }
          return {
            items: nextItems,
            savedForLater: state.savedForLater.filter(
              (s) => s.productId !== item.productId
            ),
            isOpen: openDrawer ? true : state.isOpen,
          };
        });
      },

      removeItem: (productId) =>
        set((state) => ({
          items: state.items.filter((i) => i.productId !== productId),
        })),

      updateQuantity: (productId, quantity) =>
        set((state) => ({
          items: state.items.map((i) =>
            i.productId === productId
              ? {
                  ...i,
                  quantity: Math.max(1, Math.min(i.maxQuantity || 1, quantity)),
                }
              : i
          ),
        })),

      saveForLater: (productId) =>
        set((state) => {
          const item = state.items.find((i) => i.productId === productId);
          if (!item) return state;
          return {
            items: state.items.filter((i) => i.productId !== productId),
            savedForLater: [
              ...state.savedForLater.filter((s) => s.productId !== productId),
              item,
            ],
          };
        }),

      moveToCart: (productId) =>
        set((state) => {
          const item = state.savedForLater.find((i) => i.productId === productId);
          if (!item) return state;
          return {
            savedForLater: state.savedForLater.filter(
              (s) => s.productId !== productId
            ),
            items: [
              ...state.items.filter((i) => i.productId !== productId),
              item,
            ],
          };
        }),

      setCouponCode: (code) => set({ couponCode: String(code || "").toUpperCase() }),

      clearCart: () => set({ items: [], couponCode: "" }),

      setItems: (items) => set({ items }),

      subtotalPaise: () =>
        get().items.reduce(
          (sum, i) => sum + (Number(i.sellingPricePaise) || 0) * (Number(i.quantity) || 1),
          0
        ),

      itemCount: () =>
        get().items.reduce((sum, i) => sum + (Number(i.quantity) || 1), 0),
    }),
    {
      name: "drifty-cart-v1",
      storage: createJSONStorage(() => localStorage),
      partialize: (state) => ({
        items: state.items,
        savedForLater: state.savedForLater,
        couponCode: state.couponCode,
        guestToken: state.guestToken,
      }),
    }
  )
);

