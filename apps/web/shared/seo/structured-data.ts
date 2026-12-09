import type { Locale } from "@/i18n/config";
import type { MenuCategory } from "@/modules/home/constants/menu-data";
import type { OutletInfo } from "@/modules/home/lib/outlet";
import type { PublicSettings } from "@/modules/home/lib/site-settings";
import type { FaqItem } from "@/modules/contact/lib/contact-page";
import type { CatalogProduct } from "@/modules/products/lib/catalog";
import { pathFor, type SitePage } from "@/shared/constants/site-routes";

/**
 * Pembangun simpul data terstruktur (schema.org), murni: tanpa fetch, tanpa React,
 * tanpa `server-only`. Bentuknya mengikuti tabel "Bentuk graf" di spec F-07.
 *
 * Hanya fakta yang ada di basis data dan tampil di halaman (R-085): tanpa jam buka,
 * rating, rentang harga, atau tahun berdiri. Simpul tanpa data tidak dibuat.
 */

export type JsonLdNode = Record<string, unknown>;

const ORG_NAME = "Jangkar Coffee Industry";
const IN_STOCK = "https://schema.org/InStock";
const SOLD_OUT = "https://schema.org/SoldOut";

const orgId = (origin: string) => `${origin}/#organization`;

function isHttps(value: string | null | undefined): value is string {
  try {
    return new URL((value ?? "").trim()).protocol === "https:";
  } catch {
    return false;
  }
}

/** Nomor E.164 dari `tel:+62...`; kosong bila tidak ada. */
function e164(phoneHref: string | null | undefined): string | null {
  const value = (phoneHref ?? "").trim().replace(/^tel:/i, "").replace(/[\s()-]/g, "");
  return /^\+\d{6,15}$/.test(value) ? value : null;
}

function orgName(settings: PublicSettings): string {
  return (settings.seo.organizationName ?? "").trim() || ORG_NAME;
}

export function organizationNode(input: {
  settings: PublicSettings;
  origin: string;
  locale: Locale;
}) {
  const { settings, origin, locale } = input;
  const logo = isHttps(settings.seo.logoUrl) ? settings.seo.logoUrl!.trim() : `${origin}/icon.png`;
  const sameAs = [...settings.social, ...settings.stores]
    .map((item) => item.url.trim())
    .filter((url) => isHttps(url));
  const phone = e164(settings.contact.phoneHref);

  return {
    "@type": "Organization",
    "@id": orgId(input.origin),
    name: orgName(settings),
    alternateName: ["Kopi Jangkar"],
    url: `${origin}/${locale}`,
    logo,
    ...(sameAs.length ? { sameAs } : {}),
    ...(phone
      ? {
          contactPoint: {
            "@type": "ContactPoint",
            telephone: phone,
            contactType: "customer service",
            availableLanguage: ["id", "en"],
          },
        }
      : {}),
  };
}

export function websiteNode(input: { settings: PublicSettings; origin: string; locale: Locale }) {
  return {
    "@type": "WebSite",
    "@id": `${input.origin}/#website`,
    name: orgName(input.settings),
    url: `${input.origin}/${input.locale}`,
    inLanguage: input.locale,
    publisher: { "@id": orgId(input.origin) },
  };
}

/** Beranda tanpa simpul. Keliling lewat Menu; halaman lain langsung dari Beranda. */
export function breadcrumbNode(input: {
  origin: string;
  locale: Locale;
  page: SitePage;
  labels: Record<SitePage, string>;
}) {
  const { origin, locale, page, labels } = input;
  if (page === "home") return null;
  const trail: SitePage[] =
    page === "keliling" ? ["home", "menu", "keliling"] : ["home", page];
  return {
    "@type": "BreadcrumbList",
    itemListElement: trail.map((p, index) => ({
      "@type": "ListItem",
      position: index + 1,
      name: labels[p],
      item: `${origin}${pathFor(p, locale)}`,
    })),
  };
}

