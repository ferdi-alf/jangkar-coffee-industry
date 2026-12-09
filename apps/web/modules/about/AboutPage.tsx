import type { Metadata } from "next";

import type { Locale } from "@/i18n/config";
import { getSiteDictionary } from "@/i18n/site-dictionary";
import { JsonLd } from "@/shared/seo/JsonLd";
import { navLabels } from "@/shared/seo/nav-labels";
import { pageMetadata, siteOrigin } from "@/shared/seo/page-metadata";
import { breadcrumbNode, graph } from "@/shared/seo/structured-data";
import { wholesaleHref } from "@/modules/home/lib/home-preview";
import { getSiteSettings } from "@/modules/home/lib/site-settings";
import { HomeReveal } from "@/modules/home/sections/HomeReveal";
import { pathFor } from "@/shared/constants/site-routes";

import { getJourney } from "./lib/get-journey";
import { orderJourney } from "./lib/journey";
import { AboutProcess } from "./process/AboutProcess";
import { SkipProcess } from "./process/SkipProcess";
import { AboutClose } from "./sections/AboutClose";
import { AboutHead } from "./sections/AboutHead";
import { CraftNote } from "./sections/CraftNote";
import { IndustryChain } from "./sections/IndustryChain";
import { JourneySection } from "./sections/JourneySection";

/** Tahun tonggak tampil dan tonggak diurut tahun lalu `sortOrder` (Q-078, Ferdi 2026-12-03). */
const SHOW_YEARS = true;

/**
 * Halaman Tentang (F-05), dipakai `/id/tentang` dan `/en/about`. Susunan dari docs/design/sections/tentang.md:
 * kepala, prinsip owner, proses sangrai (satu-satunya seksi bergerak, `sequence`), perjalanan, rantai, penutup.
 *
 * Teks dari seksi isi `company` yang menimpa kamus; tonggak dari GET /timeline dengan cadangan tiga tonggak owner;
 * WhatsApp grosir dari setelan kontak, sama dengan halaman Produk. Ketiganya diambil bersamaan; ISR 300 detik
 * lewat cache fetch masing-masing loader.
 */
export async function AboutPage({ locale }: { locale: Locale }) {
  const [dict, journey, settings] = await Promise.all([
    getSiteDictionary(locale),
    getJourney(locale),
    getSiteSettings(locale),
  ]);
  const copy = dict.company;
  const products = dict.home.products;
  const entries = orderJourney(journey, SHOW_YEARS ? "year" : "owner");
  const hasJourney = entries.length > 0;
  const wholesale = wholesaleHref({
    whatsapp: settings.contact.whatsapp,
    phoneHref: settings.contact.phoneHref,
    phone: settings.contact.phone,
    message: dict.products.buy.wholesale.message,
  });

  return (
    <main
      id="konten"
      data-page="tentang"
      data-page-model="sections"
      data-motion-plan="sequence"
      data-style="minimalism"
      data-treatment="grain"
    >
      <JsonLd graph={graph(breadcrumbNode({ origin: siteOrigin(settings), locale, page: "about", labels: navLabels(dict.nav) }))} />
      <AboutHead copy={copy.head} />
      <HomeReveal />
      <CraftNote copy={copy.craft} />
      {/* Tautan lewati menuju seksi sesudah proses; tanpa tonggak, ke rantai. */}
      <div className="ab-skip-wrap">
        <SkipProcess label={copy.process.skip} target={hasJourney ? "perjalanan" : "rantai"} />
      </div>
      <AboutProcess
        process={copy.process}
        origins={{
          title: products.originsTitle,
          robustaLabel: products.robustaLabel,
          arabikaLabel: products.arabikaLabel,
          robusta: products.robusta,
          arabika: products.arabika,
        }}
      />
      <JourneySection copy={copy.journey} entries={entries} showYears={SHOW_YEARS} />
      <IndustryChain
        copy={copy.chain}
        routes={{
          kebun: pathFor("products", locale, "biji"),
          roastery: "#proses",
          kemasan: pathFor("products", locale),
          outlet: pathFor("menu", locale),
          keliling: pathFor("keliling", locale),
        }}
        wholesale={wholesale}
      />
      <AboutClose copy={copy.close} href={pathFor("contact", locale)} />
    </main>
  );
}

/** Metadata halaman: judul dan deskripsi dari `company.meta`, kepala lengkap lewat `pageMetadata` (F-07). */
export async function aboutMetadata(locale: Locale): Promise<Metadata> {
  const [dict, settings] = await Promise.all([getSiteDictionary(locale), getSiteSettings(locale)]);
  const { title, description } = dict.company.meta;
  return pageMetadata({ page: "about", locale, title, description, settings });
}
