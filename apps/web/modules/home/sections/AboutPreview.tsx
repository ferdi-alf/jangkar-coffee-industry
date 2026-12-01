import Link from "next/link";

import type { Locale } from "@/i18n/config";
import type { Dictionary } from "@/i18n/dictionaries/id";
import { pathFor } from "@/shared/constants/site-routes";

import "./about-preview.css";

type AboutPreviewProps = {
  copy: Dictionary["home"]["about"];
  locale: Locale;
};

/* Seksi 6, Tentang: pernyataan pendek dan baris bukti bergaris rambut. Server component; gerak
   masuknya dipicu HomeReveal lewat `data-enter`. */
export function AboutPreview({ copy, locale }: AboutPreviewProps) {
  return (
    <section
      className="aa-sec aa-about"
      data-check="section"
      data-form="editorial"
      data-motion-mode="regular"
      data-width="text"
      data-enter="editorial"
      aria-labelledby="home-about-h"
    >
      <div className="aa-about-col">
        <p className="aa-place">{copy.place}</p>
        <h2 id="home-about-h" className="aa-display">
          <span className="aa-mline">
            <span>{copy.strong}</span>
          </span>
          <span className="aa-mline">
            <span>{copy.light}</span>
          </span>
        </h2>
        <p className="aa-sec-lede aa-about-body">{copy.body}</p>
        {/* Daftar kosong tidak dirender; kamus biasanya sudah mengisinya. */}
        {copy.proofs.length > 0 ? (
          <ul className="aa-about-proofs">
            {copy.proofs.map((proof, index) => (
              <li
                key={proof}
                className="aa-about-proof"
                style={{ "--proof-i": index } as React.CSSProperties}
              >
                <span>{proof}</span>
              </li>
            ))}
          </ul>
        ) : null}
        <Link className="aa-link aa-about-link" href={pathFor("about", locale)}>
          {copy.cta}
        </Link>
      </div>
    </section>
  );
}
