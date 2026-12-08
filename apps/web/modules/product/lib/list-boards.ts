import { NON_COFFEE_SLUG } from "@/modules/menu/lib/menu";
import type { ProductListItem } from "@/modules/product/contracts/product";

/**
 * Fungsi murni untuk papan daftar panel (T7). Tanpa React, tanpa jaringan.
 */

export interface KelilingGroup {
  id: "coffee" | "non-coffee";
  name: "Coffee" | "Non-Coffee";
  items: ProductListItem[];
}

/**
 * Dua ember menu keliling (R-080), menurut SLUG kategori yang dikunci (R-081),
 * tidak pernah menurut nama. Tanpa kategori masuk Coffee. Kelompok kosong tetap
 * dikembalikan, UI yang menyaringnya. Tidak butuh daftar kategori karena
 * `categorySlug` sudah ikut di tiap item.
 */
export function groupKeliling(items: ProductListItem[]): KelilingGroup[] {
  const coffee: KelilingGroup = { id: "coffee", name: "Coffee", items: [] };
  const nonCoffee: KelilingGroup = { id: "non-coffee", name: "Non-Coffee", items: [] };
  for (const item of items) {
    (item.categorySlug === NON_COFFEE_SLUG ? nonCoffee : coffee).items.push(item);
  }
  return [coffee, nonCoffee];
}

/** Jumlah produk per `categoryId`. Kategori tanpa produk tidak muncul: baca `?? 0`. */
export function categoryCounts(
  products: Pick<ProductListItem, "categoryId">[],
): Record<string, number> {
  const counts: Record<string, number> = {};
  for (const product of products) {
    if (!product.categoryId) continue;
    counts[product.categoryId] = (counts[product.categoryId] ?? 0) + 1;
  }
  return counts;
}

/** Jumlah produk tanpa kategori (tidak tampil di menu situs). */
export function uncategorizedCount(products: Pick<ProductListItem, "categoryId">[]): number {
  return products.filter((product) => !product.categoryId).length;
}

export interface StoreStatus {
  active: { platform: string; label: string }[];
  /** True bila tidak ada satu pun tautan https: (tombol toko di situs mati). */
  inactive: boolean;
}

function storeLabel(platform: string): string {
  return platform ? platform.charAt(0).toUpperCase() + platform.slice(1) : platform;
}

/** Hanya URL berawalan `https:` yang aktif (R-082). */
export function storeStatus(links: ProductListItem["marketplaceLinks"]): StoreStatus {
  const active: StoreStatus["active"] = [];
  for (const link of links) {
    if (/^https:\/\/\S+/i.test(link.url.trim())) {
      active.push({ platform: link.marketplace, label: storeLabel(link.marketplace) });
    }
  }
  return { active, inactive: active.length === 0 };
}
