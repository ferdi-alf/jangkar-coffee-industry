/**
 * Permission per peran, satu sumber kebenaran untuk server dan panel.
 *
 * Isinya matriks "role × permission" di `docs/02-system-design.md`. Rute baru memakai
 * `requirePermission(key)`; rute lama boleh tetap `requireRole` sampai halamannya diredesign,
 * karena perilakunya sama. Panel menerima daftar ini lewat `GET /auth/me` untuk merender menu dan
 * tombol, dan server tetap memeriksa setiap permintaan: menyembunyikan tombol bukan pagar.
 *
 * Kunci BI sudah ada di sini walau halamannya belum dibangun, supaya matriksnya utuh di satu
 * tempat. Semuanya hanya owner (R-066).
 */
export const PERMISSIONS = [
  // Kelola situs
  "site-dashboard.view",
  "categories.view",
  "categories.manage",
  "menu-products.view",
  "menu-products.manage",
  "menu-products.toggle-sold-out",
  "keliling-menu.manage",
  "roastery-products.view",
  "roastery-products.manage",
  "outlets.view",
  "outlets.manage",
  "site-content.manage",
  "media.upload",
  "timeline.manage",
  "seo.manage",
  "site-contact.manage",
  "contact-messages.view",
  "contact-messages.mark-read",
  "contact-messages.delete",
  "profile.update",
  "users.manage",
  // Bisnis (hanya owner, R-066)
  "bi-summary.view",
  "bi-revenue.view",
  "sales-orders.view",
  "sales-orders.annotate",
  "vouchers.view",
  "settlements.view",
  "settlements.explain",
  "product-profit.view",
  "product-costs.manage",
  "product-prices.manage",
  "qris-cost-rates.manage",
  "margin-targets.manage",
  "owner-deductions.manage",
  "calculation-parameters.manage",
  "product-mappings.manage",
  "import-batches.manage",
  "bi-recompute.run",
  "channel-sources.view",
  "sync-runs.request",
  "channel-connections.manage",
  "reports.view",
  "exports.create",
  "accounting-periods.close",
  "accounting-periods.reopen",
  "finance-audit.view",
  "qris-refunds.manage",
  "qris-terminals.manage",
] as const;

export type Permission = (typeof PERMISSIONS)[number];

export type Role = "owner" | "staff";

/**
 * Staff mendapat daftar tertutup; owner mendapat semuanya. Ditulis sebagai daftar izin staff,
 * bukan daftar larangan, supaya permission baru yang lupa dipetakan jatuh ke "tidak boleh" bagi
 * staff, bukan "boleh". Gagal tertutup.
 */
const STAFF_PERMISSIONS: readonly Permission[] = [
  "site-dashboard.view",
  "categories.view",
  "menu-products.view",
  "menu-products.toggle-sold-out",
  "keliling-menu.manage",
  "roastery-products.view",
  "outlets.view",
  "contact-messages.view",
  "contact-messages.mark-read",
  "profile.update",
];

const ROLE_PERMISSIONS: Record<Role, ReadonlySet<Permission>> = {
  owner: new Set(PERMISSIONS),
  staff: new Set(STAFF_PERMISSIONS),
};

export function permissionsFor(role: Role): Permission[] {
  /* Urutan mengikuti PERMISSIONS, supaya respons /auth/me stabil antar permintaan. */
  return PERMISSIONS.filter((key) => ROLE_PERMISSIONS[role].has(key));
}

export function hasPermission(role: Role, key: Permission): boolean {
  return ROLE_PERMISSIONS[role]?.has(key) ?? false;
}
