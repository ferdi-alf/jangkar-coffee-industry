import { safeSocial } from "@/modules/contact/lib/contact-page";

/**
 * Pilih tautan Instagram untuk pita kontak beranda. Hanya URL `https:` yang lolos
 * (skema lain seperti `javascript:` dan `http:` dibuang), yang pertama menang.
 */
export function pickInstagram<T extends { platform: string; url: string }>(social: T[]): T | null {
  const candidates = social.filter((entry) => entry.platform === "instagram");
  return safeSocial(candidates)[0] ?? null;
}
