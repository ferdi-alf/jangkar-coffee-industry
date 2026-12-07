import { describe, expect, it } from "vitest";

import type { MenuCategory } from "@/modules/home/constants/menu-data";

import { BEST_SELLERS, pickBestSellers } from "./best-sellers";

const fallback: MenuCategory[] = [
  {
    id: "signature",
    name: "Signature",
    items: [
      { name: "Kopi Susu Jangkar", price: "8k" },
      { name: "Jangkar Gold Latte", price: "15k" },
    ],
  },
  { id: "non-coffee", name: "Non-Coffee", items: [{ name: "Matcha Latte", price: "12k" }] },
];

describe("pickBestSellers", () => {
  it("mengambil nama, harga, dan habis dari katalog menurut slug, urutan tetap", () => {
    const groups: MenuCategory[] = [
      {
        id: "x",
        name: "X",
        items: [
          { slug: "matcha-latte", name: "Matcha Latte Baru", price: "13k", soldOut: true },
          { slug: "kopi-susu-jangkar", name: "Kopi Susu Jangkar", price: "9k" },
          { slug: "jangkar-gold-latte", name: "Jangkar Gold Latte", price: "15k" },
        ],
      },
    ];
    const { items, missing } = pickBestSellers(groups, fallback);
    expect(items.map((i) => i.slug)).toEqual(BEST_SELLERS.map((b) => b.slug));
    expect(items[0]).toMatchObject({ name: "Kopi Susu Jangkar", price: "9k", soldOut: false, key: "kopiSusu" });
    expect(items[2]).toMatchObject({ name: "Matcha Latte Baru", price: "13k", soldOut: true, asset: "matcha" });
    expect(missing).toEqual([]);
  });

  it("menu dari API: best seller yang tidak ada di tab disembunyikan dan dicatat", () => {
    const groups: MenuCategory[] = [
      { id: "x", name: "X", items: [{ slug: "kopi-susu-jangkar", name: "Kopi Susu Jangkar", price: "8k" }] },
    ];
    const { items, missing } = pickBestSellers(groups, fallback);
    expect(missing).toEqual(["jangkar-gold-latte", "matcha-latte"]);
    expect(items.map((i) => i.slug)).toEqual(["kopi-susu-jangkar"]);
  });

  it("menu cadangan tanpa slug (API mati): dicari menurut nama di konstanta", () => {
    const groups: MenuCategory[] = [{ id: "x", name: "X", items: [{ name: "Kopi Susu JangkaR", price: "8k" }] }];
    const { items, missing } = pickBestSellers(groups, fallback);
    expect(missing).toEqual([]);
    expect(items.map((i) => i.price)).toEqual(["8k", "15k", "12k"]);
  });

  it("tidak ketemu di mana pun: nama cadangan, harga kosong (bukan Rp 0)", () => {
    const { items } = pickBestSellers([], []);
    expect(items.map((i) => i.price)).toEqual(["", "", ""]);
    expect(items[1].name).toBe("Jangkar Gold Latte");
  });
});
