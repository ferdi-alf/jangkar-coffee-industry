import Link from "next/link";

import type { Dictionary } from "@/i18n/dictionaries/id";

/**
 * Penutup halaman Tentang (F-05 U10), bentuk `band`: pita plester dengan judul dua bobot, satu kalimat, dan satu
 * tombol utama ke Kontak. Cetak biru tentang.md §4.6.
 */
export function AboutClose({ copy, href }: { copy: Dictionary["company"]["close"]; href: string }) {
  const body = copy.body.trim();
  return (
    <section
      className="aa-sec ab-close"
      data-check="section"
      data-form="band"
      data-motion-mode="regular"
      data-enter="ab-rise"
      aria-labelledby="about-close-h"
    >
      <h2 id="about-close-h" className="aa-display">
        <span>{copy.strong}</span>
        <span>{copy.light}</span>
      </h2>
      <div className="ab-close-act">
        {body ? <p>{body}</p> : null}
        <Link className="aa-btn" href={href} data-check="primary-action">
          {copy.cta}
        </Link>
      </div>
    </section>
  );
}
