import { readdirSync, readFileSync } from "node:fs";
import { fileURLToPath } from "node:url";

import { describe, expect, it } from "vitest";

import {
  changedFields,
  fieldLabel,
  groupSections,
  pageOf,
  siteHref,
  unknownSegments,
} from "./content-groups";

const MIGRATIONS = fileURLToPath(
  new URL("../../../../../supabase/migrations/", import.meta.url),
);

/** Semua kunci medan bertitik di migrasi isi seksi aktif dan seed lama (form.* dipindah dari `contact`). */
function migrationKeys(): string[] {
  const keys = new Set<string>();
  for (const file of readdirSync(MIGRATIONS)) {
    if (!/^2026(0903_0100|1201|1203|1204)/.test(file)) continue;
    const sql = readFileSync(MIGRATIONS + file, "utf8")
      .split(/\r?\n/)
      .filter((l) => !l.trim().startsWith("--"))
      .join("\n");
    for (const m of sql.matchAll(
      /'([a-zA-Z][a-zA-Z0-9]*(?:\.[a-zA-Z0-9]+)+)'/g,
    ))
      keys.add(m[1]!);
  }
  return [...keys].filter(
    (k) => !/\.(sql|webp|png|jpg|com|id)$/.test(k) && !k.includes("www"),
  );
}

describe("fieldLabel (K16, V15)", () => {
  it("semua kunci di migrasi berlabel, tanpa segmen yang jatuh ke kunci mentah", () => {
    const keys = migrationKeys();
    expect(keys.length).toBeGreaterThan(200);
    const unknown = keys.flatMap((k) =>
      unknownSegments(k).map((seg) => `${k} (${seg})`),
    );
    expect(unknown).toEqual([]);
  });

  it("menyusun label dari segmen", () => {
    expect(fieldLabel("buy.online.title")).toBe(
      "Cara membeli · Toko daring · Judul",
    );
    expect(fieldLabel("hero.lede")).toBe("Pembuka · Paragraf pembuka");
    expect(fieldLabel("faq.0.q")).toBe("Tanya jawab · Butir 1 · Pertanyaan");
  });
});

describe("kelompok seksi", () => {
  it("seksi aktif ke halamannya, kunci lain ke kelompok tidak tampil", () => {
    expect(
      ["home", "products", "menus", "company", "contacts"].map(pageOf),
    ).toEqual(["home", "products", "menu", "about", "contact"]);
    expect(
      ["hero", "chain", "about", "contact", "outlet", "menu", "keliling"].every(
        (k) => pageOf(k) === "archive",
      ),
    ).toBe(true);
    expect(pageOf("seksi-baru")).toBe("archive");
  });

  it("urut halaman situs, arsip terakhir, kelompok kosong dibuang", () => {
    const groups = groupSections([
      { key: "about", sortOrder: 1 },
      { key: "contacts", sortOrder: 5 },
      { key: "home", sortOrder: 10 },
    ]);
    expect(groups.map((g) => g.page)).toEqual(["home", "contact", "archive"]);
    expect(groups.at(-1)!.label).toBe("Tidak tampil di situs");
  });
});

describe("siteHref (K31, V31)", () => {
  it("lima seksi aktif ke rute Indonesia, arsip tanpa tautan", () => {
    expect(siteHref("home")).toBe("/id");
    expect(siteHref("products")).toBe("/id/produk");
    expect(siteHref("menus")).toBe("/id/menu");
    expect(siteHref("company")).toBe("/id/tentang");
    expect(siteHref("contacts")).toBe("/id/kontak");
    expect(siteHref("hero")).toBeNull();
    expect(siteHref("outlet")).toBeNull();
  });
});

describe("changedFields (K16)", () => {
  const section = {
    fields: [
      { id: "a", values: { id: "Halo", en: "Hello" } },
      { id: "b", values: { id: "Satu", en: "One" } },
    ],
  };
  it("hanya medan yang berubah", () => {
    expect(
      changedFields(section, {
        a: { id: "Halo", en: "Hello" },
        b: { id: "Satu", en: "One!" },
      }),
    ).toEqual([{ id: "b", values: { id: "Satu", en: "One!" } }]);
  });
  it("tanpa perubahan: kosong", () => {
    expect(changedFields(section, { a: { id: "Halo", en: "Hello" } })).toEqual(
      [],
    );
  });
});
