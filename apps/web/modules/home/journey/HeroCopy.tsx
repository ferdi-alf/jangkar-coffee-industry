import Link from "next/link";

import type { Dictionary } from "@/i18n/dictionaries/id";

/**
 * Teks pembuka beranda (F-01, U6): label tempat, h1 dua bobot, lede, dua aksi, tiga fakta.
 *
 * Satu-satunya h1 halaman. Barisnya `aria-hidden` dan h1 membawa kalimat utuh lewat `aria-label`,
 * karena baris dipecah untuk animasi topeng dan pembaca layar tidak boleh membacanya terpotong.
 * Aksi utama "Lihat produk" bertanda `data-check="primary-action"`; aksi kedua sengaja lebih
 * tenang, berupa tautan.
 */
export function HeroCopy({
  hero,
  primaryHref,
  secondaryHref,
}: {
  hero: Dictionary["home"]["hero"];
  primaryHref: string;
  secondaryHref: string;
}) {
  const facts = [hero.facts.origins, hero.facts.batch, hero.facts.served];

  return (
    <div className="aa-copy">
      <p className="aa-place aa-mono">{hero.place}</p>
      <h1 id="home-h1" className="aa-h1 aa-display" data-check="hero-headline" aria-label={`${hero.strong} ${hero.light}`}>
        <span className="aa-line aa-strong" aria-hidden="true">
          <span>{hero.strong}</span>
        </span>
        <span className="aa-line aa-light" aria-hidden="true">
          <span>{hero.light}</span>
        </span>
      </h1>
      <div className="aa-foot">
        <p className="aa-lede">{hero.lede}</p>
        <div className="aa-actions">
          <Link className="aa-btn" href={primaryHref} data-check="primary-action">
            {hero.primary}
            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" aria-hidden="true">
              <path d="M5 12h14M13 6l6 6-6 6" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
            </svg>
          </Link>
          <Link className="aa-link" href={secondaryHref}>
            {hero.secondary}
          </Link>
        </div>
        <ul className="aa-facts" data-mobile="condense">
          {facts.map((fact) => (
            <li key={fact.value}>
              <strong>{fact.value}</strong>
              <span>{fact.label}</span>
            </li>
          ))}
        </ul>
      </div>
    </div>
  );
}
