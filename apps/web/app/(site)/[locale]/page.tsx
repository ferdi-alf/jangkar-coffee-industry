import type { Metadata } from "next";
import { notFound } from "next/navigation";

import { isLocale } from "@/i18n/config";
import { getSiteDictionary } from "@/i18n/site-dictionary";
import { HomeOpening } from "@/modules/home/opening/HomeOpening";
import { getEcommerceProducts } from "@/modules/home/lib/ecommerce-products";
import { countMenuItems, pickDrinks, pickProducts } from "@/modules/home/lib/home-preview";
import { getHeadquarters } from "@/modules/home/lib/outlet";
import { getOutletMenu } from "@/modules/home/lib/outlet-menu";
import { getSiteSettings } from "@/modules/home/lib/site-settings";
import { AboutPreview } from "@/modules/home/sections/AboutPreview";
import { ContactBand } from "@/modules/home/sections/ContactBand";
import { HomeReveal } from "@/modules/home/sections/HomeReveal";
import { IndustryHub } from "@/modules/home/sections/IndustryHub";
import { OriginWheel } from "@/modules/home/sections/OriginWheel";
import { MenuPreview } from "@/modules/home/sections/MenuPreview";
import { ProductsPreview } from "@/modules/home/sections/ProductsPreview";
import { pathFor } from "@/shared/constants/site-routes";
import { JsonLd } from "@/shared/seo/JsonLd";
import { pageMetadata, shareImage, siteOrigin } from "@/shared/seo/page-metadata";
import { graph, hqNode } from "@/shared/seo/structured-data";

/**
 * Beranda arah A "Lantai sangrai" (F-01), dua bahasa.
 *
 * Urutan: pembuka "Cangkir tertuang" (cangkir kaca 2.5D, tanpa kunci gulir; docs/design/pembuka-cangkir.md),
 * lalu enam seksi tenang yang masing-masing menjawab satu pertanyaan pengunjung: produk, roda asal biji
 * (Ferdi 2026-12-01, tanpa tautan; membaca daftar asal yang sama dengan sel asal produk), menu outlet,
 * Coffee Industry, Tentang, Kontak.
 *
 * SEMUA ISI DARI BASIS DATA, dengan cadangan. Teks dari seksi isi `home` yang menimpa kamus,
 * produk dari katalog kemasan, menu dari kanal outlet, jam dan alamat dari outlet HQ, telepon dan
 * sosial dari setelan kontak. Setiap pengambil punya cadangan konstanta, jadi API mati saat build
 * tidak menggagalkan build (K3, K6). Kelimanya diambil bersamaan karena tidak saling bergantung,
 * dan cache fetch Next (300 detik) membuat layout tidak mengulang permintaan yang sama.
 *
 * Tidak ada blok noscript: tanpa skrip tidak ada yang tersembunyi. Poster cangkir selalu ada di HTML,
 * dan seksi tenang hanya disembunyikan setelah HomeReveal memasang `data-reveal`. Proses sangrai
 * panjang pindah ke Tentang (F-05), kodenya di modules/about/process/.
 */
/** Kepala beranda: judul dan deskripsi dari /seo apa adanya, kamus sebagai cadangan (F-07). */
export async function generateMetadata({ params }: { params: Promise<{ locale: string }> }): Promise<Metadata> {
  const { locale } = await params;
  if (!isLocale(locale)) return {};
  const [dict, settings] = await Promise.all([getSiteDictionary(locale), getSiteSettings(locale)]);
  const title = settings.seo.title.trim() || dict.meta.title;
  const description = settings.seo.description.trim() || dict.meta.description;
  return pageMetadata({ page: "home", locale, title, description, settings });
}

export default async function Home({ params }: { params: Promise<{ locale: string }> }) {
  const { locale } = await params;
  if (!isLocale(locale)) notFound();

  const [dict, products, outletMenu, outlet, settings] = await Promise.all([
    getSiteDictionary(locale),
    getEcommerceProducts(locale),
    getOutletMenu(locale),
    getHeadquarters(locale),
    getSiteSettings(locale),
  ]);
  const home = dict.home;
  const origin = siteOrigin(settings);
  const image = shareImage(settings, origin).url;

  return (
    <main
      id="konten"
      data-page="landing"
      data-page-model="sections"
      data-motion-plan="none"
      data-style="minimalism"
      data-treatment="grain"
    >
      <JsonLd graph={graph(hqNode({ outlet, settings, origin, locale, image }))} />
      <HomeOpening hero={home.hero} primaryHref={pathFor("products", locale)} secondaryHref={pathFor("menu", locale)} />

      <HomeReveal />
      <ProductsPreview copy={home.products} products={pickProducts(products)} locale={locale} />
      <OriginWheel copy={home.origins} products={home.products} />
      <MenuPreview copy={home.menu} drinks={pickDrinks(outletMenu)} count={countMenuItems(outletMenu)} locale={locale} />
      <IndustryHub copy={home.industry} outlet={outlet} contact={settings.contact} locale={locale} />
      <AboutPreview copy={home.about} locale={locale} />
      <ContactBand copy={home.contact} outlet={outlet} contact={settings.contact} social={settings.social} locale={locale} />
    </main>
  );
}
