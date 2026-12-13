"use client";
// Giỏ hàng dùng cart của Medusa. Trình duyệt chỉ lưu cart_id; nội dung, giá, tổng tiền lấy từ backend.
import { create } from "zustand";
import { persist } from "zustand/middleware";
import { useSyncExternalStore } from "react";
import type { HttpTypes } from "@medusajs/types";
import { sdk } from "@/lib/medusa";

export type Cart = HttpTypes.StoreCart;

interface AddInput {
  variantId: string;
  quantity?: number;
  /** Tên hiển thị trong thông báo. */
  label: string;
  metadata?: Record<string, unknown>;
}

interface CartStore {
  cartId: string | null;
  cart: Cart | null;
  regionId: string | null;
  busy: boolean;
  open: boolean;
  toast: string | null;
  hydrate: () => Promise<void>;
  add: (input: AddInput) => Promise<void>;
  setQty: (lineId: string, qty: number) => Promise<void>;
  refresh: () => Promise<Cart | null>;
  reset: () => void;
  setOpen: (open: boolean) => void;
  notify: (msg: string) => void;
}

let toastTimer: ReturnType<typeof setTimeout> | undefined;
let hydrating: Promise<void> | null = null;

async function regionId(get: () => CartStore, set: (p: Partial<CartStore>) => void) {
  if (get().regionId) return get().regionId!;
  const { regions } = await sdk.store.region.list({ fields: "id,*countries" });
  const r = regions.find((x) => x.countries?.some((c) => c.iso_2 === "vn")) ?? regions[0];
  set({ regionId: r.id });
  return r.id;
}

export const useCart = create<CartStore>()(
  persist(
    (set, get) => ({
      cartId: null,
      cart: null,
      regionId: null,
      busy: false,
      open: false,
      toast: null,

      hydrate: () => {
        if (hydrating) return hydrating;
        hydrating = (async () => {
          if (get().cartId && !get().cart) await get().refresh();
        })().finally(() => { hydrating = null; });
        return hydrating;
      },

      refresh: async () => {
        const id = get().cartId;
        if (!id) return null;
        try {
          const { cart } = await sdk.store.cart.retrieve(id);
          if (cart.completed_at) { set({ cartId: null, cart: null }); return null; }
          set({ cart });
          return cart;
        } catch {
          set({ cartId: null, cart: null }); // giỏ đã bị xoá hoặc đã thành đơn
          return null;
        }
      },

      add: async ({ variantId, quantity = 1, label, metadata }) => {
        set({ busy: true });
        try {
          let id = get().cartId;
          if (!id) {
            const { cart } = await sdk.store.cart.create({ region_id: await regionId(get, set) });
            id = cart.id;
            set({ cartId: id, cart });
          }
          const { cart } = await sdk.store.cart.createLineItem(id, { variant_id: variantId, quantity, metadata });
          set({ cart, open: true });
          get().notify(`Đã thêm: ${label}`);
        } catch (e) {
          get().notify(e instanceof Error ? `Không thêm được: ${e.message}` : "Không thêm được vào giỏ");
        } finally {
          set({ busy: false });
        }
      },

      setQty: async (lineId, qty) => {
        const id = get().cartId;
        if (!id) return;
        set({ busy: true });
        try {
          if (qty <= 0) {
            await sdk.store.cart.deleteLineItem(id, lineId);
            await get().refresh();
          } else {
            const { cart } = await sdk.store.cart.updateLineItem(id, lineId, { quantity: Math.min(99, qty) });
            set({ cart });
          }
        } catch (e) {
          get().notify(e instanceof Error ? e.message : "Không cập nhật được giỏ hàng");
        } finally {
          set({ busy: false });
        }
      },

      reset: () => set({ cartId: null, cart: null }),
      setOpen: (open) => set({ open }),
      notify: (msg) => {
        clearTimeout(toastTimer);
        set({ toast: msg });
        toastTimer = setTimeout(() => set({ toast: null }), 2400);
      },
    }),
    { name: "alpha-cart-id", partialize: (s) => ({ cartId: s.cartId, regionId: s.regionId }) },
  ),
);

export const cartCount = (cart: Cart | null) => (cart?.items ?? []).reduce((n, i) => n + i.quantity, 0);

/** Dòng mô tả biến thể, kèm mức rang của túi tự thiết kế nếu có. */
export const lineVariant = (i: HttpTypes.StoreCartLineItem) => {
  const roast = (i.metadata as Record<string, unknown> | null)?.roast_name;
  return [i.variant_title?.replaceAll(" / ", " · "), roast].filter(Boolean).join(" · ");
};

const noopSubscribe = () => () => {};
export function useMounted() {
  return useSyncExternalStore(noopSubscribe, () => true, () => false);
}
