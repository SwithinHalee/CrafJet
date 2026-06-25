import Link from "next/link";
import { ArrowRight, Printer, Shirt, Image } from "lucide-react";

const categories = [
  {
    name: "Business Cards",
    slug: "business-cards",
    description: "Make a lasting impression with premium business cards.",
    icon: Printer,
    href: "/products?category=BUSINESS_CARD",
  },
  {
    name: "Banners",
    slug: "banners",
    description: "Large format banners for events and promotions.",
    icon: Image,
    href: "/products?category=BANNER",
  },
  {
    name: "T-Shirts",
    slug: "t-shirts",
    description: "Custom printed apparel for your brand or team.",
    icon: Shirt,
    href: "/products?category=T_SHIRT",
  },
];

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
          editor, and get high-quality prints delivered to your door.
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
          {categories.map((cat) => (
            <Link
              key={cat.slug}
              href={cat.href}
              className="group flex flex-col items-center rounded-xl border p-8 text-center transition-shadow hover:shadow-lg"
            >
              <div className="flex h-16 w-16 items-center justify-center rounded-full bg-primary/10 text-primary">
                <cat.icon className="h-8 w-8" />
              </div>
              <h3 className="mt-4 text-lg font-semibold">{cat.name}</h3>
              <p className="mt-2 text-sm text-muted-foreground">
                {cat.description}
              </p>
            </Link>
          ))}
        </div>
      </section>
    </div>
  );
}
