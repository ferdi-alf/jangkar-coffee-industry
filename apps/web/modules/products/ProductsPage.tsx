import type { Metadata } from "next";

import type { Locale } from "@/i18n/config";
import { LOCALES } from "@/i18n/config";
import { getSiteDictionary } from "@/i18n/site-dictionary";
import { getHeadquarters } from "@/modules/home/lib/outlet";
import { getSiteSettings } from "@/modules/home/lib/site-settings";
import { HomeReveal } from "@/modules/home/sections/HomeReveal";
import { getRoasteryCatalog } from "@/modules/products/lib/get-catalog";
import { SITE_ROUTES, pathFor } from "@/shared/constants/site-routes";

import { BeanList } from "./sections/BeanList";
import { BuyWays } from "./sections/BuyWays";
import { PackShelf } from "./sections/PackShelf";
import { ProductsHead, type JumpLink } from "./sections/ProductsHead";

/**
 * Halaman Produk (F-02), dipakai `/id/produk` dan `/en/products`.
 *
 * Empat seksi menurut docs/design/sections/produk.md: kepala, kopi kemasan, biji per asal, cara
 * membeli. Semua isi dari basis data dengan cadangan: teks dari seksi isi `products` yang menimpa
 * kamus, katalog dari GET /products (cadangan `ECOMMERCE_PRODUCTS` dan daftar asal kamus beranda),
 * outlet HQ dan kontak dari loader beranda. Keempatnya diambil bersamaan karena tidak saling
 * bergantung; ISR 300 detik lewat cache fetch masing-masing loader.
 *
 * Seksi tanpa isi tidak dirender, dan tautan lompatnya ikut hilang.
 */
export async function ProductsPage({ locale }: { locale: Locale }) {
  const dict = await getSiteDictionary(locale);
  const [catalog, outlet, settings] = await Promise.all([
    getRoasteryCatalog(locale, { robusta: dict.home.products.robusta, arabika: dict.home.products.arabika }),
    getHeadquarters(locale),
    getSiteSettings(locale),
  ]);
  const copy = dict.products;
  const beansCount = catalog.beans.robusta.length + catalog.beans.arabika.length + catalog.beans.other.length;
  const hasPacks = catalog.packs.length > 0;

  const jumps: JumpLink[] = [
    ...(hasPacks ? [{ href: "#kemasan", label: copy.packs.title }] : []),
    ...(beansCount > 0 ? [{ href: "#biji", label: copy.beans.title }] : []),
    { href: "#cara-membeli", label: copy.buy.title },
  ];

  return (
    <main
      id="konten"
      data-page="catalog"
      data-page-model="sections"
      data-motion-plan="none"
      data-style="minimalism"
      data-treatment="grain"
    >
      <ProductsHead copy={copy.head} jumps={jumps} navLabel={copy.head.jumpsLabel} />
      <HomeReveal />
      {hasPacks ? (
        <PackShelf
          copy={copy.packs}
          soldOutLabel={copy.beans.soldOut}
          packs={catalog.packs}
          featured={catalog.featured}
          locale={locale}
        />
      ) : null}
      {beansCount > 0 ? <BeanList copy={copy.beans} beans={catalog.beans} /> : null}
      <BuyWays
        copy={copy.buy}
        outlet={outlet}
        contact={settings.contact}
        stores={settings.stores}
        contactHref={pathFor("contact", locale, "lokasi")}
        packsHref={hasPacks ? "#kemasan" : null}
      />
    </main>
  );
}

/** Metadata halaman: judul dan deskripsi dari `products.meta`, alamat kanonik per bahasa. */
export async function productsMetadata(locale: Locale): Promise<Metadata> {
  const dict = await getSiteDictionary(locale);
  const { title, description } = dict.products.meta;
  const url = pathFor("products", locale);
  return {
    title,
    description,
    alternates: {
      canonical: url,
      languages: Object.fromEntries(LOCALES.map((l) => [l, SITE_ROUTES.products[l]])),
    },
    openGraph: {
      type: "website",
      locale: locale === "id" ? "id_ID" : "en_US",
      url,
      title,
      description,
    },
  };
}
