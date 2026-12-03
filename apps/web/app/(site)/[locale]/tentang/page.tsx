import type { Metadata } from "next";
import { notFound } from "next/navigation";

import { AboutPage, aboutMetadata } from "@/modules/about/AboutPage";

/**
 * Halaman Tentang bahasa Indonesia, `/id/tentang` (F-05). Slug bahasa lain berbeda
 * (`/en/about`, `site-routes.ts`), jadi folder ini hanya melayani `id`; `/en/tentang` 404 (K12).
 */
type Props = { params: Promise<{ locale: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { locale } = await params;
  return locale === "id" ? aboutMetadata("id") : {};
}

export default async function Page({ params }: Props) {
  const { locale } = await params;
  if (locale !== "id") notFound();
  return <AboutPage locale="id" />;
}
