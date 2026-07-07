"use client";

import { useEffect, Suspense } from "react";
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
  designId?: string;
  templateId?: string;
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

const mockTemplates: Record<string, Record<string, unknown>> = {
  t1: {
    version: "6.9.1",
    objects: [
      { type: "i-text", left: 200, top: 300, width: 400, height: 50, fontSize: 36, fill: "#1e293b", fontFamily: "Georgia", text: "Your Name" },
      { type: "i-text", left: 200, top: 370, width: 300, height: 30, fontSize: 16, fill: "#64748b", fontFamily: "Arial", text: "Job Title • Company" },
      { type: "rect", left: 200, top: 420, width: 60, height: 2, fill: "#2563eb", rx: 1, ry: 1 },
      { type: "i-text", left: 200, top: 440, width: 400, height: 24, fontSize: 12, fill: "#94a3b8", fontFamily: "Arial", text: "Phone • Email • Website" },
    ],
    background: "#ffffff",
  },
  t2: {
    version: "6.9.1",
    objects: [
      { type: "rect", left: 0, top: 0, width: 85, height: 55, fill: "#1e3a5f", selectable: false, evented: false },
      { type: "i-text", left: 250, top: 280, width: 350, height: 40, fontSize: 28, fill: "#ffffff", fontFamily: "Arial", text: "Company Name" },
      { type: "i-text", left: 250, top: 330, width: 350, height: 24, fontSize: 14, fill: "#94a3b8", fontFamily: "Arial", text: "Your Name • Title" },
    ],
    background: "#ffffff",
  },
};

export function EditorClient({ product, qualityId, quantity, designId, templateId }: Props) {
  const router = useRouter();
  const addItem = useCartStore((s) => s.addItem);
  const updateDesign = useCartStore((s) => s.updateDesign);
  const isDirty = useCanvasStore((s) => s.isDirty);
  const canvasJson = useCanvasStore((s) => s.canvasJson);

  const quality =
    product.qualities.find((q) => q.id === qualityId) || product.qualities[0];

  const items = useCartStore((s) => s.items);

  useEffect(() => {
    const handler = (e: BeforeUnloadEvent) => {
      if (isDirty) {
        e.preventDefault();
        e.returnValue = "";
      }
    };
    window.addEventListener("beforeunload", handler);
    return () => window.removeEventListener("beforeunload", handler);
  }, [isDirty]);

  const savedDesign = designId
    ? items.find((item) => item.id === designId)?.designData ?? null
    : null;

  const initialJson =
    savedDesign ?? (templateId && mockTemplates[templateId]) ?? null;

  const handleDesignSave = (
    designData: Record<string, unknown>,
    designThumbnail: string
  ) => {
    if (designId) {
      updateDesign(designId, designData, designThumbnail);
    } else {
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
    }
    router.push("/cart");
  };

  return (
    <div className="flex flex-1 overflow-hidden">
      <Suspense fallback={<LoadingFallback />}>
        <CanvasWrapper
          width={product.width}
          height={product.height}
          unit={product.unit}
          onDesignSave={handleDesignSave}
          initialJson={initialJson as Record<string, unknown> | null}
        />
      </Suspense>
    </div>
  );
}
