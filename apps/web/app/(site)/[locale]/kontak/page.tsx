import type { Metadata } from "next";
import { notFound } from "next/navigation";

import { ContactPage, contactMetadata } from "@/modules/contact/ContactPage";

/**
 * Halaman Kontak bahasa Indonesia, `/id/kontak` (F-06). Slug bahasa lain berbeda
 * (`/en/contact`, `site-routes.ts`), jadi folder ini hanya melayani `id`; `/en/kontak` 404 (K15).
 */
type Props = { params: Promise<{ locale: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { locale } = await params;
  return locale === "id" ? contactMetadata("id") : {};
}

export default async function Page({ params }: Props) {
  const { locale } = await params;
  if (locale !== "id") notFound();
  return <ContactPage locale="id" />;
}
