import Link from "next/link";
import type { Metadata } from "next";
import { products } from "@/lib/products";

export const metadata: Metadata = {
  title: "Templates - CraftJet",
  description: "Browse pre-made templates and start customizing.",
};

const mockTemplates = [
  { id: "t1", name: "Modern Minimal", productSlug: "business-cards", productName: "Business Cards" },
  { id: "t2", name: "Corporate Blue", productSlug: "business-cards", productName: "Business Cards" },
  { id: "t3", name: "Event Promo", productSlug: "flyers", productName: "Flyers" },
  { id: "t4", name: "Sale Banner", productSlug: "roll-up-banners", productName: "Banners" },
  { id: "t5", name: "Team Spirit", productSlug: "custom-t-shirts", productName: "T-Shirts" },
  { id: "t6", name: "Conference Poster", productSlug: "posters", productName: "Posters" },
];

export default function TemplatesPage() {
  return (
    <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
      <div className="mb-10 text-center">
        <h1 className="text-3xl font-bold">Design Templates</h1>
        <p className="mt-2 text-muted-foreground">
          Choose a pre-made template to get started quickly.
        </p>
      </div>

      <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
        {mockTemplates.map((tpl) => (
          <Link
            key={tpl.id}
            href={`/editor/${tpl.productSlug}?template=${tpl.id}`}
            className="group flex flex-col rounded-xl border p-6 transition-shadow hover:shadow-lg"
          >
            <div className="flex aspect-[3/2] items-center justify-center rounded-lg bg-gradient-to-br from-primary/5 to-primary/20">
              <span className="text-3xl font-bold text-primary/30">
                {tpl.name.charAt(0)}
              </span>
            </div>
            <h3 className="mt-4 text-lg font-semibold">{tpl.name}</h3>
            <p className="text-sm text-muted-foreground">{tpl.productName}</p>
          </Link>
        ))}
      </div>
    </div>
  );
}
