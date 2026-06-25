import Link from "next/link";
import type { Metadata } from "next";
import {
  Printer,
  Shirt,
  Image,
  FileText,
  StickyNote,
  Layout,
} from "lucide-react";
import { productList } from "@/lib/products";

export const metadata: Metadata = {
  title: "Products - CraftJet",
  description: "Browse our range of print products and start customizing.",
};

const iconMap: Record<string, typeof Printer> = {
  BUSINESS_CARD: Printer,
  BANNER: Image,
  T_SHIRT: Shirt,
  FLYER: FileText,
  POSTER: Layout,
  STICKER: StickyNote,
};

export default async function ProductsPage({
  searchParams,
}: {
  searchParams: Promise<{ category?: string }>;
}) {
  const { category } = await searchParams;
  const filtered = category
    ? productList.filter((p) => p.category === category)
    : productList;

  return (
    <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
      <div className="mb-10 text-center">
        <h1 className="text-3xl font-bold">Our Products</h1>
        <p className="mt-2 text-muted-foreground">
          Browse our range of print products and start customizing.
        </p>
      </div>

      <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
        {filtered.map((product) => {
          const Icon = iconMap[product.category] || Printer;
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
