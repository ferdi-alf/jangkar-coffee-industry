import { describe, expect, it } from "vitest";
import {
  countMenuItems,
  groupKelilingMenu,
  groupOutletMenu,
  shortPrice,
  splitRoasteryCorner,
  type MenuApiCategory,
  type MenuApiProduct,
} from "./menu";

const product = (
  sku: string,
  categorySlug: string | null,
  over: Partial<MenuApiProduct> = {},
): MenuApiProduct => ({
  sku,
  title: `Item ${sku}`,
  basePrice: 8000,
  priceNote: null,
  isFavourite: false,
  isSoldOut: false,
  sortOrder: 0,
  categorySlug,
  ...over,
});

const many = (prefix: string, slug: string, count: number): MenuApiProduct[] =>
  Array.from({ length: count }, (_, i) => product(`${prefix}${i + 1}`, slug));

const cat = (
  slug: string,
  sortOrder: number,
  status: MenuApiCategory["status"] = "published",
): MenuApiCategory => ({ slug, name: `Nama ${slug}`, sortOrder, status });

// Urutan masukan sengaja diacak, supaya uji urutan bermakna.
const categories: MenuApiCategory[] = [
  cat("roastery-corner", 5),
  cat("signature", 1),
  cat("coffee", 6),
  cat("non-coffee", 3),
  cat("black-white", 2),
  cat("snacks", 4),
  cat("lama", 7, "draft"),
];

const outletProducts: MenuApiProduct[] = [
  ...many("SIG", "signature", 4),
  ...many("BW", "black-white", 3),
  ...many("NC", "non-coffee", 4),
  ...many("SN", "snacks", 4),
  product("R1", "roastery-corner", { priceNote: "19k / 100gr" }),
  product("R2", "roastery-corner", { priceNote: "19k / 100gr" }),
  ...many("PK", "roastery-corner", 7).map((p) => ({ ...p, basePrice: null })),
];

describe("shortPrice", () => {
  it("memendekkan kelipatan seribu", () => {
    expect(shortPrice({ basePrice: 8000, priceNote: null })).toBe("8k");
  });
  it("menulis Rupiah penuh untuk selain kelipatan seribu", () => {
    expect(shortPrice({ basePrice: 8500, priceNote: null })).toBe("Rp 8.500");
  });
  it("kosong untuk harga null dan 0", () => {
    expect(shortPrice({ basePrice: null, priceNote: null })).toBe("");
    expect(shortPrice({ basePrice: 0, priceNote: null })).toBe("");
  });
  it("memakai catatan harga apa adanya", () => {
    expect(shortPrice({ basePrice: 19000, priceNote: "19k / 100gr" })).toBe("19k / 100gr");
  });
});

describe("groupOutletMenu", () => {
  it("menyusun kelompok menurut urutan kategori dan membuang yang kosong", () => {
    const { groups, orphans } = groupOutletMenu(outletProducts, categories);
    expect(groups.map((g) => g.id)).toEqual([
      "signature",
      "black-white",
      "non-coffee",
      "snacks",
      "roastery-corner",
    ]);
    expect(groups.map((g) => g.name)[0]).toBe("Nama signature");
    expect(groups.find((g) => g.id === "coffee")).toBeUndefined();
    expect(orphans).toEqual([]);
  });

  it("menjaga urutan item sesuai masukan", () => {
    const { groups } = groupOutletMenu(outletProducts, categories);
    expect(groups[0].items.map((i) => i.name)).toEqual([
      "Item SIG1",
      "Item SIG2",
      "Item SIG3",
      "Item SIG4",
    ]);
  });

  it("mencatat produk tanpa kategori dan berkategori draf sebagai yatim", () => {
    const { groups, orphans } = groupOutletMenu(
      [product("A", "signature"), product("B", null), product("C", "lama"), product("D", "tidak-ada")],
      categories,
    );
    expect(orphans).toEqual(["B", "C", "D"]);
    expect(groups).toHaveLength(1);
    expect(groups[0].items).toHaveLength(1);
  });

  it("membawa favorit dan habis, dan menghilangkan kunci bila tidak", () => {
    const { groups } = groupOutletMenu(
      [
        product("A", "signature", { isFavourite: true }),
        product("B", "signature", { isSoldOut: true }),
        product("C", "signature"),
      ],
      categories,
    );
    expect(groups[0].items[0]).toEqual({ name: "Item A", price: "8k", favourite: true });
    expect(groups[0].items[1]).toEqual({ name: "Item B", price: "8k", soldOut: true });
    expect(groups[0].items[2]).toEqual({ name: "Item C", price: "8k" });
    expect("favourite" in groups[0].items[2]).toBe(false);
    expect("soldOut" in groups[0].items[2]).toBe(false);
  });

  it("memakai catatan harga dan harga kosong pada kemasan", () => {
    const { groups } = groupOutletMenu(outletProducts, categories);
    const roastery = groups.find((g) => g.id === "roastery-corner")!;
    expect(roastery.items[0].price).toBe("19k / 100gr");
    expect(roastery.items[2].price).toBe("");
  });
});

