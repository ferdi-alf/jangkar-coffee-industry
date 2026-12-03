import type { Metadata } from "next";
import { notFound } from "next/navigation";

import { isLocale } from "@/i18n/config";
import { MenuPage, menuMetadata } from "@/modules/menu/MenuPage";

/**
 * Halaman Menu tab Outlet, `/id/menu` dan `/en/menu` (F-03). Slugnya sama di kedua bahasa
 * (`site-routes.ts`), jadi satu folder melayani keduanya; locale lain 404.
 */
type Props = { params: Promise<{ locale: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { locale } = await params;
  return isLocale(locale) ? menuMetadata(locale, "outlet") : {};
}

export default async function Page({ params }: Props) {
  const { locale } = await params;
  if (!isLocale(locale)) notFound();
  return <MenuPage locale={locale} tab="outlet" />;
}
