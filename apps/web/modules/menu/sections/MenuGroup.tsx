import type { MenuItem } from "@/modules/home/constants/menu-data";

import { MenuRow, type MenuRowCopy } from "./MenuRow";

/**
 * Satu kelompok papan menu (F-03 dan F-04 U5): judul h2 dengan rel emas (kelompok adalah bagian
 * langsung halaman; judul tersembunyi di atasnya hanya menggandakan h1), lalu pasangan nama dan
 * harga sebagai `<dl>` supaya pembaca layar mengumumkannya sebagai pasangan. Kelompok tidak
 * terbelah di antara kolom (`break-inside: avoid` di menu-board.css).
 */
export function MenuGroup({
  title,
  items,
  copy,
  showFavourite = false,
}: {
  title: string;
  items: MenuItem[];
  copy: MenuRowCopy;
  showFavourite?: boolean;
}) {
  return (
    <div className="mn-group">
      <h2 className="aa-display">{title}</h2>
      <dl>
        {items.map((item, index) => (
          <MenuRow key={`${index}-${item.name}`} item={item} copy={copy} showFavourite={showFavourite} />
        ))}
      </dl>
    </div>
  );
}
