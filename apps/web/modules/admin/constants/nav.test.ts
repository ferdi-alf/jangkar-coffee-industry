import { describe, expect, it } from "vitest";

import { ADMIN_ROUTES } from "@/shared/constants/routes";

import { ADMIN_NAV, ADMIN_PAGE_TITLE, navFor } from "./nav";

/* Salinan permission staff dari apps/api/src/shared/constants/permissions.ts. Kalau matriks di
   sana berubah, uji ini harus ikut diubah dengan sengaja. */
const STAFF = [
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

const ALL = ADMIN_NAV.flatMap((group) => group.items.map((item) => item.permission));

const hrefs = (groups: ReturnType<typeof navFor>) => groups.flatMap((g) => g.items.map((i) => i.href));

describe("menu panel", () => {
  it("owner melihat 13 item Kelola situs dari peta navigasi", () => {
    expect(hrefs(navFor(ALL))).toHaveLength(13);
  });

  it("staff melihat tepat 8 item, tanpa isi situs, SEO, kontak, timeline, dan pengguna", () => {
    expect(hrefs(navFor(STAFF))).toEqual([
      "/dashboard",
      "/category",
      "/menu",
      "/keliling",
      "/ecommerce",
      "/outlet",
      "/profil",
      "/pesan",
    ]);
  });

  it("tanpa permission tidak ada grup kosong yang tersisa", () => {
    expect(navFor([])).toEqual([]);
  });

  it("hanya satu grup yang bisa dilipat", () => {
    expect(ADMIN_NAV.filter((g) => g.collapsible)).toHaveLength(1);
  });

  it("setiap item punya rute di ADMIN_ROUTES dan judul halaman", () => {
    for (const href of hrefs(navFor(ALL))) {
      expect(ADMIN_ROUTES).toContain(href.slice(1));
      expect(ADMIN_PAGE_TITLE[href]).toBeDefined();
    }
  });
});
