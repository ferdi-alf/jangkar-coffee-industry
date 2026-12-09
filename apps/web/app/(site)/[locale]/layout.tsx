import type { Metadata, Viewport } from "next";
import { Archivo, Geist, Geist_Mono } from "next/font/google";
import { notFound } from "next/navigation";

import "../../globals.css";
import "@/modules/navigation/site-shell.css";
import { cn } from "@/lib/utils";
import { LOCALES, isLocale, type Locale } from "@/i18n/config";
import { getSiteDictionary } from "@/i18n/site-dictionary";
import { SiteFooter } from "@/modules/navigation/components/SiteFooter";
import { SiteHeader } from "@/modules/navigation/components/SiteHeader";
import { getHeadquarters } from "@/modules/home/lib/outlet";
import { getSiteSettings } from "@/modules/home/lib/site-settings";
import { JsonLd } from "@/shared/seo/JsonLd";
import { SITE_NAME, siteOrigin } from "@/shared/seo/page-metadata";
import { graph, organizationNode, websiteNode } from "@/shared/seo/structured-data";

/**
 * Layout akar SITUS PUBLIK, dan sekaligus layout locale.
 *
 * TIDAK ADA app/layout.tsx di atas ini, dan itu disengaja. Berkas inilah yang
 * merender `<html>` dan `<body>` untuk seluruh rute publik. Kalau ada layout
 * akar tunggal di atasnya, `lang` tidak bisa mengikuti locale, dan atribut itu
 * yang dipakai pembaca layar untuk memilih suara yang benar.
 *
 * KENAPA ADA DI DALAM GROUP `(site)`. Panel admin tidak berprefiks locale, jadi
 * ia butuh layout akar sendiri dengan `lang` tetap. Next hanya mengizinkan dua
 * layout akar bila keduanya berada di route group tingkat atas, karena itu
 * rute publik pindah dari `app/[locale]` ke `app/(site)/[locale]` dan admin
 * duduk di `app/(admin)`. Group tidak muncul di URL, jadi `/id` tetap `/id`.
 *
 * Konsekuensi yang perlu diingat: berpindah antara situs publik dan panel admin
 * adalah muat dokumen penuh, bukan navigasi sisi klien, karena keduanya berakar
 * pada `<html>` yang berbeda. Itu justru yang diinginkan di sini, `lang` dan
 * seluruh gaya panel memang harus ditukar total.
 */

/**
 * Aturan tipografi, lihat CLAUDE.md.
 *
 * TIDAK ADA font serif. Geist dan Geist Mono sama-sama grotesk tanpa serif.
 *
 * `display: "optional"`, BUKAN "swap". Jangan dikembalikan tanpa mengukur ulang.
 * Terukur: dengan "swap", font body tiba setelah paint pertama pada koneksi
 * lambat, `.lede` berpindah dari tiga baris ke empat, dan seluruh isi di
 * bawahnya bergeser 27px. Di 360px itu CLS 0.1609, melewati pagar 0.1. Dengan
 * "optional" CLS nol di seluruh rentang bandwidth yang diuji.
 */
const geist = Geist({ subsets: ["latin"], variable: "--font-sans", display: "optional" });

// Beranda arah A tidak memakai Geist Mono (`.aa-mono` memakai Geist); tidak diunduh di awal sampai halaman lain
// memakainya, supaya halaman memuat paling banyak dua keluarga di awal (gate F-01).
const mono = Geist_Mono({ subsets: ["latin"], variable: "--font-mono", display: "swap", preload: false });

/**
 * Display arah A "Lantai sangrai": Archivo dengan sumbu lebar, untuk judul dan nama merek saja.
 * `optional` dengan alasan yang sama dengan Geist di atas: judul yang berganti lebar setelah paint
 * pertama menggeser seluruh isi di bawahnya, dan judul pembuka adalah kandidat LCP.
 */
const display = Archivo({ subsets: ["latin"], axes: ["wdth"], variable: "--font-display", display: "optional" });

export function generateStaticParams() {
  return LOCALES.map((locale) => ({ locale }));
}

