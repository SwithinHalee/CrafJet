import { notFound } from "next/navigation";
import { EditorClient } from "./editor-client";
import { ArrowLeft } from "lucide-react";
import Link from "next/link";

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

const products: Record<string, ProductInfo> = {
  "business-cards": {
    id: "1", name: "Business Cards", slug: "business-cards",
    description: "Premium business cards.", category: "BUSINESS_CARD",
    basePrice: 25, width: 85, height: 55, unit: "mm",
  },
  "roll-up-banners": {
    id: "2", name: "Roll-Up Banners", slug: "roll-up-banners",
    description: "Retractable banners.", category: "BANNER",
    basePrice: 45, width: 850, height: 2000, unit: "mm",
  },
  "custom-t-shirts": {
    id: "3", name: "Custom T-Shirts", slug: "custom-t-shirts",
    description: "Custom printed t-shirts.", category: "T_SHIRT",
    basePrice: 29.99, width: 300, height: 400, unit: "mm",
  },
  flyers: {
    id: "4", name: "Flyers", slug: "flyers",
    description: "Promotional flyers.", category: "FLYER",
    basePrice: 15, width: 210, height: 297, unit: "mm",
  },
  posters: {
    id: "5", name: "Posters", slug: "posters",
    description: "High-res posters.", category: "POSTER",
    basePrice: 20, width: 594, height: 841, unit: "mm",
  },
  stickers: {
    id: "6", name: "Stickers", slug: "stickers",
    description: "Vinyl stickers.", category: "STICKER",
    basePrice: 10, width: 100, height: 100, unit: "mm",
  },
};

export default async function EditorPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const product = products[slug];

  if (!product) notFound();

  return (
    <div className="flex h-screen flex-col">
      <div className="flex items-center gap-4 border-b px-4 py-2">
        <Link
          href={`/products/${slug}`}
          className="flex items-center gap-1 text-sm text-muted-foreground hover:text-foreground"
        >
          <ArrowLeft className="h-4 w-4" /> Back
        </Link>
        <h1 className="text-sm font-medium">
          Editing: {product.name}
        </h1>
        <span className="text-xs text-muted-foreground">
          ({product.width} x {product.height} {product.unit})
        </span>
      </div>
      <EditorClient product={product} />
    </div>
  );
}
