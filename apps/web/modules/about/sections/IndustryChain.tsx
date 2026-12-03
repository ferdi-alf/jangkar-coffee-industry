import Image from "next/image";
import Link from "next/link";

import type { Dictionary } from "@/i18n/dictionaries/id";
import type { WholesaleLink } from "@/modules/home/lib/home-preview";

// Garis, titik, dan gerak rantai beranda; seksi ini hanya memperluasnya ke enam mata (about.css).
import "@/modules/home/sections/about-preview.css";

/** Urutan rantai tetap, dari kebun ke grosir. Kuncinya juga jalur isi di panel (`company.chain.<kunci>`). */
export const CHAIN_LINKS = ["kebun", "roastery", "kemasan", "outlet", "keliling", "grosir"] as const;
export type ChainKey = (typeof CHAIN_LINKS)[number];

/**
 * Rantai industri (F-05 U9), bentuk `timeline`: pola rantai beranda yang disetujui (garis emas, titik roastery
 * terisi, logo Keliling di titiknya) diperluas ke enam mata, masing-masing satu tautan ke halamannya (K10). Mata
 * berjudul kosong di panel tidak dirender. Grosir memakai tautan WhatsApp yang sama dengan halaman Produk; tanpa
 * WhatsApp jatuh ke telepon, tanpa keduanya mata grosir tampil tanpa tautan. Cetak biru tentang.md §4.5.
 */
export function IndustryChain({
  copy,
  routes,
  wholesale,
}: {
  copy: Dictionary["company"]["chain"];
  routes: Record<Exclude<ChainKey, "grosir">, string>;
  wholesale: WholesaleLink | null;
}) {
  const links = CHAIN_LINKS.map((key) => ({ key, ...copy[key] })).filter((l) => l.title.trim());
  return (
    <section
      id="rantai"
      tabIndex={-1}
      className="aa-sec ab-chain"
      data-check="section"
      data-form="timeline"
      data-motion-mode="regular"
      data-enter="chain"
      aria-labelledby="about-chain-h"
    >
      <header className="aa-sec-head">
        <p className="aa-place">{copy.place}</p>
        <h2 id="about-chain-h" className="aa-display">
          <span className="aa-mline">
            <span>{copy.strong}</span>
          </span>
          <span className="aa-mline">
            <span>{copy.light}</span>
          </span>
        </h2>
      </header>
      {links.length > 0 ? (
        <ol
          className="aa-chain-line ab-chain-line"
          data-deco-reason="titik mata rantai di satu garis penghubung: posisinya sama karena semuanya berada di garis yang sama"
        >
          {links.map((link) => (
            <li key={link.key} data-step={link.key}>
              <i aria-hidden="true" />
              <h3>
                {/* Logo sub-brand di depan judulnya, bukan di garis: di garis ia terbaca sebagai titik kedua. */}
                {link.key === "keliling" ? (
                  <Image className="ab-chain-logo" src="/brand/keliling-logo.webp" alt="" width={44} height={44} loading="lazy" />
                ) : null}
                {link.title}
              </h3>
              {link.body.trim() ? <p>{link.body}</p> : null}
              <ChainCta chainKey={link.key} label={link.cta} routes={routes} wholesale={wholesale} />
            </li>
          ))}
        </ol>
      ) : null}
    </section>
  );
}

function ChainCta({
  chainKey,
  label,
  routes,
  wholesale,
}: {
  chainKey: ChainKey;
  label: string;
  routes: Record<Exclude<ChainKey, "grosir">, string>;
  wholesale: WholesaleLink | null;
}) {
  if (chainKey === "grosir") {
    if (wholesale?.kind === "whatsapp") {
      return (
        <a className="aa-link" href={wholesale.href} target="_blank" rel="noopener noreferrer">
          {label}
        </a>
      );
    }
    if (wholesale?.kind === "phone") {
      return (
        <a className="aa-link" href={wholesale.href}>
          {wholesale.label}
        </a>
      );
    }
    return null;
  }
  const href = routes[chainKey];
  // Roastery menaut ke seksi proses di halaman ini: jangkar biasa, bukan navigasi Next.
  return href.startsWith("#") ? (
    <a className="aa-link" href={href}>
      {label}
    </a>
  ) : (
    <Link className="aa-link" href={href}>
      {label}
    </Link>
  );
}
