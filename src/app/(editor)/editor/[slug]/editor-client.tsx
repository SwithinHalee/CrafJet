"use client";

import { useEffect, useRef, Suspense } from "react";
import dynamic from "next/dynamic";
import { useRouter } from "next/navigation";
import { useCartStore } from "@/stores/cart-store";
import { useCanvasStore } from "@/stores/canvas-store";
import type { ProductData } from "@/lib/products";

const CanvasWrapper = dynamic(
  () => import("@/components/editor/Canvas").then((m) => m.CanvasWrapper),
  { ssr: false }
);

interface Props {
  product: ProductData;
  qualityId: string;
  quantity: number;
}

function LoadingFallback() {
  return (
    <div className="flex flex-1 items-center justify-center bg-zinc-100">
      <div className="flex flex-col items-center gap-3">
        <div className="h-8 w-8 animate-spin rounded-full border-4 border-primary border-t-transparent" />
        <p className="text-sm text-muted-foreground">Loading editor...</p>
      </div>
    </div>
  );
}

export function EditorClient({ product, qualityId, quantity }: Props) {
  const router = useRouter();
  const addItem = useCartStore((s) => s.addItem);
  const isDirty = useCanvasStore((s) => s.isDirty);
  const hasPrompted = useRef(false);

  const quality =
    product.qualities.find((q) => q.id === qualityId) || product.qualities[0];

  useEffect(() => {
    const handler = (e: BeforeUnloadEvent) => {
      if (isDirty) {
        e.preventDefault();
      }
    };
    window.addEventListener("beforeunload", handler);
    return () => window.removeEventListener("beforeunload", handler);
  }, [isDirty]);

  useEffect(() => {
    if (!hasPrompted.current) {
      hasPrompted.current = true;
      return;
    }
    const handler = (e: BeforeUnloadEvent) => {
      if (isDirty) {
        e.preventDefault();
        e.returnValue = "";
      }
    };
    window.addEventListener("beforeunload", handler);
    return () => window.removeEventListener("beforeunload", handler);
  }, [isDirty]);

  const handleDesignSave = (
    designData: Record<string, unknown>,
    designThumbnail: string
  ) => {
    addItem({
      id: crypto.randomUUID(),
      productId: product.id,
      productName: product.name,
      productSlug: product.slug,
      qualityId: quality.id,
      qualityName: quality.name,
      unitPrice: quality.price,
      quantity,
      subtotal: quality.price * quantity,
      designData,
      designThumbnail,
    });
    router.push("/cart");
  };

  return (
    <Suspense fallback={<LoadingFallback />}>
      <CanvasWrapper
        width={product.width}
        height={product.height}
        unit={product.unit}
        onDesignSave={handleDesignSave}
      />
    </Suspense>
  );
}
