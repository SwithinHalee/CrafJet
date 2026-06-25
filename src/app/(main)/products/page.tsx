import Link from "next/link";
import { Printer, Shirt, Image, FileText, StickyNote, Layout } from "lucide-react";
import type { ProductCategory } from "@/generated/prisma/enums";

const productIcons: Record<string, typeof Printer> = {
  BUSINESS_CARD: Printer,
  BANNER: Image,
  T_SHIRT: Shirt,
  FLYER: FileText,
  POSTER: Layout,
  STICKER: StickyNote,
};

const products = [
  {
    id: "1",
    name: "Business Cards",
    slug: "business-cards",
    description: "Premium quality business cards with multiple finish options.",
    category: "BUSINESS_CARD" as ProductCategory,
    basePrice: 25.0,
  },
  {
    id: "2",
    name: "Roll-Up Banners",
    slug: "roll-up-banners",
    description: "Retractable banners perfect for trade shows and events.",
    category: "BANNER" as ProductCategory,
    basePrice: 45.0,
  },
  {
    id: "3",
    name: "Custom T-Shirts",
    slug: "custom-t-shirts",
    description: "Soft, durable fabric with your custom design printed to order.",
    category: "T_SHIRT" as ProductCategory,
    basePrice: 29.99,
  },
  {
    id: "4",
    name: "Flyers",
    slug: "flyers",
    description: "Eye-catching flyers for promotions and events.",
    category: "FLYER" as ProductCategory,
    basePrice: 15.0,
  },
  {
    id: "5",
    name: "Posters",
    slug: "posters",
    description: "High-resolution posters for indoor and outdoor use.",
    category: "POSTER" as ProductCategory,
    basePrice: 20.0,
  },
  {
    id: "6",
    name: "Stickers",
    slug: "stickers",
    description: "Vinyl stickers and decals in any shape or size.",
    category: "STICKER" as ProductCategory,
    basePrice: 10.0,
  },
];

export default function ProductsPage() {
  return (
    <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
      <div className="mb-10 text-center">
        <h1 className="text-3xl font-bold">Our Products</h1>
        <p className="mt-2 text-muted-foreground">
          Browse our range of print products and start customizing.
        </p>
      </div>

      <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
        {products.map((product) => {
          const Icon = productIcons[product.category] || Printer;
          return (
            <Link
              key={product.id}
              href={`/products/${product.slug}`}
              className="group flex flex-col rounded-xl border p-6 transition-shadow hover:shadow-lg"
            >
              <div className="flex h-14 w-14 items-center justify-center rounded-lg bg-primary/10 text-primary">
                <Icon className="h-7 w-7" />
              </div>
              <h3 className="mt-4 text-lg font-semibold">{product.name}</h3>
              <p className="mt-1 flex-1 text-sm text-muted-foreground">
                {product.description}
              </p>
              <p className="mt-4 text-lg font-bold">
                From ${product.basePrice.toFixed(2)}
              </p>
            </Link>
          );
        })}
      </div>
    </div>
  );
}
