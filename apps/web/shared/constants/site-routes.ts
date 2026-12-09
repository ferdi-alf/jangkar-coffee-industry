import type { Locale } from "@/i18n/config";

/**
 * Daftar alamat halaman publik, satu sumber kebenaran.
 *
 * Dipakai header situs, pengalih bahasa, dan tautan di beranda. F-07 dan F-08
 * memakai daftar yang sama, jadi halaman baru ditambahkan DI SINI.
 *
 * Slug bahasa Indonesia dan Inggris berbeda dengan sengaja (desain sistem:
 * Produk ada di /id/produk dan /en/products), sehingga pengalih bahasa tidak
 * boleh sekadar mengganti prefiks locale. Ia mencari pasangan lewat `pairOf`.
 */
export const SITE_PAGES = [
  "home",
  "products",
  "menu",
  "keliling",
  "about",
  "contact",
] as const;

export type SitePage = (typeof SITE_PAGES)[number];

export const SITE_ROUTES: Record<SitePage, Record<Locale, string>> = {
  home: { id: "/id", en: "/en" },
  products: { id: "/id/produk", en: "/en/products" },
  menu: { id: "/id/menu", en: "/en/menu" },
  keliling: { id: "/id/menu/keliling", en: "/en/menu/keliling" },
  about: { id: "/id/tentang", en: "/en/about" },
  contact: { id: "/id/kontak", en: "/en/contact" },
};

/** Alamat sebuah halaman; `hash` opsional ditambahkan sebagai `#hash`. */
export function pathFor(page: SitePage, locale: Locale, hash?: string): string {
  const path = SITE_ROUTES[page][locale];
  return hash ? `${path}#${hash}` : path;
}

/**
 * Mencari halaman milik sebuah alamat, dalam bahasa mana pun. Query, hash,
 * dan garis miring penutup diabaikan; pencocokan persis pada path halaman.
 * Alamat tak dikenal (termasuk locale tak dikenal) jatuh ke beranda.
 */
export function pairOf(pathname: string): {
  page: SitePage;
  paths: Record<Locale, string>;
} {
  let path = pathname.split("#")[0].split("?")[0];
  if (path.length > 1) path = path.replace(/\/+$/, "");

  for (const page of SITE_PAGES) {
    const paths = SITE_ROUTES[page];
    if (paths.id === path || paths.en === path) {
      return { page, paths };
    }
  }
  return { page: "home", paths: SITE_ROUTES.home };
}

/**
 * Alamat dalam halaman tidak ditemukan (F-07 K16). `proxy.ts` menulis ulang setiap alamat berprefiks locale
 * yang bukan halaman situs ke sini DENGAN status 404, jadi pengunjung tetap melihat alamat yang ia ketik.
 * Alamat ini sendiri tidak ada di daftar, sehingga membukanya langsung juga 404.
 */
export const NOT_FOUND_PATH: Record<Locale, string> = {
  id: "/id/tidak-ditemukan",
  en: "/en/tidak-ditemukan",
};

/** Apakah alamat ini salah satu halaman situs DALAM bahasanya sendiri. Garis miring penutup diabaikan. */
export function isSitePath(pathname: string, locale: Locale): boolean {
  const path = pathname.length > 1 ? pathname.replace(/\/+$/, "") : pathname;
  return SITE_PAGES.some((page) => SITE_ROUTES[page][locale] === path);
}
