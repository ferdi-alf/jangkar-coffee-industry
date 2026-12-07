import type { Dictionary } from "@/i18n/dictionaries/id";

import type { FaqItem } from "../lib/contact-page";

/**
 * Tanya jawab (F-09, F-06 U7), bentuk `editorial`, jangkar `#tanya`. Cetak biru kontak.md §4.3: kepala
 * menempel di kiri, `<dl>` terbuka di kanan, tanpa akordeon, jadi jawaban terbaca tanpa interaksi oleh
 * manusia dan mesin jawaban. Pasangan dari `faqItems` (alamat dan jam dari data outlet); tanpa pasangan
 * seksi tidak dirender.
 */
export function FaqSection({ copy, items }: { copy: Dictionary["contacts"]["faq"]; items: FaqItem[] }) {
  if (items.length === 0) return null;
  return (
    <section
      id="tanya"
      className="aa-sec ct-faq"
      data-check="section"
      data-form="editorial"
      data-motion-mode="regular"
      data-enter="ct"
      aria-labelledby="contact-faq-h"
    >
      <div className="aa-sec-head ct-side">
        <p className="aa-place">{copy.place}</p>
        <h2 id="contact-faq-h" className="aa-display">
          <span className="aa-mline"><span>{copy.strong}</span></span>
          <span className="aa-mline"><span>{copy.light}</span></span>
        </h2>
      </div>
      <dl className="ct-faq-list ct-stagger">
        {items.map((item) => (
          <div key={item.id} className="ct-faq-item">
            <dt>{item.q}</dt>
            <dd>{item.a}</dd>
          </div>
        ))}
      </dl>
    </section>
  );
}
