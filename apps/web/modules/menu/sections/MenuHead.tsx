import Image from "next/image";

import { fillTemplate } from "@/modules/home/lib/home-preview";

import { MenuTabs, type MenuTab } from "./MenuTabs";

import "./menu-head.css";

export interface MenuHeadCopy {
  place: string;
  strong: string;
  light: string;
  lede: string;
}

export interface MenuStage {
  kind: "grinder" | "logo";
  src: string;
  alt: string;
}

/**
 * Kepala halaman Menu (F-03 dan F-04 U2, U3), bentuk `split`: label tempat, h1 dua bobot, lede
 * berjumlah, dan tab di kiri; panggung di kanan. Panggung tab Outlet adalah still grinder yang
 * sama dengan seksi menu beranda; panggung tab Keliling adalah logo Jangkar Keliling dengan merah
 * sub-brand apa adanya (`brand-analysis.md` §3: logo itu hanya hidup di Keliling). Tidak
 * beranimasi masuk. Gambar panggung adalah elemen LCP, jadi dimuat segera. `count` 0 membuang
 * kalimat jumlah.
 */
export function MenuHead({
  copy,
  count,
  tabs,
  tabsLabel,
  stage,
}: {
  copy: MenuHeadCopy;
  count: number;
  tabs: MenuTab[];
  tabsLabel: string;
  stage: MenuStage;
}) {
  return (
    <section
      className="aa-sec mn-head"
      data-check="section"
      data-form="split"
      data-motion-mode="regular"
      data-stage={stage.kind}
      aria-labelledby="menu-h"
    >
      <div className="mn-head-copy">
        <p className="aa-place">{copy.place}</p>
        <h1 id="menu-h" className="aa-display">
          <span>{copy.strong}</span>
          <span>{copy.light}</span>
        </h1>
        <p className="mn-head-lede">{fillTemplate(copy.lede, { count })}</p>
        <MenuTabs label={tabsLabel} tabs={tabs} />
      </div>
      <div className="mn-stage">
        {stage.kind === "grinder" ? <div className="mn-floor" aria-hidden="true" /> : null}
        <Image
          src={stage.src}
          alt={stage.alt}
          width={stage.kind === "grinder" ? 1200 : 560}
          height={stage.kind === "grinder" ? 1200 : 560}
          sizes="(max-width: 767px) 240px, 36vw"
          /* Panggung adalah elemen LCP terukur di kedua lebar (bukan h1): dimuat segera, prioritas tinggi. */
          loading="eager"
          fetchPriority="high"
        />
      </div>
    </section>
  );
}
