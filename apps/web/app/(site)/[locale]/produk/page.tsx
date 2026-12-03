import type { Metadata } from "next";
import { notFound } from "next/navigation";

import { ProductsPage, productsMetadata } from "@/modules/products/ProductsPage";

/**
 * Halaman Produk bahasa Indonesia, `/id/produk` (F-02). Slug Inggris berbeda (`/en/products`,
 * `site-routes.ts`), jadi folder ini hanya melayani `id`; `/en/produk` 404 (K11).
 */
type Props = { params: Promise<{ locale: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { locale } = await params;
  return locale === "id" ? productsMetadata("id") : {};
}

export default async function Page({ params }: Props) {
  const { locale } = await params;
  if (locale !== "id") notFound();
  return <ProductsPage locale="id" />;
}
