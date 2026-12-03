import type { Dictionary } from "@/i18n/dictionaries/id";
import type { BeanRowData, GroupedBeans } from "@/modules/products/lib/catalog";

import "./bean-list.css";

type BeansCopy = Dictionary["products"]["beans"];

/**
 * Seksi biji per asal (F-02 U7 sampai U9), bentuk `list`: papan harga dua kolom, Robusta dan Arabika,
 * lalu "Biji lain" bila ada. Pengelompokan menurut awalan slug yang dikunci (R-081), dihitung di
 * `groupBeans`. Harga rata kanan berangka tabular supaya mudah dibandingkan. Kelompok kosong tidak
 * dirender; tanpa biji sama sekali, pemanggil tidak merender seksi ini.
 */
export function BeanList({ copy, beans }: { copy: BeansCopy; beans: GroupedBeans }) {
  const groups = [
    { key: "robusta", label: copy.robustaLabel, rows: beans.robusta },
    { key: "arabika", label: copy.arabikaLabel, rows: beans.arabika },
    { key: "other", label: copy.otherLabel, rows: beans.other },
  ].filter((group) => group.rows.length > 0);

  return (
    <section
      className="aa-sec pp-beans"
      id="biji"
      data-check="section"
      data-form="list"
      data-motion-mode="regular"
      data-enter="beans"
      aria-labelledby="beans-h"
    >
      <header className="aa-sec-head">
        <h2 id="beans-h" className="aa-display">
          <span className="aa-mline">
            <span>{copy.title}</span>
          </span>
        </h2>
        <p className="aa-sec-lede">{copy.lede}</p>
      </header>
      <div className="pp-board">
        {groups.map((group) => (
          <BeanGroup key={group.key} label={group.label} rows={group.rows} soldOutLabel={copy.soldOut} />
        ))}
      </div>
    </section>
  );
}

function BeanGroup({ label, rows, soldOutLabel }: { label: string; rows: BeanRowData[]; soldOutLabel: string }) {
  return (
    <div className="pp-group">
      <h3 className="aa-display">{label}</h3>
      <ul>
        {rows.map((row, index) => (
          <BeanRow key={row.id ?? `${label}-${index}`} row={row} soldOutLabel={soldOutLabel} />
        ))}
      </ul>
    </div>
  );
}

function BeanRow({ row, soldOutLabel }: { row: BeanRowData; soldOutLabel: string }) {
  return (
    <li className="pp-bean" id={row.id ?? undefined} data-sold-out={row.soldOut ? "true" : undefined}>
      <span className="pp-bean-name">{row.name}</span>
      {/* Habis: dicoret DAN berlabel (R-078); warna bukan satu-satunya pembawa. */}
      {row.soldOut ? <span className="pp-bean-tag">{soldOutLabel}</span> : null}
      {row.price ? <span className="pp-bean-price">{row.price}</span> : null}
    </li>
  );
}
