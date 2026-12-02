import Image from "next/image";
import Link from "next/link";

import type { Locale } from "@/i18n/config";
import type { Dictionary } from "@/i18n/dictionaries/id";
import { pathFor } from "@/shared/constants/site-routes";

import "./about-preview.css";

type AboutPreviewProps = {
  copy: Dictionary["home"]["about"];
  locale: Locale;
};

/** Urutan rantai tetap: dari kebun ke armada. Kuncinya juga jalur isi di panel (`home.about.chain.<kunci>`). */
const CHAIN_ORDER = ["kebun", "roastery", "outlet", "keliling"] as const;

/**
 * Seksi 6, Tentang: rantai Jangkar dari kebun sampai armada, satu garis emas menghubungkan empat
 * titik. Tata letak slice /arah/a yang disetujui Ferdi; spec F-01 sempat menggantinya dengan
 * paragraf dan baris bukti tanpa dibawa ke gate, dipulihkan 2026-12-01.
 *
 * Titik kedua (roastery) terisi penuh: di situlah Jangkar berdiri. Titik tanpa judul tidak dirender,
 * jadi medan yang dikosongkan di panel tidak meninggalkan titik bisu di garis.
 */
export function AboutPreview({ copy, locale }: AboutPreviewProps) {
  const steps = CHAIN_ORDER.map((key) => ({ key, ...copy.chain[key] })).filter((step) => step.title.trim());

  return (
    <section
      className="aa-sec aa-chain"
      data-check="section"
      data-form="timeline"
      data-motion-mode="regular"
      data-width="wide"
      data-enter="chain"
      aria-labelledby="home-about-h"
    >
      <header className="aa-sec-head">
        <p className="aa-place">{copy.place}</p>
        <h2 id="home-about-h" className="aa-display">
          <span className="aa-mline">
            <span>{copy.strong}</span>
          </span>
          <span className="aa-mline">
            <span>{copy.light}</span>
          </span>
        </h2>
      </header>

      {steps.length > 0 ? (
        <ol className="aa-chain-line">
          {steps.map((step) => (
            <li key={step.key} data-step={step.key}>
              <i aria-hidden="true" />
              <span className="aa-chain-spec" data-spec={step.key} aria-hidden="true">
                {step.key === "keliling" ? (
                  <Image src="/brand/keliling-logo.webp" alt="" width={38} height={38} loading="lazy" />
                ) : null}
              </span>
              <h3>{step.title}</h3>
              {step.body.trim() ? <p>{step.body}</p> : null}
            </li>
          ))}
        </ol>
      ) : null}

      <div className="aa-chain-foot">
        <Link className="aa-link" href={pathFor("about", locale)}>
          {copy.cta}
        </Link>
      </div>
    </section>
  );
}
