import { create } from "zustand";
import { persist } from "zustand/middleware";

export interface CartItem {
  id: string;
  productId: string;
  productName: string;
  productSlug: string;
  qualityId: string;
  qualityName: string;
  unitPrice: number;
  quantity: number;
  subtotal: number;
  minQty?: number;
  designData?: Record<string, unknown> | null;
  designThumbnail?: string | null;
}

interface CartState {
  items: CartItem[];
  addItem: (item: CartItem) => void;
  removeItem: (id: string) => void;
  updateQuantity: (id: string, quantity: number) => void;
  updateDesign: (id: string, designData: Record<string, unknown>, designThumbnail: string) => void;
  clearCart: () => void;
  getTotal: () => number;
  getItemCount: () => number;
}

function designHash(item: CartItem): string {
  return item.designData
    ? JSON.stringify(item.designData)
    : `${item.productId}-${item.qualityId}`;
}

export const useCartStore = create<CartState>()(
  persist(
    (set, get) => ({
      items: [],

      addItem: (item) =>
        set((state) => {
          const key = designHash(item);
          const existing = state.items.find((i) => designHash(i) === key);
          if (existing) {
            return {
              items: state.items.map((i) =>
                i.id === existing.id
                  ? {
                      ...i,
                      quantity: i.quantity + item.quantity,
                      subtotal: (i.quantity + item.quantity) * item.unitPrice,
                    }
                  : i
              ),
            };
          }
          return { items: [...state.items, { ...item, minQty: item.minQty ?? 1 }] };
        }),

      removeItem: (id) =>
        set((state) => ({
          items: state.items.filter((i) => i.id !== id),
        })),

      updateQuantity: (id, quantity) =>
        set((state) => ({
          items: state.items.map((i) =>
            i.id === id
              ? { ...i, quantity, subtotal: quantity * i.unitPrice }
              : i
          ),
        })),

      updateDesign: (id, designData, designThumbnail) =>
        set((state) => ({
          items: state.items.map((i) =>
            i.id === id
              ? { ...i, designData, designThumbnail }
              : i
          ),
        })),

      clearCart: () => set({ items: [] }),

      getTotal: () => {
        const { items } = get();
        return items.reduce((sum, item) => sum + item.subtotal, 0);
      },

      getItemCount: () => {
        const { items } = get();
        return items.reduce((count, item) => count + item.quantity, 0);
      },
    }),
    { name: "craftjet-cart" }
  )
);
