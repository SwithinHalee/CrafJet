"use client";

import dynamic from "next/dynamic";
import { useRouter } from "next/navigation";
import { useCartStore } from "@/stores/cart-store";

const CanvasWrapper = dynamic(
  () => import("@/components/editor/Canvas").then((m) => m.CanvasWrapper),
  { ssr: false }
);

interface ProductInfo {
  id: string;
  name: string;
  slug: string;
  description: string;
  category: string;
  basePrice: number;
  width: number;
  height: number;
  unit: string;
}

export function EditorClient({
  product,
}: {
  product: ProductInfo;
}) {
  const router = useRouter();
  const addItem = useCartStore((s) => s.addItem);

  const handleDesignSave = (
    designData: Record<string, unknown>,
    designThumbnail: string
  ) => {
    addItem({
      id: `cart-${Date.now()}`,
      productId: product.id,
      productName: product.name,
      productSlug: product.slug,
      qualityId: "custom",
      qualityName: "Custom Design",
      unitPrice: product.basePrice,
      quantity: 1,
      subtotal: product.basePrice,
      designData,
      designThumbnail,
    });
    router.push("/cart");
  };

  return (
    <CanvasWrapper
      width={product.width}
      height={product.height}
      unit={product.unit}
      onDesignSave={handleDesignSave}
    />
  );
}
