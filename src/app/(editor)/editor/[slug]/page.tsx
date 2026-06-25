import { notFound } from "next/navigation";
import type { Metadata } from "next";
import { EditorClient } from "./editor-client";
import { ArrowLeft } from "lucide-react";
import Link from "next/link";
import { products } from "@/lib/products";

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const product = products[slug];
  if (!product) return { title: "Editor Not Found" };
  return {
    title: `Editing ${product.name} - CraftJet`,
    description: `Customize your ${product.name} design with our canvas editor.`,
    robots: { index: false },
  };
}

export default async function EditorPage({
  params,
  searchParams,
}: {
  params: Promise<{ slug: string }>;
  searchParams: Promise<{ qualityId?: string; qty?: string; designId?: string; template?: string }>;
}) {
  const [{ slug }, sp] = await Promise.all([params, searchParams]);
  const product = products[slug];

  if (!product) notFound();

  const qualityId = sp.qualityId || product.qualities[0]?.id || "";
  const quantity = Math.max(1, parseInt(sp.qty || "1", 10) || 1);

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
      <EditorClient
        product={product}
        qualityId={qualityId}
        quantity={quantity}
        designId={sp.designId}
        templateId={sp.template}
      />
    </div>
  );
}
