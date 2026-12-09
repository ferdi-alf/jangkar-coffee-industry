import { afterEach, describe, expect, it, vi } from "vitest";

import type { PublicSettings } from "@/modules/home/lib/site-settings";

import { SHARE_IMAGE, pageMetadata, siteOrigin } from "./page-metadata";

function settings(seo: Partial<PublicSettings["seo"]> = {}): Pick<PublicSettings, "seo"> {
  return {
    seo: {
      title: "Jangkar Coffee Industry | Multi-Origin Coffee & Roastery Palembang",
      description: "Slogan",
      keywords: "",
      ogTitle: null,
      ogDescription: null,
      siteUrl: "https://www.kopijangkar.com/",
      organizationName: "Jangkar Coffee Industry",
      ogImageUrl: null,
      logoUrl: null,
      faviconUrl: null,
      twitterHandle: null,
      themeColor: "#FBFAF8",
      robotsIndex: true,
      ...seo,
    },
  };
}

const ORIGIN = "https://www.kopijangkar.com";

afterEach(() => vi.unstubAllEnvs());

describe("siteOrigin", () => {
  it("memakai site_url tanpa garis miring penutup", () => {
    expect(siteOrigin(settings())).toBe(ORIGIN);
  });

  it("jatuh ke NEXT_PUBLIC_SITE_URL lalu localhost bila site_url kosong atau rusak", () => {
    vi.stubEnv("NEXT_PUBLIC_SITE_URL", "https://contoh.test/");
    expect(siteOrigin(settings({ siteUrl: null }))).toBe("https://contoh.test");
    expect(siteOrigin(settings({ siteUrl: "bukan url" }))).toBe("https://contoh.test");
    vi.stubEnv("NEXT_PUBLIC_SITE_URL", "");
    expect(siteOrigin(settings({ siteUrl: "javascript:alert(1)" }))).toBe("http://localhost:3000");
  });
});

describe("pageMetadata", () => {
  it("produk id: kanonik, tiga hreflang mutlak, x-default ke id", () => {
    const meta = pageMetadata({ page: "products", locale: "id", title: "Produk", description: "Biji", settings: settings() });
    expect(meta.alternates?.canonical).toBe(`${ORIGIN}/id/produk`);
    expect(meta.alternates?.languages).toEqual({
      id: `${ORIGIN}/id/produk`,
      en: `${ORIGIN}/en/products`,
      "x-default": `${ORIGIN}/id/produk`,
    });
    expect(meta.title).toBe("Produk");
    expect(meta.description).toBe("Biji");
  });

  it("keliling en: og dan twitter milik halaman, nama situs, locale dan pasangannya", () => {
    const meta = pageMetadata({ page: "keliling", locale: "en", title: "Keliling", description: "Fleet", settings: settings() });
    expect(meta.openGraph).toMatchObject({
      type: "website",
      siteName: "Jangkar Coffee Industry",
      locale: "en_US",
      alternateLocale: ["id_ID"],
      url: `${ORIGIN}/en/menu/keliling`,
      title: "Keliling · Jangkar Coffee Industry",
      description: "Fleet",
    });
    expect(meta.twitter).toMatchObject({
      card: "summary_large_image",
      title: "Keliling · Jangkar Coffee Industry",
      description: "Fleet",
    });
  });

  it("gambar berbagi cadangan mutlak 1200x630 bila og_image_url kosong", () => {
    const meta = pageMetadata({ page: "about", locale: "id", title: "Tentang", description: "x", settings: settings() });
    const image = { url: `${ORIGIN}${SHARE_IMAGE}`, width: 1200, height: 630, alt: "Jangkar Coffee Industry" };
    expect(meta.openGraph?.images).toEqual([image]);
    expect(meta.twitter?.images).toEqual([image]);
  });

  it("og_image_url terisi menang; alamat relatif dijadikan mutlak", () => {
    const abs = pageMetadata({ page: "home", locale: "id", title: "T", description: "D", settings: settings({ ogImageUrl: "https://cdn.test/og.jpg" }) });
    expect(abs.openGraph?.images).toEqual([{ url: "https://cdn.test/og.jpg", alt: "Jangkar Coffee Industry" }]);
    const rel = pageMetadata({ page: "home", locale: "id", title: "T", description: "D", settings: settings({ ogImageUrl: "/og/lain.jpg" }) });
    expect(rel.openGraph?.images).toEqual([{ url: `${ORIGIN}/og/lain.jpg`, alt: "Jangkar Coffee Industry" }]);
  });

  it("beranda: judul mutlak tanpa templat, og memakai og_title bila ada", () => {
    const meta = pageMetadata({
      page: "home",
      locale: "id",
      title: "Jangkar Coffee Industry | Roastery",
      description: "D",
      settings: settings({ ogTitle: "OG", ogDescription: "OGD" }),
    });
    expect(meta.title).toEqual({ absolute: "Jangkar Coffee Industry | Roastery" });
    expect(meta.alternates?.canonical).toBe(`${ORIGIN}/id`);
    expect(meta.openGraph).toMatchObject({ title: "OG", description: "OGD" });
    expect(meta.twitter).toMatchObject({ title: "OG", description: "OGD" });
  });

  it("noindex hanya saat robots_index mati", () => {
    const on = pageMetadata({ page: "contact", locale: "id", title: "Kontak", description: "x", settings: settings() });
    expect(on.robots).toBeUndefined();
    const off = pageMetadata({ page: "contact", locale: "id", title: "Kontak", description: "x", settings: settings({ robotsIndex: false }) });
    expect(off.robots).toEqual({ index: false, follow: false });
  });

  it("handle twitter menjadi creator ber-@", () => {
    const meta = pageMetadata({ page: "menu", locale: "id", title: "Menu", description: "x", settings: settings({ twitterHandle: "kopijangkar" }) });
    expect(meta.twitter).toMatchObject({ creator: "@kopijangkar" });
  });
});
