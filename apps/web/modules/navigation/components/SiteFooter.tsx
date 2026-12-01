/* eslint-disable @next/next/no-img-element -- dua logo 40 px berukuran tetap. */
import Link from "next/link";

import { SocialIcon } from "@/components/ui/social-icons";
import type { Locale } from "@/i18n/config";
import type { OutletInfo } from "@/modules/home/lib/outlet";
import type { PublicSettings } from "@/modules/home/lib/site-settings";
import { pathFor, type SitePage } from "@/shared/constants/site-routes";

/** Nama platform untuk pembaca layar. Nama merek tidak diterjemahkan di bahasa mana pun. */
const SOCIAL_NAME: Record<string, string> = {
  instagram: "Instagram",
  facebook: "Facebook",
  tiktok: "TikTok",
  x: "X",
  youtube: "YouTube",
  threads: "Threads",
  linkedin: "LinkedIn",
  whatsapp: "WhatsApp",
};

export interface FooterLabels {
  tagline: string;
  pages: string;
  visit: string;
  follow: string;
  rights: string;
  products: string;
  menu: string;
  about: string;
  contact: string;
  home: string;
}

const PAGES: { page: SitePage; key: keyof FooterLabels }[] = [
  { page: "products", key: "products" },
  { page: "menu", key: "menu" },
  { page: "about", key: "about" },
  { page: "contact", key: "contact" },
];

/**
 * Footer situs publik arah A (F-01, U19).
 *
 * Alamat dan jam dari outlet HQ, tautan sosial dari setelan kontak, keduanya dari basis data
 * dengan cadangan konstanta (lib outlet dan site-settings). Sosial yang kosong tidak tampil, dan
 * kolom Ikuti hilang seluruhnya bila tidak ada satu pun. Setiap ikon berpasangan dengan nama
 * platform di `aria-label`, karena glifnya `aria-hidden`.
 *
 * Footer lama memuat kebun Semendo dan kata berjalan; keduanya keluar (Q-025, aturan visual 12).
 */
export function SiteFooter({
  locale,
  labels,
  outlet,
  social,
}: {
  locale: Locale;
  labels: FooterLabels;
  outlet: Pick<OutletInfo, "address" | "hours">;
  social: PublicSettings["social"];
}) {
  const links = social.filter((item) => item.url.trim() !== "");
  const year = new Date().getFullYear();

  return (
    <footer className="aa-footer">
      <div className="aa-footer-grid">
        <div>
          <div className="aa-footer-marks">
            <Link className="aa-brand" href={pathFor("home", locale)} aria-label={labels.home}>
              <img src="/brand/jangkar-mark.webp" alt="" width={40} height={40} />
              <span className="aa-brand-name">
                <strong>Jangkar</strong>
                <span>Coffee Industry</span>
              </span>
            </Link>
            <img src="/brand/keliling-mark.webp" alt="Jangkar Keliling" width={40} height={40} />
          </div>
          <p className="aa-footer-tagline">{labels.tagline}</p>
        </div>

        <nav aria-label={labels.pages}>
          <h2>{labels.pages}</h2>
          <ul>
            {PAGES.map(({ page, key }) => (
              <li key={page}>
                <Link href={pathFor(page, locale)}>{labels[key]}</Link>
              </li>
            ))}
          </ul>
        </nav>

        <div>
          <h2>{labels.visit}</h2>
          <address>
            {outlet.address.trim() ? <p>{outlet.address}</p> : null}
            {outlet.hours ? <p>{outlet.hours}</p> : null}
          </address>
        </div>

        {links.length > 0 ? (
          <div>
            <h2>{labels.follow}</h2>
            <div className="aa-footer-social">
              {links.map((item) => (
                <a
                  key={item.platform}
                  href={item.url}
                  target="_blank"
                  rel="noopener noreferrer"
                  aria-label={item.label ? `${SOCIAL_NAME[item.platform]} ${item.label}` : SOCIAL_NAME[item.platform]}
                >
                  <SocialIcon platform={item.platform} size={18} />
                </a>
              ))}
            </div>
          </div>
        ) : null}
      </div>
      <p className="aa-footer-rights">{labels.rights.replace("{year}", String(year))}</p>
    </footer>
  );
}
