import Image from "next/image";

import type { Dictionary } from "@/i18n/dictionaries/id";

/** Paragraf teks owner: dipisah baris kosong; baris tunggal di dalam paragraf dipertahankan oleh CSS. */
export function paragraphs(body: string): string[] {
  return body
    .split(/\n\s*\n/)
    .map((p) => p.trim())
    .filter(Boolean);
}

/**
 * Cara kami menyangrai (F-05 U3), bentuk `editorial`: judul dan tiga paragraf yang ditulis owner sendiri (disalin
 * dari seksi lama `about`, Q-022: dipakai apa adanya), dengan lambang Cap Jangkar 999 dari logo asli (T13).
 * Desktop: lambang dan judul menempel di kolom kiri, paragraf di kolom baca kanan. Cetak biru tentang.md §4.2.
 */
export function CraftNote({ copy }: { copy: Dictionary["company"]["craft"] }) {
  const body = paragraphs(copy.body);
  return (
    <section
      id="prinsip"
      className="aa-sec ab-craft"
      data-check="section"
      data-form="editorial"
      data-motion-mode="regular"
      data-enter="ab-rise"
      aria-labelledby="about-craft-h"
    >
      <div className="ab-craft-side">
        <Image
          className="ab-crest"
          src="/brand/cap-jangkar-999.webp"
          alt={copy.crestAlt}
          width={480}
          height={596}
          sizes="(max-width: 767px) 88px, 120px"
          loading="lazy"
        />
        <h2 id="about-craft-h" className="aa-display">
          <span>{copy.strong}</span>
          <span>{copy.light}</span>
        </h2>
      </div>
      {body.length > 0 ? (
        <div className="ab-craft-body">
          {body.map((p, i) => (
            <p key={i}>{p}</p>
          ))}
        </div>
      ) : null}
    </section>
  );
}
