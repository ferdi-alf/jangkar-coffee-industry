import Link from "next/link";

import type { Dictionary } from "@/i18n/dictionaries/id";
import type { Locale } from "@/i18n/config";
import { pickInstagram } from "@/modules/home/lib/contact-band";
import type { OutletInfo } from "@/modules/home/lib/outlet";
import type { PublicSettings } from "@/modules/home/lib/site-settings";
import { pathFor } from "@/shared/constants/site-routes";

import { AmbientLayer } from "./AmbientLayer";
import "./contact-band.css";

interface ContactBandProps {
  copy: Dictionary["home"]["contact"];
  outlet: OutletInfo;
  contact: PublicSettings["contact"];
  social: PublicSettings["social"];
  locale: Locale;
}

/** Teks tampilan tautan sosial: label bila ada, kalau tidak host dan path tanpa skema. */
function socialText(label: string | null, url: string): string {
  if (label && label.trim()) return label.trim();
  try {
    const parsed = new URL(url);
    return `${parsed.host}${parsed.pathname}`.replace(/\/$/, "");
  } catch {
    return url;
  }
}

/** Nilai kosong atau hanya spasi dianggap tidak ada. */
function filled(value: string | null | undefined): value is string {
  return typeof value === "string" && value.trim().length > 0;
}

/**
 * Seksi 7 beranda: pita fakta dengan satu aksi. Alamat hanya teks, tanpa peta
 * dan tanpa tombol arah (R-083). Fakta yang datanya kosong tidak dirender sama
 * sekali, supaya tidak ada dd kosong atau tautan ke alamat kosong.
 */
export function ContactBand({ copy, outlet, contact, social, locale }: ContactBandProps) {
  const instagram = pickInstagram(social);

  return (
    <section
      className="aa-sec aa-contact"
      data-check="section"
      data-form="band"
      data-motion-mode="regular"
      data-width="content"
      data-enter="band"
      aria-labelledby="home-contact-h"
    >
      {/* Bayang daun di latar pita, di belakang teks. Hiasan. */}
      <AmbientLayer className="aa-contact-leaf" />
      <div className="aa-contact-head aa-sec-head">
        {filled(outlet.name) ? <p className="aa-place aa-mono">{`HQ ${outlet.name}`}</p> : null}
        <h2 id="home-contact-h" className="aa-display">
          <span className="aa-mline"><span>{copy.strong}</span></span>
          <span className="aa-mline"><span>{copy.light}</span></span>
        </h2>
      </div>

      <dl className="aa-contact-facts">
        {filled(outlet.address) ? (
          <div>
            <dt>{copy.address}</dt>
            <dd>{outlet.address}</dd>
          </div>
        ) : null}
        {filled(outlet.hours) ? (
          <div>
            <dt>{copy.hours}</dt>
            <dd>{outlet.hours}</dd>
          </div>
        ) : null}
        {filled(contact.phone) ? (
          <div>
            <dt>{copy.phone}</dt>
            <dd>
              {filled(contact.phoneHref) ? (
                <a href={contact.phoneHref}>{contact.phone}</a>
              ) : (
                contact.phone
              )}
            </dd>
          </div>
        ) : null}
        {instagram ? (
          <div>
            <dt>{copy.social}</dt>
            <dd>
              <a href={instagram.url} target="_blank" rel="noopener noreferrer">
                {socialText(instagram.label, instagram.url)}
              </a>
            </dd>
          </div>
        ) : null}
      </dl>

      <div className="aa-contact-actions">
        <Link className="aa-btn" href={pathFor("contact", locale)}>
          {copy.cta}
          <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
            <path d="M5 12h14M13 6l6 6-6 6" />
          </svg>
        </Link>
      </div>
    </section>
  );
}
