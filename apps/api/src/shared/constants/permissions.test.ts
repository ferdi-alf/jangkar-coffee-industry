import { describe, expect, it } from "vitest";

import { PERMISSIONS, hasPermission, permissionsFor } from "./permissions.js";

/* Delapan item sidebar staff di "Peta navigasi per role" lahir dari permission ini. */
const STAFF_EXPECTED = [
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

describe("matriks permission", () => {
  it("owner memegang setiap permission", () => {
    expect(permissionsFor("owner")).toEqual([...PERMISSIONS]);
  });

  it("staff hanya memegang daftar tertutupnya, dalam urutan matriks", () => {
    expect(permissionsFor("staff")).toEqual(STAFF_EXPECTED);
  });

  it("staff tidak memegang satu pun permission BI (R-066)", () => {
    const bi = PERMISSIONS.slice(PERMISSIONS.indexOf("bi-summary.view"));
    for (const key of bi) expect(hasPermission("staff", key)).toBe(false);
  });

  it("staff tidak bisa mengelola isi, pengguna, atau menghapus pesan", () => {
    for (const key of ["site-content.manage", "users.manage", "contact-messages.delete", "media.upload"] as const) {
      expect(hasPermission("staff", key)).toBe(false);
    }
  });

  it("peran yang tidak dikenal tidak memegang apa pun (gagal tertutup)", () => {
    // Peran dari basis data bisa saja bernilai di luar tipe; jawabannya harus "tidak".
    expect(hasPermission("tamu" as never, "site-dashboard.view")).toBe(false);
  });

  it("tidak ada kunci ganda", () => {
    expect(new Set(PERMISSIONS).size).toBe(PERMISSIONS.length);
  });
});
