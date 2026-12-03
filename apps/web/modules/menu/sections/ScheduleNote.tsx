import "./keliling-board.css";

/**
 * Baris jadwal tab Keliling (F-04 U11), bentuk `band`. Satu fakta yang belum ada, dinyatakan
 * jujur: tanpa jumlah armada, titik henti, peta, atau jadwal (`CLAUDE.md` bagian Keliling).
 * Tabel jadwal sudah dihapus; jangan menambah data di sini sebelum situs punya blok jadwal.
 */
export function ScheduleNote({ copy }: { copy: { title: string; body: string } }) {
  return (
    <section
      className="aa-sec mn-schedule"
      data-check="section"
      data-form="band"
      data-motion-mode="regular"
      aria-labelledby="menu-schedule-h"
    >
      <h2 id="menu-schedule-h">{copy.title}</h2>
      <p>{copy.body}</p>
    </section>
  );
}
