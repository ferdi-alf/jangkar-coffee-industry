import type { Dictionary } from "@/i18n/dictionaries/id";

/** Empat bagian mesin urut jalan biji; kuncinya sama dengan id bidikan di stage/timeline.ts. */
export const PROCESS_PARTS = ["corong", "drum", "bak", "siklon"] as const;

export interface OriginsCopy {
  title: string;
  robustaLabel: string;
  arabikaLabel: string;
  robusta: string[];
  arabika: string[];
}

/**
 * Kartu babak proses sangrai (F-01, U8): babak uraian dengan h2 seksi, satu artikel h3 per bagian
 * mesin, dan pijakan akhir "Sesudah sangrai".
 *
 * Kartu ini juga ISI saat gerak dikurangi, Save-Data, atau WebGL gagal: semuanya tampil sebagai
 * artikel biasa berurutan (K13). Karena itu setiap kalimat berdiri sendiri tanpa animasi.
 *
 * Tautan "Lihat produk kemasan" di kartu akhir slice dicabut: seksi produk datang tepat sesudahnya,
 * jadi tautan itu mengulang aksi utama tanpa alasan dari alur (S-54).
 */
export function ProcessChapters({
  process,
  origins,
}: {
  process: Dictionary["home"]["process"];
  origins: OriginsCopy;
}) {
  return (
    <section
      className="aa-anatomy"
      data-check="section"
      data-form="annotated"
      data-motion-mode="sequence"
      data-width="bleed"
      aria-labelledby="home-process-h"
    >
      <div className="aa-chapter" data-journey-step="uraian">
        <div className="aa-card" data-overlap>
          <h2 id="home-process-h" className="aa-display">
            <span>{process.strong}</span>
            <span>{process.light}</span>
          </h2>
          <p>{process.intro}</p>
        </div>
      </div>
      {PROCESS_PARTS.map((part) => {
        const step = process.steps[part];
        return (
          <div key={part} className="aa-chapter" data-journey-step={part}>
            <article className="aa-card" data-overlap>
              <span className="aa-step-part aa-mono">{step.label}</span>
              <h3>{step.title}</h3>
              <p>{step.body}</p>
              {part === "corong" ? (
                <ul className="aa-origins" aria-label={origins.title}>
                  <li>
                    <b className="aa-mono">{origins.robustaLabel}</b>
                    {origins.robusta.join(", ")}
                  </li>
                  <li>
                    <b className="aa-mono">{origins.arabikaLabel}</b>
                    {origins.arabika.join(", ")}
                  </li>
                </ul>
              ) : null}
            </article>
          </div>
        );
      })}
      <div className="aa-chapter" data-journey-step="utuh">
        <article className="aa-card" data-overlap>
          <span className="aa-step-part aa-mono">{process.end.label}</span>
          <h3>{process.end.title}</h3>
          <p>{process.end.body}</p>
        </article>
      </div>
    </section>
  );
}
