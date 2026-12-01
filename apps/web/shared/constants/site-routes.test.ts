import { describe, expect, it } from "vitest";
import { LOCALES } from "@/i18n/config";
import { SITE_PAGES, SITE_ROUTES, pairOf, pathFor } from "./site-routes";

const EXPECTED = {
  home: { id: "/id", en: "/en" },
  products: { id: "/id/produk", en: "/en/products" },
  menu: { id: "/id/menu", en: "/en/menu" },
  keliling: { id: "/id/menu/keliling", en: "/en/menu/keliling" },
  about: { id: "/id/tentang", en: "/en/about" },
  contact: { id: "/id/kontak", en: "/en/contact" },
} as const;

describe("site-routes", () => {
  it("lists the six pages in order", () => {
    expect([...SITE_PAGES]).toEqual(["home", "products", "menu", "keliling", "about", "contact"]);
    expect(SITE_ROUTES).toEqual(EXPECTED);
  });

  it("pathFor returns the address of every page in both languages", () => {
    for (const page of SITE_PAGES) {
      for (const locale of LOCALES) {
        expect(pathFor(page, locale)).toBe(EXPECTED[page][locale]);
      }
    }
  });

  it("pathFor appends a hash", () => {
    expect(pathFor("products", "id", "cara-membeli")).toBe("/id/produk#cara-membeli");
    expect(pathFor("home", "en", "x")).toBe("/en#x");
  });

  it("pairOf finds every page from either language", () => {
    for (const page of SITE_PAGES) {
      for (const locale of LOCALES) {
        expect(pairOf(EXPECTED[page][locale])).toEqual({ page, paths: EXPECTED[page] });
      }
    }
    expect(pairOf("/en/products")).toEqual({
      page: "products",
      paths: { id: "/id/produk", en: "/en/products" },
    });
  });

  it("pairOf ignores trailing slash, query, and hash", () => {
    expect(pairOf("/id/produk/").page).toBe("products");
    expect(pairOf("/en/about?ref=nav").page).toBe("about");
    expect(pairOf("/id/produk#cara-membeli").page).toBe("products");
    expect(pairOf("/en/contact/?a=1#b").page).toBe("contact");
    expect(pairOf("/id/").page).toBe("home");
  });

  it("pairOf matches exactly, keliling is not menu", () => {
    expect(pairOf("/id/menu/keliling").page).toBe("keliling");
    expect(pairOf("/id/menu").page).toBe("menu");
    expect(pairOf("/en/menu/keliling/").page).toBe("keliling");
  });

  it("pairOf falls back to the home pair on unknown addresses", () => {
    expect(pairOf("/id/tidak-ada")).toEqual({ page: "home", paths: EXPECTED.home });
    expect(pairOf("/fr/products")).toEqual({ page: "home", paths: EXPECTED.home });
    expect(pairOf("/")).toEqual({ page: "home", paths: EXPECTED.home });
  });
});
