import type { Metadata } from "next";
import { notFound } from "next/navigation";

import { ProductsPage, productsMetadata } from "@/modules/products/ProductsPage";

/**
 * Halaman Produk bahasa Inggris, `/en/products` (F-02). Slug Indonesia berbeda (`/id/produk`,
 * `site-routes.ts`), jadi folder ini hanya melayani `en`; `/id/products` 404 (K11).
 */
type Props = { params: Promise<{ locale: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { locale } = await params;
  return locale === "en" ? productsMetadata("en") : {};
}

export default async function Page({ params }: Props) {
  const { locale } = await params;
  if (locale !== "en") notFound();
  return <ProductsPage locale="en" />;
}
