import type { Dictionary } from "@/i18n/dictionaries/id";

import "./products-head.css";

export interface JumpLink {
  href: string;
  label: string;
}

/**
 * Kepala halaman Produk (F-02 U2, U3), bentuk `split`: label tempat dan h1 dua bobot di kiri,
 * lede dan indeks tautan lompat di kanan. Tidak beranimasi masuk supaya h1 dicat segera (LCP).
 * Tautan ke seksi yang kosong tidak dikirim pemanggil, jadi tidak ada lompatan ke tempat kosong.
 */
export function ProductsHead({
  copy,
  jumps,
  navLabel,
}: {
  copy: Dictionary["products"]["head"];
  jumps: JumpLink[];
  navLabel: string;
}) {
  return (
    <section
      className="aa-sec pp-head"
      data-check="section"
      data-form="split"
      data-motion-mode="regular"
      aria-labelledby="products-h"
    >
      <div className="pp-head-title">
        <p className="aa-place">{copy.place}</p>
        <h1 id="products-h" className="aa-display">
          <span>{copy.strong}</span>
          <span>{copy.light}</span>
        </h1>
      </div>
      <div className="pp-head-side">
        <p className="pp-head-lede">{copy.lede}</p>
        {jumps.length > 0 ? (
          <nav aria-label={navLabel}>
            <ul className="pp-jumps">
              {jumps.map((jump) => (
                <li key={jump.href}>
                  <a href={jump.href}>
                    <span>{jump.label}</span>
                    {/* Penunjuk arah: tujuan ada di bawah, di halaman yang sama. */}
                    <svg width="14" height="14" viewBox="0 0 14 14" aria-hidden="true" focusable="false">
                      <path d="M7 1v11M2 7.5 7 12.5l5-5" fill="none" stroke="currentColor" strokeWidth="1.6" />
                    </svg>
                  </a>
                </li>
              ))}
            </ul>
          </nav>
        ) : null}
      </div>
    </section>
  );
}
