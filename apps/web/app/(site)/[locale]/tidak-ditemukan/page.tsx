import type { Metadata } from "next";
import { notFound } from "next/navigation";

import "@/modules/navigation/not-found.css";
import { isLocale } from "@/i18n/config";
import { getDictionary } from "@/i18n/get-dictionary";
import { NotFoundPage } from "@/modules/navigation/components/NotFoundPage";

/**
 * Halaman tidak ditemukan situs publik (F-07 K16). Tidak pernah dibuka dengan alamatnya sendiri: `proxy.ts` menulis
 * ulang setiap alamat berprefiks locale yang bukan halaman situs ke sini dengan status 404, jadi alamat yang diketik
 * pengunjung tetap di bilah alamat dan pengalih bahasa (yang tidak mengenal alamat itu) menuju beranda bahasa lain.
 *
 * Statis per locale, dirender di dalam layout situs: `lang`, header, dan footer ikut. Kamus statis, bukan kamus situs:
 * tiga kalimat ini tidak disunting di panel (keputusan kelas C).
 */
export const metadata: Metadata = {
  title: "404",
  robots: { index: false, follow: false },
};

export default async function NotFoundRoute({ params }: { params: Promise<{ locale: string }> }) {
  const { locale } = await params;
  if (!isLocale(locale)) notFound();
  const dict = await getDictionary(locale);
  return <NotFoundPage locale={locale} copy={dict.notFound} nav={dict.nav} />;
}
