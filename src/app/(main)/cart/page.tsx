"use client";

import Link from "next/link";
import { Trash2, ShoppingBag, ArrowLeft, Plus, Minus, Pencil } from "lucide-react";
import { useCartStore } from "@/stores/cart-store";

export default function CartPage() {
  const { items, removeItem, updateQuantity, getTotal } = useCartStore();

  if (items.length === 0) {
    return (
      <div className="mx-auto max-w-3xl px-4 py-24 text-center">
        <ShoppingBag className="mx-auto h-16 w-16 text-muted-foreground" />
        <h1 className="mt-6 text-2xl font-bold">Your cart is empty</h1>
        <p className="mt-2 text-muted-foreground">
          Browse our products and start designing.
        </p>
        <Link
          href="/products"
          className="mt-6 inline-flex items-center gap-2 rounded-full bg-primary px-6 py-3 text-sm font-medium text-primary-foreground"
        >
          Browse Products
        </Link>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-3xl px-4 py-12 sm:px-6 lg:px-8">
      <h1 className="text-2xl font-bold">Shopping Cart</h1>
      <p className="mt-1 text-muted-foreground">
        {items.reduce((sum, i) => sum + i.quantity, 0)} items in your cart
      </p>

      <div className="mt-8 space-y-4">
        {items.map((item) => (
          <div
            key={item.id}
            className="flex items-center gap-4 rounded-xl border p-4"
          >
            <div className="flex h-20 w-20 flex-shrink-0 items-center justify-center overflow-hidden rounded-lg bg-muted text-xs text-muted-foreground">
              {item.designThumbnail ? (
                <img
                  src={item.designThumbnail}
                  alt={item.productName}
                  className="h-full w-full object-contain"
                />
              ) : (
                "Preview"
              )}
            </div>

            <div className="flex-1">
              <Link
                href={`/products/${item.productSlug}`}
                className="font-medium hover:text-primary"
              >
                {item.productName}
              </Link>
              <p className="text-sm text-muted-foreground">
                {item.qualityName}
              </p>
              <p className="text-sm font-semibold">
                ${item.unitPrice.toFixed(2)} each
              </p>
              {item.designData && (
                <Link
                  href={`/editor/${item.productSlug}?designId=${item.id}`}
                  className="mt-1 inline-flex items-center gap-1 text-xs text-primary hover:underline"
                >
                  <Pencil className="h-3 w-3" /> Edit Design
                </Link>
              )}
            </div>

            <div className="flex items-center gap-2">
              <button
                onClick={() => updateQuantity(item.id, item.quantity - 1)}
                disabled={item.quantity <= (item.minQty ?? 1)}
                className="flex h-8 w-8 items-center justify-center rounded border hover:bg-muted disabled:opacity-40"
              >
                <Minus className="h-3 w-3" />
              </button>
              <span className="w-8 text-center text-sm font-medium">
                {item.quantity}
              </span>
              <button
                onClick={() => updateQuantity(item.id, item.quantity + 1)}
                className="flex h-8 w-8 items-center justify-center rounded border hover:bg-muted"
              >
                <Plus className="h-3 w-3" />
              </button>
            </div>

            <p className="w-24 text-right font-semibold">
              ${item.subtotal.toFixed(2)}
            </p>

            <button
              onClick={() => removeItem(item.id)}
              className="flex h-8 w-8 items-center justify-center rounded text-muted-foreground hover:text-red-600"
            >
              <Trash2 className="h-4 w-4" />
            </button>
          </div>
        ))}
      </div>

      <div className="mt-8 border-t pt-6">
        <div className="flex items-center justify-between text-xl font-bold">
          <span>Total</span>
          <span>${getTotal().toFixed(2)}</span>
        </div>
        <div className="mt-6 flex gap-3">
          <Link
            href="/products"
            className="flex items-center gap-2 rounded-lg border px-6 py-3 font-medium hover:bg-muted"
          >
            <ArrowLeft className="h-4 w-4" /> Continue Shopping
          </Link>
          <Link
            href="/checkout"
            className="flex flex-1 items-center justify-center rounded-lg bg-primary px-6 py-3 font-medium text-primary-foreground"
          >
            Proceed to Checkout
          </Link>
        </div>
      </div>
    </div>
  );
}
