import type { Metadata } from "next";

import { LOCALES, type Locale } from "@/i18n/config";
import type { PublicSettings } from "@/modules/home/lib/site-settings";
import { SITE_ROUTES, type SitePage } from "@/shared/constants/site-routes";

/**
 * Kepala dokumen halaman situs (F-07, F-08), satu fungsi untuk 12 halaman.
 *
 * KENAPA SATU FUNGSI. Metadata halaman MENIMPA objek `openGraph` dan `twitter` layout seutuhnya (aturan
 * penggabungan Next), jadi sebelum ini halaman selain beranda kehilangan `og:site_name` dan gambar
 * berbagi, dan twitter-nya membawa judul beranda (terukur 2026-12-09). Di sini setiap halaman menulis
 * seluruh kepalanya sendiri: kanonik, `hreflang` id, en, dan `x-default`, og dan twitter miliknya.
 *
 * Murni dan teruji (`page-metadata.test.ts`): tanpa fetch, pemanggil yang membawa judul dan setelan.
 */

export const SITE_NAME = "Jangkar Coffee Industry";

/** Gambar berbagi cadangan di `public/`. Berkas konvensi `app/opengraph-image.jpg` tidak terpasang karena
    tidak ada layout akar di `app/`, jadi gambar dirujuk eksplisit. */
export const SHARE_IMAGE = "/og/jangkar.jpg";

const OG_LOCALE: Record<Locale, string> = { id: "id_ID", en: "en_US" };

function httpOrigin(value: string | null | undefined): string | null {
  const raw = (value ?? "").trim();
  if (!raw) return null;
  try {
    const url = new URL(raw);
    if (url.protocol !== "https:" && url.protocol !== "http:") return null;
    return url.origin;
  } catch {
    return null;
  }
}

/**
 * Host kanonik, satu sumber untuk `metadataBase`, peta situs, robots, dan data terstruktur:
 * `site_seo.site_url`, lalu `NEXT_PUBLIC_SITE_URL`, lalu localhost. Tanpa garis miring penutup.
 */
export function siteOrigin(settings: Pick<PublicSettings, "seo">): string {
  return (
    httpOrigin(settings.seo.siteUrl) ?? httpOrigin(process.env.NEXT_PUBLIC_SITE_URL) ?? "http://localhost:3000"
  );
}

/** Alamat gambar berbagi yang mutlak: isian `/seo` bila ada, kalau tidak gambar cadangan. */
export function shareImage(settings: Pick<PublicSettings, "seo">, origin: string): {
  url: string;
  width?: number;
  height?: number;
  alt: string;
} {
  const custom = (settings.seo.ogImageUrl ?? "").trim();
  if (custom) {
    const url = custom.startsWith("/") ? `${origin}${custom}` : custom;
    return { url, alt: SITE_NAME };
  }
  return { url: `${origin}${SHARE_IMAGE}`, width: 1200, height: 630, alt: SITE_NAME };
}

export interface PageMetadataInput {
  page: SitePage;
  locale: Locale;
  /** Judul halaman tanpa nama situs; beranda memakai judul `/seo` apa adanya. */
  title: string;
  description: string;
  settings: Pick<PublicSettings, "seo">;
}

export function pageMetadata({ page, locale, title, description, settings }: PageMetadataInput): Metadata {
  const { seo } = settings;
  const origin = siteOrigin(settings);
  const href = (l: Locale) => `${origin}${SITE_ROUTES[page][l]}`;
  const url = href(locale);
  const home = page === "home";

  const shareTitle = home ? seo.ogTitle?.trim() || title : `${title} · ${SITE_NAME}`;
  const shareDescription = home ? seo.ogDescription?.trim() || description : description;
  const image = shareImage(settings, origin);

  return {
    title: home ? { absolute: title } : title,
    description,
    alternates: {
      canonical: url,
      languages: {
        ...Object.fromEntries(LOCALES.map((l) => [l, href(l)])),
        "x-default": href("id"),
      },
    },
    openGraph: {
      type: "website",
      siteName: seo.organizationName?.trim() || SITE_NAME,
      locale: OG_LOCALE[locale],
      alternateLocale: LOCALES.filter((l) => l !== locale).map((l) => OG_LOCALE[l]),
      url,
      title: shareTitle,
      description: shareDescription,
      images: [image],
    },
    twitter: {
      card: "summary_large_image",
      title: shareTitle,
      description: shareDescription,
      images: [image],
      ...(seo.twitterHandle?.trim() ? { creator: `@${seo.twitterHandle.trim().replace(/^@/, "")}` } : {}),
    },
    ...(seo.robotsIndex ? {} : { robots: { index: false, follow: false } }),
  };
}
