import { SocialIcon } from "@/components/ui/social-icons";
import type { Dictionary } from "@/i18n/dictionaries/id";

import type { HeadActions } from "../lib/contact-page";

import "./contact.css";

interface ContactHeadProps {
  copy: Dictionary["contacts"]["head"];
  actions: HeadActions;
  /** Nomor tampil di plakat; plakat tidak dirender bila kosong. */
  phone: string | null;
  address: string;
}

/**
 * Kepala halaman Kontak (F-06 U2), bentuk `split`. Cetak biru docs/design/sections/kontak.md §4.1:
 * kiri label tempat, h1 dua bobot, lede, dan aksi (WhatsApp sebagai tombol, telepon sebagai tautan);
 * kanan plakat nomor di atas bayang daun statis (elemen pendukung S1, aset pita kontak beranda).
 *
 * Aksi dari `headActions`: WhatsApp kosong atau bukan alamat WhatsApp jatuh ke telepon sebagai tombol,
 * keduanya kosong berarti tanpa aksi (K3). h1 adalah elemen LCP; tanpa animasi masuk.
 */
export function ContactHead({ copy, actions, phone, address }: ContactHeadProps) {
  const lede = copy.lede.trim();
  const { primary } = actions;
  const number = phone?.trim() ?? "";
  const place = address.trim();

  return (
    <section
      className="aa-sec ct-head"
      data-check="section"
      data-form="split"
      data-motion-mode="regular"
      aria-labelledby="contact-h"
    >
      <div className="ct-head-copy">
        <p className="aa-place">{copy.place}</p>
        <h1 id="contact-h" className="aa-display">
          <span>{copy.strong}</span>
          <span>{copy.light}</span>
        </h1>
        {lede ? <p className="ct-head-lede">{lede}</p> : null}
        {primary ? (
          <div className="ct-head-actions">
            {primary.kind === "whatsapp" ? (
              <a
                className="aa-btn"
                href={primary.href}
                target="_blank"
                rel="noopener noreferrer"
                data-check="primary-action"
              >
                <SocialIcon platform="whatsapp" size={20} />
                {copy.whatsapp}
              </a>
            ) : (
              <a className="aa-btn" href={primary.href} data-check="primary-action">
                {`${copy.call} ${primary.label}`}
              </a>
            )}
            {actions.phone ? (
              <a className="aa-link" href={actions.phone.href}>
                {`${copy.call} ${actions.phone.label}`}
              </a>
            ) : null}
          </div>
        ) : null}
      </div>

      {number ? (
        <div className="ct-plaque">
          <div className="ct-plaque-leaf" aria-hidden="true" />
          <p className="aa-place">{copy.call}</p>
          <p className="ct-plaque-number aa-display">{number}</p>
          {place ? <p className="ct-plaque-address">{place}</p> : null}
        </div>
      ) : null}
    </section>
  );
}
