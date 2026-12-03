import Link from "next/link";
import type { ReactNode } from "react";

import { SocialIcon } from "@/components/ui/social-icons";
import type { Dictionary } from "@/i18n/dictionaries/id";
import { fillTemplate, hoursSentence, wholesaleHref } from "@/modules/home/lib/home-preview";
import type { OutletInfo } from "@/modules/home/lib/outlet";
import type { PublicSettings } from "@/modules/home/lib/site-settings";

import "./buy-ways.css";

const STORE_NAME = { shopee: "Shopee", tokopedia: "Tokopedia" } as const;

/**
 * Seksi cara membeli (F-02 U10, U11), bentuk `band`: tiga jalan sejajar tanpa nomor, satu aksi per
 * jalan. Toko daring menaut ke `#kemasan` (tombol per produk ada di sana) dan ke halaman toko yang
 * diisi owner di /kontak (K16). Roastery Corner dari outlet HQ; kalimat jam hilang bila jam kosong.
 * Grosir lewat `wholesaleHref`: WhatsApp berpesan terisi, jatuh ke telepon, atau tanpa tautan (K9).
 */
export function BuyWays({
  copy,
  outlet,
  contact,
  stores,
  contactHref,
  packsHref,
}: {
  copy: Dictionary["products"]["buy"];
  outlet: OutletInfo;
  contact: PublicSettings["contact"];
  stores: PublicSettings["stores"];
  contactHref: string;
  packsHref: string | null;
}) {
  // Alamat diisi lebih dulu; `hoursSentence` lalu membuang kata "Buka" ganda dan setiap kalimat
  // yang placeholdernya kosong, termasuk kalimat alamat bila alamat kosong.
  const address = outlet.address.trim();
  const outletBody = hoursSentence(
    address ? copy.outlet.body.replaceAll("{address}", address) : copy.outlet.body,
    outlet.hours,
  );
  const wholesale = wholesaleHref({
    whatsapp: contact.whatsapp,
    phoneHref: contact.phoneHref,
    phone: contact.phone,
    message: copy.wholesale.message,
  });

  return (
    <section
      className="aa-sec pp-buy"
      id="cara-membeli"
      data-check="section"
      data-form="band"
      data-motion-mode="regular"
      data-enter="buy"
      aria-labelledby="buy-h"
    >
      <header className="aa-sec-head">
        <h2 id="buy-h" className="aa-display">
          <span className="aa-mline">
            <span>{copy.title}</span>
          </span>
        </h2>
      </header>
      <ul className="pp-ways">
        <BuyWay title={copy.online.title} body={copy.online.body}>
          {packsHref ? (
            <a className="aa-link" href={packsHref}>
              {copy.online.cta}
            </a>
          ) : null}
          {stores.map((store) => {
            const name = STORE_NAME[store.platform];
            return (
              <a
                key={store.platform}
                className="aa-link"
                href={store.url}
                target="_blank"
                rel="noopener noreferrer"
              >
                <SocialIcon platform={store.platform} size={16} />
                {fillTemplate(copy.online.store, { store: name })}
              </a>
            );
          })}
        </BuyWay>
        <BuyWay title={copy.outlet.title} body={outletBody}>
          <Link className="aa-link" href={contactHref}>
            {copy.outlet.cta}
          </Link>
        </BuyWay>
        <BuyWay title={copy.wholesale.title} body={copy.wholesale.body}>
          {wholesale?.kind === "whatsapp" ? (
            <a className="aa-link" href={wholesale.href} target="_blank" rel="noopener noreferrer">
              {copy.wholesale.cta}
            </a>
          ) : wholesale?.kind === "phone" ? (
            <a className="aa-link" href={wholesale.href}>
              {wholesale.label}
            </a>
          ) : null}
        </BuyWay>
      </ul>
    </section>
  );
}

/**
 * Satu jalan di pita bergaris rambut; dipakai ulang pita outlet halaman Menu (F-03 U9). `level`
 * mengikuti induknya: h3 di bawah h2 "Cara membeli", h2 di pita Menu yang tidak berjudul sendiri.
 */
export function BuyWay({
  title,
  body,
  children,
  level = "h3",
}: {
  title: string;
  body: string;
  children?: ReactNode;
  level?: "h2" | "h3";
}) {
  const Heading = level;
  return (
    <li className="pp-way">
      <Heading>{title}</Heading>
      {body ? <p>{body}</p> : null}
      <div className="pp-way-actions">{children}</div>
    </li>
  );
}
