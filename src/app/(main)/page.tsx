import Link from "next/link";
import { ArrowRight, Printer, Shirt, Image, FileText, StickyNote, Layout } from "lucide-react";
import { productList } from "@/lib/products";

const iconMap: Record<string, typeof Printer> = {
  BUSINESS_CARD: Printer,
  BANNER: Image,
  T_SHIRT: Shirt,
  FLYER: FileText,
  POSTER: Layout,
  STICKER: StickyNote,
};

export default function Home() {
  return (
    <div className="flex flex-1 flex-col">
      <section className="flex flex-col items-center justify-center px-4 py-24 text-center">
        <h1 className="max-w-2xl text-4xl font-bold tracking-tight sm:text-5xl">
          Design & Print Your{" "}
          <span className="text-primary">Custom Products</span>
        </h1>
        <p className="mt-4 max-w-lg text-lg text-muted-foreground">
          Choose from our range of print products, customize with our online
          editor using text, images, and shapes — then get high-quality prints
          delivered to your door.
        </p>
        <Link
          href="/products"
          className="mt-8 inline-flex items-center gap-2 rounded-full bg-primary px-8 py-3 text-base font-medium text-primary-foreground transition-opacity hover:opacity-90"
        >
          Start Designing <ArrowRight className="h-4 w-4" />
        </Link>
      </section>

      <section className="mx-auto max-w-7xl px-4 pb-24 sm:px-6 lg:px-8">
        <h2 className="mb-8 text-center text-2xl font-semibold">
          Our Products
        </h2>
        <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {productList.map((product) => {
            const Icon = iconMap[product.category] || Printer;
            return (
              <Link
                key={product.slug}
                href={`/products/${product.slug}`}
                className="group flex flex-col items-center rounded-xl border p-8 text-center transition-shadow hover:shadow-lg"
              >
                <div className="flex h-16 w-16 items-center justify-center rounded-full bg-primary/10 text-primary">
                  <Icon className="h-8 w-8" />
                </div>
                <h3 className="mt-4 text-lg font-semibold">{product.name}</h3>
                <p className="mt-2 text-sm text-muted-foreground">
                  {product.description}
                </p>
              </Link>
            );
          })}
        </div>
      </section>
    </div>
  );
}
