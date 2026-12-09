import type { MetadataRoute } from "next";
import { getSiteSettings } from "@/modules/home/lib/site-settings";
import { sitemapEntries } from "@/shared/seo/crawl";
import { siteOrigin } from "@/shared/seo/page-metadata";

// Mengikuti ISR situs: host kanonik dari /seo ikut berubah dalam lima menit.
export const revalidate = 300;

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const settings = await getSiteSettings("id");
  return sitemapEntries(siteOrigin(settings));
}
