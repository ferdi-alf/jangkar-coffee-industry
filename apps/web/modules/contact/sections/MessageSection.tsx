import type { Dictionary } from "@/i18n/dictionaries/id";

import { ContactForm } from "../components/ContactForm";

/**
 * Kirim pesan (F-06 U5), bentuk `form`, jangkar `#pesan`. Cetak biru kontak.md §4.4: judul dan lede di
 * kiri, form di kanan; form di halaman, bukan modal. Judul seksi memakai `form.heading` dan lede
 * `form.lede`, keduanya dipindah dari seksi lama `contact`.
 */
export function MessageSection({
  copy,
  whatsappHref,
}: {
  copy: Dictionary["contacts"]["form"];
  whatsappHref: string | null;
}) {
  const lede = copy.lede.trim();
  return (
    <section
      id="pesan"
      className="aa-sec ct-message"
      data-check="section"
      data-form="form"
      data-motion-mode="regular"
      data-enter="ct"
      aria-labelledby="contact-message-h"
    >
      <div className="aa-sec-head ct-side">
        <h2 id="contact-message-h" className="aa-display">
          <span className="aa-mline"><span>{copy.heading}</span></span>
        </h2>
        {lede ? <p className="aa-sec-lede">{lede}</p> : null}
      </div>
      <div className="ct-message-form">
        <ContactForm copy={copy} whatsappHref={whatsappHref} />
      </div>
    </section>
  );
}
