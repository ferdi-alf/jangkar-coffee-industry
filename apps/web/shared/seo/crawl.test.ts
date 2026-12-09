import { describe, expect, it } from "vitest";
import { robotsRules, sitemapEntries } from "./crawl";

const ORIGIN = "https://jangkar.example";

describe("sitemapEntries", () => {
  const entries = sitemapEntries(ORIGIN);

  it("memuat 12 alamat: 6 halaman kali id dan en", () => {
    expect(entries).toHaveLength(12);
    expect(new Set(entries.map((e) => e.url)).size).toBe(12);
  });

  it("tiap entri membawa pasangan bahasa mutlak dan x-default ke id", () => {
    const produk = entries.find((e) => e.url === `${ORIGIN}/en/products`);
    expect(produk?.alternates?.languages).toEqual({
      id: `${ORIGIN}/id/produk`,
      en: `${ORIGIN}/en/products`,
      "x-default": `${ORIGIN}/id/produk`,
    });
  });

  it("tanpa lastModified", () => {
    expect(entries.every((e) => !("lastModified" in e))).toBe(true);
  });

  it("tanpa panel, /arah, atau login", () => {
    for (const e of entries) {
      expect(e.url).not.toMatch(/\/(arah|dashboard|login)/);
    }
  });
});

describe("robotsRules", () => {
  it("indeks menyala: izinkan /, larang /api/, ada peta situs", () => {
    const r = robotsRules(ORIGIN, true);
    expect(r.rules).toEqual({ userAgent: "*", allow: "/", disallow: "/api/" });
    expect(r.sitemap).toBe(`${ORIGIN}/sitemap.xml`);
  });

  it("indeks mati: larang /, tanpa peta situs", () => {
    const r = robotsRules(ORIGIN, false);
    expect(r.rules).toEqual({ userAgent: "*", disallow: "/" });
    expect(r.sitemap).toBeUndefined();
  });
});
