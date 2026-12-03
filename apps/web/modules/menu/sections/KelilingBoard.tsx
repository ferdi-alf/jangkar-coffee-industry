import type { MenuCategory } from "@/modules/home/constants/menu-data";
import { NON_COFFEE } from "@/modules/menu/lib/menu";

import { MenuGroup } from "./MenuGroup";
import type { MenuRowCopy } from "./MenuRow";

import "./menu-board.css";

/**
 * Papan menu armada Keliling (F-04 U10), bentuk `list`: dua kelompok sejajar, Coffee dan
 * Non-Coffee. Pengelompokannya aturan tampilan menurut slug `non-coffee` yang dikunci (R-080,
 * R-081), dihitung di `groupKelilingMenu`. Labelnya diambil dari isi menurut `id` kelompok, bukan
 * nama yang ditulis loader, jadi owner bisa mengganti label di /content tanpa memindahkan item.
 * Kelompok kosong sudah dibuang loader (K9). Favorit ditandai teks, sesuai poster armada.
 */
export function KelilingBoard({
  heading,
  groups,
  labels,
  rowCopy,
}: {
  heading: string;
  groups: MenuCategory[];
  labels: { coffee: string; nonCoffee: string };
  rowCopy: MenuRowCopy;
}) {
  return (
    <section
      className="aa-sec mn-board"
      id="menu-keliling"
      data-check="section"
      data-form="list"
      data-motion-mode="regular"
      data-enter="board"
      aria-label={heading}
    >
      <div className="mn-pair">
        {groups.map((group) => (
          <MenuGroup
            key={group.id}
            title={group.id === NON_COFFEE ? labels.nonCoffee : labels.coffee}
            items={group.items}
            copy={rowCopy}
            showFavourite
          />
        ))}
      </div>
    </section>
  );
}