describe("groupKelilingMenu", () => {
  const keliling: MenuApiProduct[] = [
    product("K1", "signature"),
    product("K2", "black-white"),
    product("K3", "black-white"),
    product("AM", null, { title: "Americano" }),
    product("K5", "signature", { isFavourite: true }),
    product("K6", "coffee", { isSoldOut: true }),
    ...many("N", "non-coffee", 4),
  ];

  it("membagi enam Coffee dan empat Non-Coffee, tanpa kategori masuk Coffee", () => {
    const groups = groupKelilingMenu(keliling);
    expect(groups.map((g) => [g.id, g.name])).toEqual([
      ["coffee", "Coffee"],
      ["non-coffee", "Non-Coffee"],
    ]);
    expect(groups[0].items).toHaveLength(6);
    expect(groups[1].items).toHaveLength(4);
    expect(groups[0].items.map((i) => i.name)).toContain("Americano");
  });

  it("membawa favorit dan habis", () => {
    const [coffee] = groupKelilingMenu(keliling);
    expect(coffee.items.find((i) => i.name === "Item K5")?.favourite).toBe(true);
    expect(coffee.items.find((i) => i.name === "Item K6")?.soldOut).toBe(true);
  });

  it("hanya kelompok coffee bila semua non-kopi dimatikan", () => {
    const groups = groupKelilingMenu(keliling.filter((p) => p.categorySlug !== "non-coffee"));
    expect(groups.map((g) => g.id)).toEqual(["coffee"]);
  });

  it("kosong bila tidak ada produk", () => {
    expect(groupKelilingMenu([])).toEqual([]);
  });
});

describe("splitRoasteryCorner dan countMenuItems", () => {
  // Bentuk data hari ini: 29 item menu ditambah 9 Roastery Corner.
  const today = groupOutletMenu(
    [
      ...many("SIG", "signature", 8),
      ...many("BW", "black-white", 8),
      ...many("NC", "non-coffee", 7),
      ...many("SN", "snacks", 6),
      ...many("R", "roastery-corner", 9),
    ],
    categories,
  ).groups;

  it("mengeluarkan Roastery Corner dan menghitung isinya", () => {
    const { menu, roasteryCount } = splitRoasteryCorner(today);
    expect(roasteryCount).toBe(9);
    expect(menu.map((g) => g.id)).toEqual(["signature", "black-white", "non-coffee", "snacks"]);
  });

  it("menghitung item tanpa Roastery Corner", () => {
    expect(countMenuItems(today)).toBe(29);
  });

  it("nol bila tidak ada kelompok Roastery Corner", () => {
    const without = today.filter((g) => g.id !== "roastery-corner");
    expect(splitRoasteryCorner(without)).toEqual({ menu: without, roasteryCount: 0 });
    expect(countMenuItems(without)).toBe(29);
    expect(countMenuItems([])).toBe(0);
  });
});