/**
 * Metadata DASAR seluruh situs publik, dari basis data dengan kamus sebagai cadangan.
 *
 * Layout hanya memasang yang benar-benar bersama: `metadataBase` dari host kanonik, templat judul, deskripsi
 * cadangan, kata kunci, ikon, dan `noindex` saat pengindeksan dimatikan di /seo. Kanonik, `hreflang`, og, dan
 * twitter ditulis SETIAP HALAMAN lewat `pageMetadata` (shared/seo/page-metadata.ts), termasuk beranda di
 * `page.tsx`. Alasannya aturan penggabungan Next: `openGraph` halaman menimpa milik layout seutuhnya, jadi
 * dulu halaman selain beranda kehilangan `og:site_name` dan twitter-nya membawa judul beranda (F-07,
 * terukur 2026-12-09). Halaman 404 mewarisi bagian ini saja, tanpa kanonik.
 *
 * Gambar berbagi cadangan ada di `public/og/jangkar.jpg` dan dirujuk eksplisit oleh `pageMetadata`: berkas
 * konvensi `app/opengraph-image.jpg` tidak pernah terpasang karena tidak ada layout akar di `app/`.
 */
export async function generateMetadata({
  params,
}: {
  params: Promise<{ locale: string }>;
}): Promise<Metadata> {
  const { locale } = await params;
  if (!isLocale(locale)) return {};

  const [dict, settings] = await Promise.all([
    getSiteDictionary(locale),
    getSiteSettings(locale),
  ]);
  const { seo } = settings;

  return {
    metadataBase: new URL(siteOrigin(settings)),
    title: { default: seo.title.trim() || dict.meta.title, template: `%s · ${SITE_NAME}` },
    description: seo.description.trim() || dict.meta.description,
    /* Kata kunci disimpan sebagai satu string dipisah koma karena itu yang
       diketik manusia di satu medan. Potongan kosong dibuang. */
    keywords: seo.keywords
      ? seo.keywords
          .split(",")
          .map((k) => k.trim())
          .filter(Boolean)
      : undefined,
    ...(seo.faviconUrl ? { icons: { icon: seo.faviconUrl } } : {}),
    /* `robots` hanya dipasang saat pengindeksan dimatikan; bawaan Next sudah mengizinkan indeks. */
    ...(seo.robotsIndex ? {} : { robots: { index: false, follow: false } }),
  };
}

/**
 * `themeColor` MENGIKUTI SETELAN SEO di panel.
 *
 * Sesi sebelumnya menulis di sini bahwa ini mustahil karena `viewport` adalah
 * ekspor statis. Itu KELIRU: Next punya `generateViewport`, yang boleh
 * asinkron dan boleh mengambil data, persis seperti generateMetadata. Yang
 * benar adalah keduanya tidak boleh diekspor bersamaan dari satu segmen, jadi
 * ekspor `viewport` diganti fungsi ini.
 *
 * Warna dari basis data dipakai apa adanya; kalau kosong ia jatuh ke warna
 * ground palet crest.
 */
export async function generateViewport({
  params,
}: {
  params: Promise<{ locale: string }>;
}): Promise<Viewport> {
  const { locale } = await params;
  if (!isLocale(locale)) return { themeColor: "#FBFAF8" };
  const { seo } = await getSiteSettings(locale);
  return { themeColor: seo.themeColor || "#FBFAF8" };
}

export default async function LocaleLayout({
  children,
  params,
}: {
  children: React.ReactNode;
  params: Promise<{ locale: string }>;
}) {
  const { locale } = await params;
  if (!isLocale(locale)) notFound();
  /* Ketiganya di-cache fetch Next 300 detik dan dipakai ulang halaman, jadi memanggilnya di layout
     tidak menambah permintaan ke API per halaman. */
  const [dict, settings, outlet] = await Promise.all([
    getSiteDictionary(locale),
    getSiteSettings(locale),
    getHeadquarters(locale),
  ]);
  const { nav, footer } = dict;
  const origin = siteOrigin(settings);
  const pageLabels = { products: nav.products, menu: nav.menu, about: nav.about, contact: nav.contact, home: nav.home };

  return (
    <html lang={locale} data-style="minimalism" className={cn(mono.variable, "font-sans", geist.variable, display.variable)}>
      {/* `.aa` membawa token arah A (modules/navigation/site-shell.css). */}
      <body className="aa">
        {/* Simpul bersama ditulis sekali di sini; simpul halaman ada di modul halamannya (F-08). */}
        <JsonLd graph={graph(organizationNode({ settings, origin, locale }), websiteNode({ settings, origin, locale }))} />
        <SiteHeader
          locale={locale as Locale}
          labels={{ ...pageLabels, open: nav.open, close: nav.close, aria: nav.aria, language: nav.language }}
        />
        {children}
        <SiteFooter
          locale={locale as Locale}
          labels={{ ...pageLabels, tagline: footer.tagline, pages: footer.pages, visit: footer.visit, follow: footer.follow, rights: footer.rights }}
          outlet={outlet}
          social={settings.social}
        />
      </body>
    </html>
  );
}