/** `geo` hanya bila koordinat pasti (R-083). Alamat kosong berarti tanpa simpul. */
export function hqNode(input: {
  outlet: OutletInfo;
  settings: PublicSettings;
  origin: string;
  locale: Locale;
  image: string;
}) {
  const { outlet, settings, origin, locale, image } = input;
  const street = (outlet.address ?? "").trim();
  if (!street) return null;
  const phone = e164(settings.contact.phoneHref);

  return {
    "@type": "CafeOrCoffeeShop",
    "@id": `${origin}/#hq`,
    name: orgName(settings),
    address: {
      "@type": "PostalAddress",
      streetAddress: street,
      addressLocality: "Palembang",
      addressRegion: "Sumatera Selatan",
      addressCountry: "ID",
    },
    ...(phone ? { telephone: phone } : {}),
    image,
    url: `${origin}${pathFor("contact", locale)}`,
    hasMenu: `${origin}${pathFor("menu", locale)}`,
    servesCuisine: "Coffee",
    parentOrganization: { "@id": orgId(origin) },
    ...(!outlet.coordsApproximate
      ? { geo: { "@type": "GeoCoordinates", latitude: outlet.lat, longitude: outlet.lng } }
      : {}),
  };
}

/**
 * Harga tampil ("8k", "Rp 12.500") menjadi angka rupiah. Bentuk lain, termasuk catatan
 * seperti "15k / 100gr" atau teks kosong, tidak diurai: tanpa harga berarti tanpa `offers` (R-082).
 */
export function parseDisplayPrice(display: string): number | null {
  const text = (display ?? "").trim();
  const short = /^(\d+(?:[.,]\d+)?)k$/i.exec(text);
  if (short) {
    const value = Math.round(Number(short[1].replace(",", ".")) * 1000);
    return value > 0 ? value : null;
  }
  const full = /^Rp\s*(\d{1,3}(?:\.\d{3})*|\d+)$/i.exec(text);
  if (full) {
    const value = Number(full[1].replace(/\./g, ""));
    return value > 0 ? value : null;
  }
  return null;
}

export function menuNode(input: { groups: MenuCategory[]; title: string; locale: Locale }) {
  const sections = input.groups
    .filter((group) => group.items.length > 0)
    .map((group) => ({
      "@type": "MenuSection",
      name: group.name,
      hasMenuItem: group.items.map((item) => {
        const price = parseDisplayPrice(item.price);
        return {
          "@type": "MenuItem",
          name: item.name,
          ...(price !== null
            ? {
                offers: {
                  "@type": "Offer",
                  price,
                  priceCurrency: "IDR",
                  availability: item.soldOut ? SOLD_OUT : IN_STOCK,
                },
              }
            : {}),
        };
      }),
    }));
  if (sections.length === 0) return null;
  return {
    "@type": "Menu",
    name: input.title,
    inLanguage: input.locale,
    hasMenuSection: sections,
  };
}

/** Hanya produk berharga (angka > 0) yang menjadi `Product` (R-082). */
export function productNodes(input: {
  catalog: CatalogProduct[];
  origin: string;
  locale: Locale;
}) {
  const page = `${input.origin}${pathFor("products", input.locale)}`;
  return input.catalog
    .filter((p) => typeof p.basePrice === "number" && p.basePrice > 0)
    .map((p) => {
      const url = `${page}#${p.slug}`;
      return {
        "@type": "Product",
        name: p.title,
        url,
        ...(isHttps(p.image) ? { image: p.image!.trim() } : {}),
        brand: { "@id": orgId(input.origin) },
        offers: {
          "@type": "Offer",
          price: p.basePrice as number,
          priceCurrency: "IDR",
          availability: p.isSoldOut ? SOLD_OUT : IN_STOCK,
          url,
        },
      };
    });
}

export function faqNode(items: FaqItem[]) {
  if (items.length === 0) return null;
  return {
    "@type": "FAQPage",
    mainEntity: items.map((item) => ({
      "@type": "Question",
      name: item.q,
      acceptedAnswer: { "@type": "Answer", text: item.a },
    })),
  };
}

/** Satu `@graph`; simpul null atau undefined dibuang. Graf kosong punya `@graph` panjang 0. */
export function graph(...nodes: (object | null | undefined)[]) {
  return {
    "@context": "https://schema.org",
    "@graph": nodes.filter((node): node is object => node != null),
  };
}
