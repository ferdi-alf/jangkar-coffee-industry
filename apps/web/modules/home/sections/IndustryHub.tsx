/* eslint-disable @next/next/no-img-element -- logo Jangkar Keliling 48 px berukuran tetap. */
import Link from "next/link";

import type { Locale } from "@/i18n/config";
import type { Dictionary } from "@/i18n/dictionaries/id";
import { hoursSentence, wholesaleHref } from "@/modules/home/lib/home-preview";
import type { OutletInfo } from "@/modules/home/lib/outlet";
import type { PublicSettings } from "@/modules/home/lib/site-settings";
import { pathFor } from "@/shared/constants/site-routes";

import "./industry-hub.css";

type Position = "nw" | "ne" | "sw" | "se";

interface NodeAction {
  href: string;
  label: string;
  external?: boolean;
}

/**
 * Satu jalan kopi di sekitar roastery (F-01, U16): judul h3, satu kalimat, dan satu tautan bila ada.
 * Tautan eksternal (WhatsApp) dibuka di tab baru; tautan telepon dan halaman situs tidak.
 */
function HubNode({
  pos,
  title,
  body,
  action,
  mark,
}: {
  pos: Position;
  title: string;
  body: string;
  action: NodeAction | null;
  mark?: React.ReactNode;
}) {
  return (
    <article className="aa-hub-node" data-pos={pos}>
      {mark}
      <h3>{title}</h3>
      {body ? <p>{body}</p> : null}
      {action ? (
        action.external ? (
          <a className="aa-link" href={action.href} target="_blank" rel="noopener noreferrer">
            {action.label}
          </a>
        ) : action.href.startsWith("/") ? (
          <Link className="aa-link" href={action.href}>
            {action.label}
          </Link>
        ) : (
          <a className="aa-link" href={action.href}>
            {action.label}
          </a>
        )
      ) : null}
    </article>
  );
}

/**
 * Seksi Coffee Industry beranda (F-01, U15): roastery Sako di pusat, empat jalan ke cangkir di
 * sekelilingnya, dihubungkan garis rambut emas.
 *
 * Bentuk graph, bukan empat kartu sejajar: isinya relasi satu sumber ke empat kanal, dan kartu
 * sejajar akan menyembunyikan bahwa semuanya berasal dari satu mesin. Di ponsel garis diagonal
 * dihitung ulang menjadi satu tulang tegak dengan cabang pendek ke tiap simpul, bukan dibuang,
 * karena relasinya yang membawa makna.
 *
 * Kosong yang aman (K10): jam buka kosong membuat kalimat jam hilang; WhatsApp kosong jatuh ke
 * telepon HQ dengan nomornya sebagai label; tanpa keduanya simpul grosir tanpa tautan. Tidak ada
 * tautan yang menuju alamat kosong. Outlet sengaja tanpa tautan, karena seksi Kontak tepat sesudah
 * Tentang sudah membawa alamat dan jalannya.
 */
export function IndustryHub({
  copy,
  outlet,
  contact,
  locale,
}: {
  copy: Dictionary["home"]["industry"];
  outlet: Pick<OutletInfo, "hours">;
  contact: PublicSettings["contact"];
  locale: Locale;
}) {
  const wholesale = wholesaleHref({
    whatsapp: contact.whatsapp,
    phoneHref: contact.phoneHref,
    phone: contact.phone,
    message: copy.wholesale.message,
  });
  const wholesaleAction: NodeAction | null =
    wholesale === null
      ? null
      : wholesale.kind === "whatsapp"
        ? { href: wholesale.href, label: copy.wholesale.cta, external: true }
        : { href: wholesale.href, label: wholesale.label };

  return (
    <section
      className="aa-sec aa-industry"
      data-check="section"
      data-form="graph"
      data-motion-mode="regular"
      data-width="wide"
      data-enter="graph"
      aria-labelledby="home-industry-h"
    >
      <div className="aa-sec-head">
        <p className="aa-place">{copy.place}</p>
        <h2 id="home-industry-h" className="aa-display">
          <span className="aa-mline">
            <span>{copy.strong}</span>
          </span>
          <span className="aa-mline">
            <span>{copy.light}</span>
          </span>
        </h2>
      </div>

      <div className="aa-hub">
        {/* Garis dari pusat ke tengah tiap simpul. `pathLength` 1 membuat stroke-dashoffset bekerja
            dalam satuan pecahan, jadi garis tergambar dengan durasi sama apa pun panjangnya. */}
        <svg className="aa-hub-lines" viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true" focusable="false">
          <line x1="50" y1="50" x2="16" y2="14" pathLength={1} />
          <line x1="50" y1="50" x2="84" y2="14" pathLength={1} />
          <line x1="50" y1="50" x2="16" y2="86" pathLength={1} />
          <line x1="50" y1="50" x2="84" y2="86" pathLength={1} />
        </svg>

        <div className="aa-hub-core">
          <i aria-hidden="true" />
          <p className="aa-hub-core-title">{copy.hubTitle}</p>
          <p className="aa-hub-core-body">{copy.hubBody}</p>
        </div>

        <HubNode pos="nw" title={copy.outlet.title} body={hoursSentence(copy.outlet.body, outlet.hours)} action={null} />
        <HubNode
          pos="ne"
          title={copy.keliling.title}
          body={copy.keliling.body}
          action={{ href: pathFor("keliling", locale), label: copy.keliling.cta }}
          mark={<img className="aa-hub-mark" src="/brand/keliling-mark.webp" alt="" width={48} height={48} />}
        />
        <HubNode pos="sw" title={copy.wholesale.title} body={copy.wholesale.body} action={wholesaleAction} />
        <HubNode
          pos="se"
          title={copy.marketplace.title}
          body={copy.marketplace.body}
          action={{ href: pathFor("products", locale, "cara-membeli"), label: copy.marketplace.cta }}
        />
      </div>
    </section>
  );
}
