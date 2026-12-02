import Image from "next/image";
import Link from "next/link";

import type { Dictionary } from "@/i18n/dictionaries/id";
import type { Locale } from "@/i18n/config";
import { fillTemplate, type PreviewDrink } from "@/modules/home/lib/home-preview";
import { pathFor } from "@/shared/constants/site-routes";

import "./menu-preview.css";

interface MenuPreviewProps {
  copy: Dictionary["home"]["menu"];
  /** Keluaran pickDrinks: paling banyak enam, dari kategori pertama. */
  drinks: PreviewDrink[];
  /** Keluaran countMenuItems; 0 membuang kalimat jumlah dari lede. */
  count: number;
  locale: Locale;
}

/**
 * Seksi 4 beranda: grinder sebagai still di atas lantai lembut, enam minuman
 * pertama di sampingnya. Komponen server murni; gerak masuknya memakai
 * data-enter="stage" yang digerakkan HomeReveal milik halaman.
 */
export function MenuPreview({ copy, drinks, count, locale }: MenuPreviewProps) {
  return (
    <section
      className="aa-sec aa-menu"
      data-check="section"
      data-form="stage"
      data-motion-mode="regular"
      data-width="split"
      data-enter="stage"
      aria-labelledby="home-menu-h"
    >
      {/* GrinderStill: still 1200 x 1200; lantai hanya hiasan. Label grinder dicabut (Ferdi 2026-12-02). */}
      <div className="aa-menu-stage">
        <div className="aa-menu-floor" aria-hidden="true" />
        <Image
          src="/arah/grinder-kanan.webp"
          alt={copy.grinderAlt}
          width={1200}
          height={1200}
          sizes="(max-width: 1023px) 100vw, 36vw"
        />
        <span className="aa-menu-heap" aria-hidden="true" />
      </div>

      <div className="aa-menu-copy">
        <p className="aa-place aa-mono">{copy.place}</p>
        <h2 id="home-menu-h" className="aa-display">
          <span className="aa-mline"><span>{copy.strong}</span></span>
          <span className="aa-mline"><span>{copy.light}</span></span>
        </h2>
        <p className="aa-sec-lede">{fillTemplate(copy.lede, { count })}</p>

        {/* Daftar kosong tidak dirender: daftar tanpa isi hanya meninggalkan celah. */}
        {drinks.length > 0 ? (
          <ul className="aa-drinks">
            {drinks.map((drink, index) => (
              <li key={`${index}-${drink.name}`} data-soldout={drink.soldOut ? "true" : undefined}>
                {drink.soldOut ? (
                  <>
                    {/* Habis dibawa coretan DAN label teks, bukan warna saja (R-078). */}
                    <span><s>{drink.name}</s></span>
                    <em className="aa-drinks-flag">{copy.soldOut}</em>
                  </>
                ) : (
                  <span>{drink.name}</span>
                )}
                <i aria-hidden="true" />
                {drink.price ? <b>{drink.price}</b> : null}
              </li>
            ))}
          </ul>
        ) : null}

        <Link className="aa-link" href={pathFor("menu", locale)}>
          {copy.cta}
        </Link>
      </div>
    </section>
  );
}
