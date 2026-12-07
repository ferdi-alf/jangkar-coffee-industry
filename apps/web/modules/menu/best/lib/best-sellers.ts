import type { MenuCategory, MenuItem } from "@/modules/home/constants/menu-data";

/**
 * Panggung best seller (docs/design/panggung-best-seller.md §5.1). MURNI dan teruji.
 *
 * Daftarnya statis (keputusan Ferdi 2026-12-04); nama, harga, dan status habis TETAP dibaca dari
 * katalog menurut slug, supaya panggung tidak pernah berbohong. Slug dikunci (R-081), jadi mengganti
 * judul di panel tidak memutus tautannya.
 */
export const BEST_SELLERS = [
  { slug: "kopi-susu-jangkar", key: "kopiSusu", asset: "kopi-susu", fallbackName: "Kopi Susu Jangkar" },
  { slug: "jangkar-gold-latte", key: "goldLatte", asset: "gold-latte", fallbackName: "Jangkar Gold Latte" },
  { slug: "matcha-latte", key: "matcha", asset: "matcha", fallbackName: "Matcha Latte" },
] as const;

export type BestKey = (typeof BEST_SELLERS)[number]["key"];
export type BestAsset = (typeof BEST_SELLERS)[number]["asset"];

export interface BestSeller {
  slug: string;
  key: BestKey;
  asset: BestAsset;
  name: string;
  price: string;
  soldOut: boolean;
}

const flat = (groups: MenuCategory[]): MenuItem[] => groups.flatMap((g) => g.items);

/**
 * Best seller dalam urutan tetap, dicari menurut slug di `groups` (menu tab yang terbuka).
 *
 * Menu dari API (item berslug): minuman yang tidak ada di tab itu DISEMBUNYIKAN dan dicatat di `missing`
 * (keputusan Ferdi 2026-12-07: owner yang menonaktifkan atau mencabut minuman dari kanal tidak boleh
 * dibantah panggung). Menu cadangan tanpa slug (API mati saat build): dicari menurut nama di `fallback`
 * (konstanta `menu-data.ts`); tidak ketemu, nama cadangan tanpa harga (bukan "Rp 0").
 */
export function pickBestSellers(
  groups: MenuCategory[],
  fallback: MenuCategory[],
): { items: BestSeller[]; missing: string[] } {
  const live = flat(groups);
  const fromApi = live.some((i) => !!i.slug);
  const spare = flat(fallback);
  const missing: string[] = [];
  const items: BestSeller[] = [];
  for (const b of BEST_SELLERS) {
    const hit = live.find((i) => i.slug === b.slug);
    if (fromApi && !hit) {
      missing.push(b.slug);
      continue;
    }
    const item = hit ?? spare.find((i) => i.name === b.fallbackName);
    items.push({
      slug: b.slug,
      key: b.key,
      asset: b.asset,
      name: item?.name ?? b.fallbackName,
      price: item?.price ?? "",
      soldOut: !!item?.soldOut,
    });
  }
  return { items, missing };
}
