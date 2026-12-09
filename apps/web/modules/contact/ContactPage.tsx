import type { Metadata } from "next";

import type { Locale } from "@/i18n/config";
import { getSiteDictionary } from "@/i18n/site-dictionary";
import { JsonLd } from "@/shared/seo/JsonLd";
import { navLabels } from "@/shared/seo/nav-labels";
import { pageMetadata, shareImage, siteOrigin } from "@/shared/seo/page-metadata";
import { breadcrumbNode, graph, faqNode, hqNode } from "@/shared/seo/structured-data";
import { getHeadquarters } from "@/modules/home/lib/outlet";
import { getSiteSettings } from "@/modules/home/lib/site-settings";
import { HomeReveal } from "@/modules/home/sections/HomeReveal";

import { faqItems, headActions, safeSocial } from "./lib/contact-page";
import { ChannelsBand } from "./sections/ChannelsBand";
import { ContactHead } from "./sections/ContactHead";
import { FaqSection } from "./sections/FaqSection";
import { MessageSection } from "./sections/MessageSection";
import { VisitSection } from "./sections/VisitSection";

/**
 * Halaman Kontak dan tanya jawab (F-06, F-09), dipakai `/id/kontak` dan `/en/contact`. Susunan dari
 * docs/design/sections/kontak.md: kepala, kunjungi HQ (`#lokasi`), tanya jawab (`#tanya`), kirim pesan
 * (`#pesan`), kanal lain (`#kanal`). Tanya jawab sebelum form: judulnya berbunyi "Sebelum bertanya".
 *
 * Teks dari seksi isi `contacts` yang menimpa kamus; kontak, sosial, dan toko dari setelan; alamat, jam,
 * dan koordinat dari outlet HQ. Ketiganya diambil bersamaan; ISR 300 detik lewat cache fetch tiap loader,
 * dan API mati jatuh ke kamus dan konstanta `HQ` (K14).
 */
export async function ContactPage({ locale }: { locale: Locale }) {
  const [dict, settings, outlet] = await Promise.all([
    getSiteDictionary(locale),
    getSiteSettings(locale),
    getHeadquarters(locale),
  ]);
  const copy = dict.contacts;
  const actions = headActions(settings.contact, copy.head.whatsappMessage);
  const whatsappHref = actions.primary?.kind === "whatsapp" ? actions.primary.href : null;
  const faq = faqItems(copy.faq, outlet);
  const origin = siteOrigin(settings);
  const image = shareImage(settings, origin).url;

  return (
    <main
      id="konten"
      data-page="kontak"
      data-page-model="sections"
      data-motion-plan="regular"
      data-style="minimalism"
    >
      <JsonLd
        graph={graph(
          breadcrumbNode({ origin, locale, page: "contact", labels: navLabels(dict.nav) }),
          hqNode({ outlet, settings, origin, locale, image }),
          // Pasangan yang sama dengan teks yang tampil (K13).
          faqNode(faq),
        )}
      />
      <ContactHead copy={copy.head} actions={actions} phone={settings.contact.phone} address={outlet.address} />
      <HomeReveal />
      <VisitSection copy={copy.visit} outlet={outlet} />
      <FaqSection copy={copy.faq} items={faq} />
      <MessageSection copy={copy.form} whatsappHref={whatsappHref} />
      <ChannelsBand copy={copy.channels} social={safeSocial(settings.social)} stores={settings.stores} />
    </main>
  );
}

/** Metadata halaman: judul dan deskripsi dari `contacts.meta`, kepala lengkap lewat `pageMetadata` (F-07). */
export async function contactMetadata(locale: Locale): Promise<Metadata> {
  const [dict, settings] = await Promise.all([getSiteDictionary(locale), getSiteSettings(locale)]);
  const { title, description } = dict.contacts.meta;
  return pageMetadata({ page: "contact", locale, title, description, settings });
}
