import Image from "next/image";

import type { Dictionary } from "@/i18n/dictionaries/id";

import "./about.css";

/**
 * Kepala halaman Tentang (F-05 U2), bentuk `split`: label tempat, h1 dua bobot, dan lede di kiri; di kanan dua
 * tumpuk biji (hijau di belakang, sangrai di depan) di atas lantai cahaya. Gambar hiasan (`alt=""`): maknanya,
 * perubahan yang dikerjakan Jangkar sendiri, dibawa h1. Cetak biru: docs/design/sections/tentang.md §4.1.
 *
 * h1 adalah elemen LCP, jadi gambar tidak diberi prioritas tinggi. Tanpa animasi masuk (pola kepala Menu).
 */
export function AboutHead({ copy }: { copy: Dictionary["company"]["head"] }) {
  const lede = copy.lede.trim();
  return (
    <section
      className="aa-sec ab-head"
      data-check="section"
      data-form="split"
      data-motion-mode="regular"
      aria-labelledby="about-h"
    >
      <div className="ab-head-copy">
        <p className="aa-place">{copy.place}</p>
        <h1 id="about-h" className="aa-display">
          <span>{copy.strong}</span>
          <span>{copy.light}</span>
        </h1>
        {lede ? <p className="ab-head-lede">{lede}</p> : null}
      </div>
      <div className="ab-stage" aria-hidden="true">
        <div className="ab-floor" />
        <Image
          className="ab-heap ab-heap-green"
          src="/kopi/tumpuk-hijau.webp"
          alt=""
          width={640}
          height={366}
          sizes="(max-width: 767px) 60vw, 22vw"
          loading="eager"
        />
        <Image
          className="ab-heap ab-heap-roast"
          src="/kopi/tumpuk-matang.webp"
          alt=""
          width={640}
          height={422}
          sizes="(max-width: 767px) 70vw, 28vw"
          loading="eager"
        />
      </div>
    </section>
  );
}
