import type { Dictionary } from "@/i18n/dictionaries/id";

/** Empat bagian mesin urut jalan biji; urutan rel babak. */
export const PROCESS_PARTS = ["corong", "drum", "bak", "siklon"] as const;

type Part = (typeof PROCESS_PARTS)[number];

export interface OriginsCopy {
  title: string;
  robustaLabel: string;
  arabikaLabel: string;
  robusta: string[];
  arabika: string[];
}

/**
 * Babak proses sangrai halaman Tentang (F-05 U6). Babak dipadatkan jadi empat (Ferdi, gate spec 2026-12-03;
 * cetak biru docs/design/sections/tentang.md §4.3): uraian dengan h2 seksi dan bagian corong, drum, bak bersama
 * siklon, lalu "Sesudah sangrai". `data-journey-step` sama dengan id bidikan di stage/timeline.ts. Semua 18 medan
 * `company.process.*` tetap terbaca.
 *
 * Kartu ini juga ISI saat gerak dikurangi, Save-Data, atau WebGL gagal: semuanya tampil sebagai artikel biasa
 * berurutan (K6). Karena itu setiap kalimat berdiri sendiri tanpa animasi.
 */
export function ProcessChapters({
  process,
  origins,
}: {
  process: Dictionary["company"]["process"];
  origins: OriginsCopy;
}) {
  const part = (key: Part, extra?: React.ReactNode) => {
    const step = process.steps[key];
    return (
      <div className="ab-part" data-part={key}>
        <span className="aa-step-part aa-mono">{step.label}</span>
        <h3>{step.title}</h3>
        <p>{step.body}</p>
        {extra}
      </div>
    );
  };

  return (
    <div className="aa-anatomy">
      <div className="aa-chapter" data-journey-step="uraian">
        <article className="aa-card" data-overlap>
          <h2 id="about-process-h" className="aa-display">
            <span>{process.strong}</span>
            <span>{process.light}</span>
          </h2>
          <p className="ab-intro">{process.intro}</p>
          {part(
            "corong",
            <ul className="aa-origins" aria-label={origins.title}>
              <li>
                <b className="aa-mono">{origins.robustaLabel}</b>
                {origins.robusta.join(", ")}
              </li>
              <li>
                <b className="aa-mono">{origins.arabikaLabel}</b>
                {origins.arabika.join(", ")}
              </li>
            </ul>,
          )}
        </article>
      </div>
      <div className="aa-chapter" data-journey-step="drum">
        <article className="aa-card" data-overlap>
          {part("drum")}
        </article>
      </div>
      <div className="aa-chapter" data-journey-step="bak">
        <article className="aa-card" data-overlap>
          {part("bak")}
          {part("siklon")}
        </article>
      </div>
      <div className="aa-chapter" data-journey-step="utuh">
        <article className="aa-card" data-overlap>
          <div className="ab-part" data-part="utuh">
            <span className="aa-step-part aa-mono">{process.end.label}</span>
            <h3>{process.end.title}</h3>
            <p>{process.end.body}</p>
          </div>
        </article>
      </div>
    </div>
  );
}
