import type { Metadata } from "next";
import { notFound } from "next/navigation";

import { ContactPage, contactMetadata } from "@/modules/contact/ContactPage";

/**
 * Halaman Kontak bahasa Inggris, `/en/contact` (F-06). Slug bahasa lain berbeda
 * (`/id/kontak`, `site-routes.ts`), jadi folder ini hanya melayani `en`; `/id/contact` 404 (K15).
 */
type Props = { params: Promise<{ locale: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { locale } = await params;
  return locale === "en" ? contactMetadata("en") : {};
}

export default async function Page({ params }: Props) {
  const { locale } = await params;
  if (locale !== "en") notFound();
  return <ContactPage locale="en" />;
}
