import { notFound } from "next/navigation";

import { isLocale } from "@/i18n/config";
import { getSiteDictionary } from "@/i18n/site-dictionary";
import { HomeJourney } from "@/modules/home/journey/HomeJourney";
import { getEcommerceProducts } from "@/modules/home/lib/ecommerce-products";
import { countMenuItems, pickDrinks, pickProducts } from "@/modules/home/lib/home-preview";
import { getHeadquarters } from "@/modules/home/lib/outlet";
import { getOutletMenu } from "@/modules/home/lib/outlet-menu";
import { getSiteSettings } from "@/modules/home/lib/site-settings";
import { AboutPreview } from "@/modules/home/sections/AboutPreview";
import { ContactBand } from "@/modules/home/sections/ContactBand";
import { HomeReveal } from "@/modules/home/sections/HomeReveal";
import { IndustryHub } from "@/modules/home/sections/IndustryHub";
import { MenuPreview } from "@/modules/home/sections/MenuPreview";
import { ProductsPreview } from "@/modules/home/sections/ProductsPreview";
import { pathFor } from "@/shared/constants/site-routes";

/**
 * Beranda arah A "Lantai sangrai" (F-01), dua bahasa.
 *
 * Urutan: pembuka dan proses sangrai (satu-satunya bagian sinematik, keputusan Ferdi 2026-11-27),
 * lalu lima seksi tenang yang masing-masing menjawab satu pertanyaan pengunjung dan menaut ke
 * halamannya: produk, menu outlet, Coffee Industry, Tentang, Kontak.
 *
 * SEMUA ISI DARI BASIS DATA, dengan cadangan. Teks dari seksi isi `home` yang menimpa kamus,
 * produk dari katalog kemasan, menu dari kanal outlet, jam dan alamat dari outlet HQ, telepon dan
 * sosial dari setelan kontak. Setiap pengambil punya cadangan konstanta, jadi API mati saat build
 * tidak menggagalkan build (K3, K6). Kelimanya diambil bersamaan karena tidak saling bergantung,
 * dan cache fetch Next (300 detik) membuat layout tidak mengulang permintaan yang sama.
 *
 * Tidak ada blok noscript: tanpa skrip tidak ada yang tersembunyi. Kartu proses disembunyikan
 * hanya setelah HomeJourney memasang `data-js`, dan seksi tenang hanya setelah HomeReveal
 * memasang `data-reveal`.
 */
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

  return (
    <main
      id="konten"
      data-page="landing"
      data-page-model="sections"
      data-motion-plan="mixed"
      data-style="minimalism"
      data-treatment="grain"
    >
      <HomeJourney
        hero={home.hero}
        process={home.process}
        origins={{
          title: home.products.originsTitle,
          robustaLabel: home.products.robustaLabel,
          arabikaLabel: home.products.arabikaLabel,
          robusta: home.products.robusta,
          arabika: home.products.arabika,
        }}
        primaryHref={pathFor("products", locale)}
        secondaryHref={pathFor("menu", locale)}
      />

      <HomeReveal />
      <ProductsPreview copy={home.products} products={pickProducts(products)} locale={locale} />
      <MenuPreview copy={home.menu} drinks={pickDrinks(outletMenu)} count={countMenuItems(outletMenu)} locale={locale} />
      <IndustryHub copy={home.industry} outlet={outlet} contact={settings.contact} locale={locale} />
      <AboutPreview copy={home.about} locale={locale} />
      <ContactBand copy={home.contact} outlet={outlet} contact={settings.contact} social={settings.social} locale={locale} />
    </main>
  );
}
