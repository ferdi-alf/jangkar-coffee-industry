import { Star } from "lucide-react";

import type { MenuItem } from "@/modules/home/constants/menu-data";

export interface MenuRowCopy {
  soldOut: string;
  favourite: string;
}

/**
 * Satu baris menu (F-03 dan F-04 U6): nama di kiri, harga pendek di kanan.
 *
 * Habis dicoret DAN berlabel teks (R-078). Komponen ini dipakai kedua tab, jadi tidak ada tab yang
 * lupa menampilkan status habis; menu keliling lama tidak menampilkannya sama sekali. Favorit hanya
 * ditampilkan bila pemanggil memintanya (tab Keliling, sesuai poster armada; gate spec 2026-12-03),
 * dengan teks "Favorit" dan glif `aria-hidden`, bukan glif saja.
 */
export function MenuRow({
  item,
  copy,
  showFavourite,
}: {
  item: MenuItem;
  copy: MenuRowCopy;
  showFavourite: boolean;
}) {
  const favourite = showFavourite && item.favourite === true;
  return (
    <div className="mn-row" data-sold-out={item.soldOut ? "true" : undefined}>
      <dt>
        <span className="mn-row-name">{item.name}</span>
        {item.soldOut ? <span className="mn-row-tag">{copy.soldOut}</span> : null}
        {favourite ? (
          <span className="mn-row-fav">
            <Star size={11} aria-hidden="true" focusable="false" />
            {copy.favourite}
          </span>
        ) : null}
      </dt>
      <dd>{item.price}</dd>
    </div>
  );
}
