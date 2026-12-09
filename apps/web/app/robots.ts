import type { MetadataRoute } from "next";
import { getSiteSettings } from "@/modules/home/lib/site-settings";
import { robotsRules } from "@/shared/seo/crawl";
import { siteOrigin } from "@/shared/seo/page-metadata";

// Saklar indeks di /seo harus tercermin setelah ISR, bukan beku saat build (K7).
export const revalidate = 300;

export default async function robots(): Promise<MetadataRoute.Robots> {
  const settings = await getSiteSettings("id");
  return robotsRules(siteOrigin(settings), settings.seo.robotsIndex);
}
