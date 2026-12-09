import type { MetadataRoute } from "next";
import { SITE_PAGES, SITE_ROUTES } from "@/shared/constants/site-routes";

/**
 * Peta situs: 6 halaman kali dua bahasa = 12 alamat mutlak, tiap entri membawa
 * pasangan bahasanya dan x-default ke versi Indonesia. Sengaja tanpa `lastModified`
 * (tidak ada tanggal ubah yang jujur per halaman). Panel, /arah, dan 404 tidak masuk.
 */
export function sitemapEntries(origin: string): MetadataRoute.Sitemap {
  const entries: MetadataRoute.Sitemap = [];
  for (const page of SITE_PAGES) {
    const paths = SITE_ROUTES[page];
    const languages = {
      id: origin + paths.id,
      en: origin + paths.en,
      "x-default": origin + paths.id,
    };
    entries.push({ url: languages.id, alternates: { languages } });
    entries.push({ url: languages.en, alternates: { languages } });
  }
  return entries;
}

/**
 * Aturan robots. Panel dan /arah TIDAK dilarang di sini: keduanya noindex, dan
 * larangan di robots membuat perayap tak pernah membaca noindex itu.
 */
export function robotsRules(origin: string, index: boolean): MetadataRoute.Robots {
  if (!index) {
    return { rules: { userAgent: "*", disallow: "/" } };
  }
  return {
    rules: { userAgent: "*", allow: "/", disallow: "/api/" },
    sitemap: `${origin}/sitemap.xml`,
  };
}
