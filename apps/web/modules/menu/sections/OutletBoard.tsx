import type { MenuCategory } from "@/modules/home/constants/menu-data";

import { MenuGroup } from "./MenuGroup";
import type { MenuRowCopy } from "./MenuRow";

import "./menu-board.css";

/**
 * Papan menu outlet (F-03 U4, U7), bentuk `list`. Kelompok = kategori sungguhan menurut urutannya
 * dan judulnya nama kategori (R-079), dihitung di `groupOutletMenu`; Roastery Corner sudah dipisah
 * pemanggil dan tampil sebagai jalan di pita. Kelompok mengalir dalam dua kolom CSS supaya 13 baris
 * Black & White dan 4 baris Signature seimbang tanpa dipasangkan paksa. Catatan tambahan di ujung,
 * tidak dirender bila kosong.
 */
export function OutletBoard({
  heading,
  groups,
  rowCopy,
  notesTitle,
  notes,
}: {
  heading: string;
  groups: MenuCategory[];
  rowCopy: MenuRowCopy;
  notesTitle: string;
  notes: string[];
}) {
  const kept = notes.map((note) => note.trim()).filter(Boolean);
  return (
    <section
      className="aa-sec mn-board"
      id="menu-outlet"
      data-check="section"
      data-form="list"
      data-motion-mode="regular"
      data-enter="board"
      aria-label={heading}
    >
      <div className="mn-flow">
        {groups.map((group) => (
          <MenuGroup key={group.id} title={group.name} items={group.items} copy={rowCopy} />
        ))}
        {kept.length > 0 ? (
          <div className="mn-notes">
            <h2>{notesTitle}</h2>
            <ul>
              {kept.map((note, index) => (
                <li key={`${index}-${note}`}>{note}</li>
              ))}
            </ul>
          </div>
        ) : null}
      </div>
    </section>
  );
}
