import type { Metadata } from "next";
import { notFound } from "next/navigation";

import { AboutPage, aboutMetadata } from "@/modules/about/AboutPage";

/**
 * Halaman Tentang bahasa Inggris, `/en/about` (F-05). Slug bahasa lain berbeda
 * (`/id/tentang`, `site-routes.ts`), jadi folder ini hanya melayani `en`; `/id/about` 404 (K12).
 */
type Props = { params: Promise<{ locale: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { locale } = await params;
  return locale === "en" ? aboutMetadata("en") : {};
}

export default async function Page({ params }: Props) {
  const { locale } = await params;
  if (locale !== "en") notFound();
  return <AboutPage locale="en" />;
}
