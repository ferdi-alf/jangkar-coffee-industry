import type { Metadata } from "next";
import { notFound } from "next/navigation";

import { isLocale } from "@/i18n/config";
import { MenuPage, menuMetadata } from "@/modules/menu/MenuPage";

/**
 * Halaman Menu tab Keliling, `/id/menu/keliling` dan `/en/menu/keliling` (F-04): menu armada
 * saja, tanpa armada, titik henti, atau jadwal (`CLAUDE.md` bagian Keliling).
 */
type Props = { params: Promise<{ locale: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { locale } = await params;
  return isLocale(locale) ? menuMetadata(locale, "keliling") : {};
}

export default async function Page({ params }: Props) {
  const { locale } = await params;
  if (!isLocale(locale)) notFound();
  return <MenuPage locale={locale} tab="keliling" />;
}
