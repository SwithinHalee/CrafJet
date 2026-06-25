"use client";

import { useState, useCallback } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Minus, Plus, ShoppingCart, Sparkles } from "lucide-react";
import { useCartStore } from "@/stores/cart-store";

interface Quality {
  id: string;
  name: string;
  type: string;
  price: number;
  minQty: number;
}

interface ProductData {
  id: string;
  name: string;
  slug: string;
  description: string;
  category: string;
  basePrice: number;
  width: number;
  height: number;
  unit: string;
  qualities: Quality[];
}

export function ProductDetailClient({
  product,
}: {
  product: ProductData;
}) {
  const router = useRouter();
  const addItem = useCartStore((s) => s.addItem);
  const [selectedQuality, setSelectedQuality] = useState(product.qualities[0]);
  const [quantity, setQuantity] = useState(selectedQuality?.minQty || 1);
  const [added, setAdded] = useState(false);

  const handleQualityChange = useCallback(
    (quality: Quality) => {
      setSelectedQuality(quality);
      setQuantity((prev) => Math.max(prev, quality.minQty));
    },
    []
  );

  const handleQuantityChange = useCallback(
    (delta: number) => {
      setQuantity((prev) =>
        Math.max(selectedQuality.minQty, prev + delta)
      );
    },
    [selectedQuality.minQty]
  );

  const handleAddToCart = useCallback(() => {
    addItem({
      id: `cart-${Date.now()}`,
      productId: product.id,
      productName: product.name,
      productSlug: product.slug,
      qualityId: selectedQuality.id,
      qualityName: selectedQuality.name,
      unitPrice: selectedQuality.price,
      quantity,
      subtotal: selectedQuality.price * quantity,
    });
    setAdded(true);
    setTimeout(() => setAdded(false), 2000);
  }, [addItem, product, selectedQuality, quantity]);

  const totalPrice = (selectedQuality?.price || 0) * quantity;

  return (
    <div className="grid gap-10 lg:grid-cols-2">
      <div className="flex items-center justify-center rounded-xl bg-muted p-12">
        <div className="flex h-64 w-64 items-center justify-center rounded-lg border-2 border-dashed border-border text-muted-foreground">
          <span className="text-sm">Product Preview</span>
        </div>
      </div>

      <div className="flex flex-col gap-6">
        <div>
          <p className="text-sm text-muted-foreground uppercase tracking-wide">
            {product.category.replace("_", " ")}
          </p>
          <h1 className="mt-1 text-3xl font-bold">{product.name}</h1>
          <p className="mt-2 text-muted-foreground">{product.description}</p>
          <p className="mt-1 text-sm text-muted-foreground">
            Size: {product.width} x {product.height} {product.unit}
          </p>
        </div>

        <div>
          <h3 className="text-sm font-medium">Material Quality</h3>
          <div className="mt-2 grid gap-2 sm:grid-cols-3">
            {product.qualities.map((q) => (
              <button
                key={q.id}
                onClick={() => handleQualityChange(q)}
                className={`rounded-lg border px-4 py-3 text-left transition-colors ${
                  selectedQuality.id === q.id
                    ? "border-primary bg-primary/5 ring-1 ring-primary"
                    : "hover:border-primary/50"
                }`}
              >
                <p className="text-sm font-medium">{q.name}</p>
                <p className="mt-1 text-lg font-bold">
                  ${q.price.toFixed(2)}
                </p>
                <p className="text-xs text-muted-foreground">
                  Min: {q.minQty}
                </p>
              </button>
            ))}
          </div>
        </div>

        <div>
          <h3 className="text-sm font-medium">Quantity</h3>
          <div className="mt-2 flex items-center gap-3">
            <button
              onClick={() => handleQuantityChange(-1)}
              disabled={quantity <= selectedQuality.minQty}
              className="flex h-10 w-10 items-center justify-center rounded-lg border transition-colors hover:bg-muted disabled:opacity-40"
            >
              <Minus className="h-4 w-4" />
            </button>
            <span className="w-16 text-center text-lg font-semibold">
              {quantity}
            </span>
            <button
              onClick={() => handleQuantityChange(1)}
              className="flex h-10 w-10 items-center justify-center rounded-lg border transition-colors hover:bg-muted"
            >
              <Plus className="h-4 w-4" />
            </button>
          </div>
        </div>

        <div className="border-t pt-4">
          <div className="flex items-baseline justify-between">
            <span className="text-lg font-semibold">Total</span>
            <span className="text-2xl font-bold">
              ${totalPrice.toFixed(2)}
            </span>
          </div>
        </div>

        <div className="flex gap-3">
          <button
            onClick={() => router.push(`/editor/${product.slug}`)}
            className="flex flex-1 items-center justify-center gap-2 rounded-lg bg-primary px-6 py-3 font-medium text-primary-foreground transition-opacity hover:opacity-90"
          >
            <Sparkles className="h-5 w-5" /> Customize
          </button>
          <button
            onClick={handleAddToCart}
            className={`flex items-center justify-center gap-2 rounded-lg border px-6 py-3 font-medium transition-colors ${
              added
                ? "border-green-500 bg-green-50 text-green-700"
                : "hover:bg-muted"
            }`}
          >
            <ShoppingCart className="h-5 w-5" />
            {added ? "Added!" : "Add to Cart"}
          </button>
        </div>
      </div>
    </div>
  );
}
