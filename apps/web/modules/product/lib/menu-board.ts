import type { ProductListItem } from "../contracts/product";

/**
 * Pengelompokan Menu utama di panel (docs/design/panel.md bagian 6). Murni, teruji di `menu-board.test.ts`.
 *
 * Panel mengelompokkan seperti situs (R-079): per kategori menurut urutan kategori. Item tanpa kategori
 * berkumpul di kelompok PERTAMA, karena merekalah yang tidak tampil di situs dan harus terlihat lebih dulu.
 */
export type MenuFilter = "all" | "soldout" | "uncategorized" | "unpublished";

export interface CategoryRef {
  id: string;
  name: string;
  sortOrder: number;
}

export interface MenuGroup {
  id: string;
  name: string;
  uncategorized: boolean;
  items: ProductListItem[];
}

export function matchesFilter(item: ProductListItem, filter: MenuFilter): boolean {
  if (filter === "soldout") return item.isSoldOut;
  if (filter === "uncategorized") return !item.categoryId;
  if (filter === "unpublished") return item.status !== "published";
  return true;
}

export function filterCounts(items: ProductListItem[]): Record<MenuFilter, number> {
  return {
    all: items.length,
    soldout: items.filter((i) => matchesFilter(i, "soldout")).length,
    uncategorized: items.filter((i) => matchesFilter(i, "uncategorized")).length,
    unpublished: items.filter((i) => matchesFilter(i, "unpublished")).length,
  };
}

const fold = (text: string) => text.toLocaleLowerCase("id-ID").normalize("NFKD").replace(/[̀-ͯ]/g, "");

export function matchesSearch(item: ProductListItem, query: string): boolean {
  const q = fold(query.trim());
  if (!q) return true;
  return fold(item.title).includes(q) || fold(item.sku).includes(q);
}

export function groupMenu(
  items: ProductListItem[],
  categories: CategoryRef[],
  filter: MenuFilter,
  query: string,
): MenuGroup[] {
  const visible = items
    .filter((i) => matchesFilter(i, filter) && matchesSearch(i, query))
    .sort((a, b) => a.sortOrder - b.sortOrder || a.title.localeCompare(b.title, "id"));

  const groups: MenuGroup[] = [];
  const loose = visible.filter((i) => !i.categoryId);
  if (loose.length) groups.push({ id: "none", name: "Tanpa kategori", uncategorized: true, items: loose });

  const known = new Set(categories.map((c) => c.id));
  for (const category of [...categories].sort((a, b) => a.sortOrder - b.sortOrder)) {
    const members = visible.filter((i) => i.categoryId === category.id);
    if (members.length) groups.push({ id: category.id, name: category.name, uncategorized: false, items: members });
  }

  /* Kategori yang tidak ikut termuat (mis. diarsipkan) tetap tampil, dengan slugnya sebagai nama. */
  const orphan = visible.filter((i) => i.categoryId && !known.has(i.categoryId));
  for (const item of orphan) {
    const id = item.categoryId!;
    let group = groups.find((g) => g.id === id);
    if (!group) {
      group = { id, name: item.categorySlug ?? "Kategori lain", uncategorized: false, items: [] };
      groups.push(group);
    }
    group.items.push(item);
  }

  return groups;
}

/** Harga untuk baris: catatan harga apa adanya, kosong ditulis jujur, tidak pernah "Rp 0". */
export function priceText(item: Pick<ProductListItem, "basePrice" | "priceNote">): string {
  if (item.priceNote) return item.priceNote;
  if (item.basePrice === null || item.basePrice === 0) return "Belum ada harga";
  return `Rp ${item.basePrice.toLocaleString("id-ID")}`;
}

export function channelText(item: Pick<ProductListItem, "channels">): string {
  const on = item.channels.filter((c) => c.available).map((c) => (c.channel === "keliling" ? "Keliling" : "Outlet"));
  return on.length ? on.join(", ") : "Tanpa kanal";
}
