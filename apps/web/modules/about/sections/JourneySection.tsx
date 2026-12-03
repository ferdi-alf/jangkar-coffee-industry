import type { Dictionary } from "@/i18n/dictionaries/id";
import { yearLabel, type JourneyEntry } from "@/modules/about/lib/journey";

/**
 * Perjalanan (F-05 U7, U8), bentuk `timeline`: tonggak dari panel `/timeline`, sudah diurut halaman (Q-078: urut
 * tahun). Teks owner apa adanya (Q-079), baris baru dipertahankan; subjudul atau deskripsi kosong tidak dirender
 * (K9). Tanpa tonggak seksi tidak dirender sama sekali (K8). `tabIndex={-1}` supaya tautan lewati memindah fokus.
 * Cetak biru tentang.md §4.4.
 */
export function JourneySection({
  copy,
  entries,
  showYears,
}: {
  copy: Dictionary["company"]["journey"];
  entries: JourneyEntry[];
  showYears: boolean;
}) {
  if (entries.length === 0) return null;
  return (
    <section
      id="perjalanan"
      tabIndex={-1}
      className="aa-sec ab-journey"
      data-check="section"
      data-form="timeline"
      data-motion-mode="regular"
      data-enter="ab-rise"
      aria-labelledby="about-journey-h"
    >
      <header className="aa-sec-head ab-side-head">
        <p className="aa-place">{copy.place}</p>
        <h2 id="about-journey-h" className="aa-display">
          <span>{copy.strong}</span>
          <span>{copy.light}</span>
        </h2>
      </header>
      <ol
        className="ab-milestones"
        aria-label={copy.aria}
        data-deco-reason="titik tonggak di satu garis waktu: posisinya sama karena semuanya berada di garis yang sama"
      >
        {entries.map((entry) => (
          <JourneyItem key={entry.id} entry={entry} year={yearLabel(entry, showYears, copy.rangeWord)} />
        ))}
      </ol>
    </section>
  );
}

function JourneyItem({ entry, year }: { entry: JourneyEntry; year: string | null }) {
  return (
    <li className="ab-milestone">
      <span className="ab-year" aria-hidden={year ? undefined : true}>
        {year}
      </span>
      <i aria-hidden="true" />
      <div className="ab-milestone-text">
        <h3>{entry.title}</h3>
        {entry.subtitle ? <p className="ab-milestone-sub aa-mono">{entry.subtitle}</p> : null}
        {entry.description ? <p className="ab-milestone-body">{entry.description}</p> : null}
      </div>
    </li>
  );
}
