import type { MenuCategory, MenuItem } from "@/modules/home/constants/menu-data";

/**
 * Pengelompokan menu, MURNI dan teruji.
 *
 * Dulu logika ini tertanam di dalam kode pengambilan data (`outlet-menu.ts`,
 * `keliling-menu.ts`), jadi aturannya tidak bisa diuji tanpa menyalakan API.
 * Di sini ia dipisah: loader hanya mengambil data, aturan ada di berkas ini.
 * Tanpa `server-only` dan tanpa fetch, supaya bisa diuji dan dipakai di mana saja.
 */

/** Bentuk produk dari `GET /products`, hanya medan yang dibutuhkan menu. */
export interface MenuApiProduct {
  sku: string;
  /** Dikunci (R-081); dipakai panggung best seller untuk mencari item. */
  slug?: string;
  title: string;
  basePrice: number | null;
  priceNote: string | null;
  isFavourite?: boolean;
  isSoldOut: boolean;
  sortOrder: number;
  categorySlug: string | null;
}

/** Bentuk kategori dari `GET /categories`. */
export interface MenuApiCategory {
  slug: string;
  name: string;
  sortOrder: number;
  status: "draft" | "published" | "archived";
}

/** Slug kategori biji. Slug dikunci (R-081), jadi aman jadi pembeda. */
export const ROASTERY_CORNER = "roastery-corner";

/** Slug kategori non-kopi. Slug dikunci (R-081), jadi aman jadi pembeda. */
export const NON_COFFEE_SLUG = "non-coffee";
/** Nama lama, masih dipakai KelilingBoard. */
export const NON_COFFEE = NON_COFFEE_SLUG;

/**
 * "8000" jadi "8k", sesuai cara menu cetaknya menulis harga.
 *
 * Aturannya SAMA untuk menu outlet dan keliling, supaya satu item yang muncul
 * di keduanya terbaca dengan bentuk harga yang sama. `priceNote` dipakai apa
 * adanya ("15k / 100gr"). Harga 0 dianggap kosong, jangan pernah "0k".
 */
export function shortPrice(
  product: Pick<MenuApiProduct, "basePrice" | "priceNote">,
): string {
  if (product.priceNote) return product.priceNote;
  if (product.basePrice === null || product.basePrice === 0) return "";
  return product.basePrice % 1000 === 0
    ? `${product.basePrice / 1000}k`
    : `Rp ${product.basePrice.toLocaleString("id-ID")}`;
}

/**
 * Satu baris menu. Penanda `favourite` dan `soldOut` hanya ada bila benar,
 * supaya item biasa tetap kecil. Item habis TETAP tampil (R-078).
 */
function toItem(product: MenuApiProduct): MenuItem {
  return {
    name: product.title,
    price: shortPrice(product),
    ...(product.slug ? { slug: product.slug } : {}),
    ...(product.isFavourite ? { favourite: true } : {}),
    ...(product.isSoldOut ? { soldOut: true } : {}),
  };
}

/**
 * Menu outlet: kelompok = kategori TERBIT menurut urutannya, judul = nama
 * kategori, bukan urutan produk yang kebetulan muncul lebih dulu.
 *
 * Produk tanpa kategori, atau berkategori yang tidak terbit, tidak punya kartu
 * untuk ditempati (kartu itu kategorinya) dan masuk `orphans` sebagai SKU,
 * supaya pemanggil bisa mencatatnya di log build (R-079). Kelompok kosong
 * dibuang agar kategori yang belum diisi tidak meninggalkan kartu kosong.
 */
export function groupOutletMenu(
  products: MenuApiProduct[],
  categories: MenuApiCategory[],
): { groups: MenuCategory[]; orphans: string[] } {
  const groups = new Map<string, MenuCategory>();
  const published = categories.filter((category) => category.status === "published");
  for (const category of [...published].sort((a, b) => a.sortOrder - b.sortOrder)) {
    groups.set(category.slug, { id: category.slug, name: category.name, items: [] });
  }

  const orphans: string[] = [];
  for (const product of products) {
    const group = product.categorySlug ? groups.get(product.categorySlug) : undefined;
    if (!group) {
      orphans.push(product.sku);
      continue;
    }
    group.items.push(toItem(product));
  }

  return {
    groups: [...groups.values()].filter((group) => group.items.length > 0),
    orphans,
  };
}

/**
 * Menu keliling: dua ember menurut slug (R-080). Berkategori `non-coffee`
 * masuk Non-Coffee, sisanya (termasuk tanpa kategori) masuk Coffee. Slug
 * dikunci (R-081), jadi mengganti nama kategori tidak memindahkan item.
 * Kelompok kosong dibuang agar tidak ada judul menggantung tanpa isi.
 */
export function groupKelilingMenu(products: MenuApiProduct[]): MenuCategory[] {
  const coffee: MenuCategory = { id: "coffee", name: "Coffee", items: [] };
  const nonCoffee: MenuCategory = { id: NON_COFFEE_SLUG, name: "Non-Coffee", items: [] };

  for (const product of products) {
    (product.categorySlug === NON_COFFEE_SLUG ? nonCoffee : coffee).items.push(toItem(product));
  }

  return [coffee, nonCoffee].filter((group) => group.items.length > 0);
}

/**
 * Roastery Corner tidak dirinci di papan menu outlet: daftarnya sudah ada di
 * halaman Produk. Kelompoknya dikeluarkan dan jumlah itemnya dikembalikan
 * untuk tautan ke sana (0 bila kelompoknya tidak ada).
 */
export function splitRoasteryCorner(groups: MenuCategory[]): {
  menu: MenuCategory[];
  roasteryCount: number;
} {
  const roastery = groups.find((group) => group.id === ROASTERY_CORNER);
  return {
    menu: groups.filter((group) => group.id !== ROASTERY_CORNER),
    roasteryCount: roastery ? roastery.items.length : 0,
  };
}

/** Jumlah item menu tanpa Roastery Corner, angka yang sama dengan papan menu. */
export function countMenuItems(groups: MenuCategory[]): number {
  return groups
    .filter((group) => group.id !== ROASTERY_CORNER)
    .reduce((sum, group) => sum + group.items.length, 0);
}
