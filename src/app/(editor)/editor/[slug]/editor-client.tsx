"use client";

import dynamic from "next/dynamic";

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
  return (
    <CanvasWrapper
      width={product.width}
      height={product.height}
      unit={product.unit}
    />
  );
}
