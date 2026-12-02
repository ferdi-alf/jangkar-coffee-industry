import Link from "next/link";
import type { CSSProperties } from "react";

import type { Locale } from "@/i18n/config";
import type { Dictionary } from "@/i18n/dictionaries/id";
import { pathFor } from "@/shared/constants/site-routes";

import { GlassSheen } from "./GlassSheen";
import { CONTOUR_BOX, ORIGIN_CONTOURS } from "./origin-contours";
import "./origin-card.css";

type ProductsCopy = Dictionary["home"]["products"];

/**
 * Kartu asal Produk, kaca pekat (E2c tahap 4, langkah 4b; Ferdi 2026-12-02: "solid liquidglass, beserta
 * lengkungannya ... jangan biji kopi"). Isi seluruhnya dari kamus: angka raksasa = jumlah asal yang
 * DIHITUNG dari kedua daftar, garis tegak dua titik Robusta lalu Arabika dengan daerahnya, judul sel, dan
 * tombol. Kontur emas di kanan atas adalah garis ketinggian dataran tinggi tempat kopinya tumbuh; ia
 * tergambar saat kartu masuk layar (`data-enter="origin"`, HomeReveal).
 *
 * `home.origins.lede` sengaja TIDAK dipakai: seksi roda asal tepat sesudah Produk membawa kalimat yang sama.
 */
export function OriginCard({ copy, locale }: { copy: ProductsCopy; locale: Locale }) {
  const groups = [
    { key: "robusta", label: copy.robustaLabel, names: copy.robusta.filter((n) => n.trim()) },
    { key: "arabika", label: copy.arabikaLabel, names: copy.arabika.filter((n) => n.trim()) },
  ].filter((g) => g.names.length > 0);
  const total = groups.reduce((sum, g) => sum + g.names.length, 0);

  return (
    <aside className="aa-origin-card" data-slot="origin" data-enter="origin" aria-labelledby="home-origins-card-h">
      <GlassSheen />
      <span className="aa-origin-dots" aria-hidden="true" />
      <svg
        className="aa-origin-contours"
        viewBox={`0 0 ${CONTOUR_BOX.w} ${CONTOUR_BOX.h}`}
        preserveAspectRatio="xMaxYMin slice"
        aria-hidden="true"
        focusable="false"
      >
        {ORIGIN_CONTOURS.map((c, i) => (
          <path
            key={c.index}
            d={c.d}
            pathLength={1}
            data-bright={c.bright ? "" : undefined}
            style={{ "--o": c.opacity, "--w": c.width, "--i": i } as CSSProperties}
          />
        ))}
      </svg>

      <div className="aa-origin-grid">
        {total > 0 ? (
          <p className="aa-origin-count" aria-hidden="true">
            <span>{total}</span>
          </p>
        ) : null}

        {groups.length > 0 ? (
          <ol className="aa-origin-line">
            {groups.map((g) => (
              <li key={g.key} data-kind={g.key}>
                <span className="aa-origin-node" aria-hidden="true" />
                <p className="aa-origin-kind aa-mono">
                  {g.label}
                  <span aria-hidden="true"> · </span>
                  <span className="aa-origin-n">{g.names.length}</span>
                </p>
                <p className="aa-origin-places">
                  {/* Nama dan titik pemisahnya tidak dipatahkan; baris boleh patah di spasi sesudah pemisah. */}
                  {g.names.map((name, i) => (
                    <span key={`${i}-${name}`}>
                      <span className="aa-origin-place">
                        {name}
                        {i < g.names.length - 1 ? <span className="aa-origin-sep" aria-hidden="true">{" ·"}</span> : null}
                      </span>
                      {i < g.names.length - 1 ? " " : null}
                    </span>
                  ))}
                </p>
              </li>
            ))}
          </ol>
        ) : null}

        <div className="aa-origin-foot">
          <h3 id="home-origins-card-h" className="aa-origin-title">
            {copy.originsTitle}
          </h3>
          {/* Aksi utama halaman dipegang hero, jadi tautan ini tanpa data-check="primary-action". */}
          <Link className="aa-btn" href={pathFor("products", locale)}>
            {copy.cta}
            <svg
              width="16"
              height="16"
              viewBox="0 0 16 16"
              fill="none"
              stroke="currentColor"
              strokeWidth="1.6"
              strokeLinecap="round"
              strokeLinejoin="round"
              aria-hidden="true"
            >
              <path d="M3 8h10M9 4l4 4-4 4" />
            </svg>
          </Link>
        </div>
      </div>
    </aside>
  );
}
