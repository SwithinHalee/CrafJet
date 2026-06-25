import { notFound } from "next/navigation";
import Link from "next/link";
import { ArrowLeft } from "lucide-react";
import { ProductDetailClient } from "./client";

const products: Record<string, {
  id: string;
  name: string;
  slug: string;
  description: string;
  category: string;
  basePrice: number;
  width: number;
  height: number;
  unit: string;
  qualities: { id: string; name: string; type: string; price: number; minQty: number }[];
}> = {
  "business-cards": {
    id: "1",
    name: "Business Cards",
    slug: "business-cards",
    description:
      "Make a lasting impression with premium business cards. Choose from various paper stocks and finishes.",
    category: "BUSINESS_CARD",
    basePrice: 25,
    width: 85,
    height: 55,
    unit: "mm",
    qualities: [
      { id: "q1", name: "Standard 350gsm", type: "STANDARD", price: 25, minQty: 50 },
      { id: "q2", name: "Premium 400gsm Matte", type: "PREMIUM", price: 35, minQty: 50 },
      { id: "q3", name: "Deluxe 450gsm Glossy", type: "DELUXE", price: 50, minQty: 100 },
    ],
  },
  "roll-up-banners": {
    id: "2",
    name: "Roll-Up Banners",
    slug: "roll-up-banners",
    description:
      "Retractable banners perfect for trade shows, retail, and events. Vibrant full-color printing.",
    category: "BANNER",
    basePrice: 45,
    width: 850,
    height: 2000,
    unit: "mm",
    qualities: [
      { id: "q4", name: "Standard Vinyl", type: "STANDARD", price: 45, minQty: 1 },
      { id: "q5", name: "Premium Fabric", type: "PREMIUM", price: 65, minQty: 1 },
    ],
  },
  "custom-t-shirts": {
    id: "3",
    name: "Custom T-Shirts",
    slug: "custom-t-shirts",
    description:
      "Soft, durable fabric with your custom design printed to order. Available in multiple sizes and colors.",
    category: "T_SHIRT",
    basePrice: 29.99,
    width: 300,
    height: 400,
    unit: "mm",
    qualities: [
      { id: "q6", name: "Standard Print", type: "STANDARD", price: 29.99, minQty: 10 },
      { id: "q7", name: "Premium DTG Print", type: "PREMIUM", price: 39.99, minQty: 10 },
      { id: "q8", name: "Deluxe Embroidery", type: "DELUXE", price: 54.99, minQty: 20 },
    ],
  },
  flyers: {
    id: "4",
    name: "Flyers",
    slug: "flyers",
    description:
      "Eye-catching flyers for promotions and events. High-quality printing on premium paper.",
    category: "FLYER",
    basePrice: 15,
    width: 210,
    height: 297,
    unit: "mm",
    qualities: [
      { id: "q9", name: "Standard 130gsm", type: "STANDARD", price: 15, minQty: 100 },
      { id: "q10", name: "Premium 170gsm Gloss", type: "PREMIUM", price: 22, minQty: 100 },
    ],
  },
  posters: {
    id: "5",
    name: "Posters",
    slug: "posters",
    description:
      "High-resolution posters for indoor and outdoor use. Vibrant colors and sharp detail.",
    category: "POSTER",
    basePrice: 20,
    width: 594,
    height: 841,
    unit: "mm",
    qualities: [
      { id: "q11", name: "Standard Poster Paper", type: "STANDARD", price: 20, minQty: 1 },
      { id: "q12", name: "Premium Photo Gloss", type: "PREMIUM", price: 35, minQty: 1 },
    ],
  },
  stickers: {
    id: "6",
    name: "Stickers",
    slug: "stickers",
    description:
      "Vinyl stickers and decals in any shape or size. Weather-resistant and durable.",
    category: "STICKER",
    basePrice: 10,
    width: 100,
    height: 100,
    unit: "mm",
    qualities: [
      { id: "q13", name: "Standard Vinyl", type: "STANDARD", price: 10, minQty: 50 },
      { id: "q14", name: "Premium Glossy Vinyl", type: "PREMIUM", price: 15, minQty: 50 },
      { id: "q15", name: "Deluxe Holographic", type: "DELUXE", price: 22, minQty: 100 },
    ],
  },
};

export default async function ProductDetailPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const product = products[slug];

  if (!product) {
    notFound();
  }

  return (
    <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
      <Link
        href="/products"
        className="mb-6 inline-flex items-center gap-1 text-sm text-muted-foreground transition-colors hover:text-foreground"
      >
        <ArrowLeft className="h-4 w-4" /> Back to Products
      </Link>

      <ProductDetailClient product={product} />
    </div>
  );
}
