import { describe, expect, it } from "vitest";
import type { PublicSettings } from "@/modules/home/lib/site-settings";
import type { OutletInfo } from "@/modules/home/lib/outlet";
import type { MenuCategory } from "@/modules/home/constants/menu-data";
import type { CatalogProduct } from "@/modules/products/lib/catalog";
import type { FaqItem } from "@/modules/contact/lib/contact-page";
import type { SitePage } from "@/shared/constants/site-routes";
import {
  breadcrumbNode,
  faqNode,
  graph,
  hqNode,
  menuNode,
  organizationNode,
  productNodes,
  websiteNode,
} from "./structured-data";

const ORIGIN = "https://www.kopijangkar.com";
const SHARE = `${ORIGIN}/og/jangkar.jpg`;

const settings: PublicSettings = {
  seo: {
    title: "t",
    description: "d",
    keywords: "",
    ogTitle: null,
    ogDescription: null,
    siteUrl: ORIGIN,
    organizationName: "Jangkar Coffee Industry",
    ogImageUrl: null,
    logoUrl: null,
    faviconUrl: null,
    twitterHandle: null,
    themeColor: "#fff",
    robotsIndex: true,
  },
  contact: {
    phone: "0899-9993-030",
    phoneHref: "tel:+628999993030",
    whatsapp: null,
    email: null,
    address: "Jl. Sako, Palembang",
    mapsQuery: null,
    siteLabel: null,
    siteUrl: null,
  },
  social: [
    { platform: "instagram", url: "https://instagram.com/jangkar", label: null },
    { platform: "tiktok", url: "https://tiktok.com/@jangkar", label: null },
  ],
  stores: [],
};

const outlet: OutletInfo = {
  name: "HQ Sako",
  address: "Jl. Sako, Palembang",
  hours: "08.00 - 22.00",
  mapsQuery: "q",
  lat: -2.9,
  lng: 104.7,
  coordsApproximate: true,
};

const labels: Record<SitePage, string> = {
  home: "Beranda",
  products: "Produk",
  menu: "Menu",
  keliling: "Keliling",
  about: "Tentang",
  contact: "Kontak",
};

function product(over: Partial<CatalogProduct>): CatalogProduct {
  return {
    sku: "S",
    slug: "robusta-a",
    title: "Robusta A",
    description: null,
    basePrice: null,
    priceNote: null,
    image: null,
    isSoldOut: false,
    isEcommerce: true,
    categorySlug: null,
    sortOrder: 0,
    marketplaceLinks: [],
    channels: [],
    ...over,
  };
}

describe("organizationNode (K8)", () => {
  it("memuat nama, alias, url, logo cadangan, sameAs https, kontak", () => {
    const n = organizationNode({ settings, origin: ORIGIN, locale: "id" });
    expect(n["@type"]).toBe("Organization");
    expect(n["@id"]).toBe(`${ORIGIN}/#organization`);
    expect(n.name).toBe("Jangkar Coffee Industry");
    expect(n.alternateName).toEqual(["Kopi Jangkar"]);
    expect(n.url).toBe(`${ORIGIN}/id`);
    expect(n.logo).toBe(`${ORIGIN}/icon.png`);
    expect(n.sameAs).toEqual(["https://instagram.com/jangkar", "https://tiktok.com/@jangkar"]);
    expect(n.contactPoint).toEqual({
      "@type": "ContactPoint",
      telephone: "+628999993030",
      contactType: "customer service",
      availableLanguage: ["id", "en"],
    });
  });

  it("sameAs hanya https: http dan javascript dibuang, toko ikut", () => {
    const n = organizationNode({
      settings: {
        ...settings,
        social: [
          { platform: "facebook", url: "http://fb.com/x", label: null },
          { platform: "x", url: "javascript:alert(1)", label: null },
          { platform: "youtube", url: "https://youtube.com/x", label: null },
        ],
        stores: [{ platform: "shopee", url: "https://shopee.co.id/jangkar" }],
      },
      origin: ORIGIN,
      locale: "en",
    });
    expect(n.sameAs).toEqual(["https://youtube.com/x", "https://shopee.co.id/jangkar"]);
    expect(n.url).toBe(`${ORIGIN}/en`);
  });

  it("tanpa sosial dan telepon: sameAs dan contactPoint hilang; logo https dipakai; nama cadangan", () => {
    const n = organizationNode({
      settings: {
        ...settings,
        seo: { ...settings.seo, organizationName: null, logoUrl: "https://cdn.x/logo.png" },
        contact: { ...settings.contact, phoneHref: null },
        social: [{ platform: "x", url: "http://x.com/a", label: null }],
      },
      origin: ORIGIN,
      locale: "id",
    });
    expect(n).not.toHaveProperty("sameAs");
    expect(n).not.toHaveProperty("contactPoint");
    expect(n.logo).toBe("https://cdn.x/logo.png");
    expect(n.name).toBe("Jangkar Coffee Industry");
  });

  it("logo bukan https jatuh ke icon.png", () => {
    const n = organizationNode({
      settings: { ...settings, seo: { ...settings.seo, logoUrl: "/uploads/logo.png" } },
      origin: ORIGIN,
      locale: "id",
    });
    expect(n.logo).toBe(`${ORIGIN}/icon.png`);
  });
});

describe("websiteNode", () => {
  it("menunjuk publisher dan locale", () => {
    const n = websiteNode({ settings, origin: ORIGIN, locale: "en" });
    expect(n).toMatchObject({
      "@type": "WebSite",
      "@id": `${ORIGIN}/#website`,
      name: "Jangkar Coffee Industry",
      url: `${ORIGIN}/en`,
      inLanguage: "en",
      publisher: { "@id": `${ORIGIN}/#organization` },
    });
  });
});

describe("breadcrumbNode (K8)", () => {
  it("beranda tanpa simpul", () => {
    expect(breadcrumbNode({ origin: ORIGIN, locale: "id", page: "home", labels })).toBeNull();
  });
  it("halaman biasa: Beranda lalu halaman", () => {
    const n = breadcrumbNode({ origin: ORIGIN, locale: "en", page: "products", labels })!;
    expect(n["@type"]).toBe("BreadcrumbList");
    expect(n.itemListElement).toEqual([
      { "@type": "ListItem", position: 1, name: "Beranda", item: `${ORIGIN}/en` },
      { "@type": "ListItem", position: 2, name: "Produk", item: `${ORIGIN}/en/products` },
    ]);
  });
  it("keliling: Beranda, Menu, Keliling", () => {
    const n = breadcrumbNode({ origin: ORIGIN, locale: "id", page: "keliling", labels })!;
    expect(n.itemListElement.map((i) => i.name)).toEqual(["Beranda", "Menu", "Keliling"]);
    expect(n.itemListElement.map((i) => i.position)).toEqual([1, 2, 3]);
    expect(n.itemListElement[2].item).toBe(`${ORIGIN}/id/menu/keliling`);
  });
});

describe("hqNode (K9, K10)", () => {
  const base = { outlet, settings, origin: ORIGIN, locale: "id" as const, image: SHARE };

  it("koordinat perkiraan: tanpa geo, tanpa jam buka, rating, rentang harga", () => {
    const n = hqNode(base)!;
    expect(n["@type"]).toBe("CafeOrCoffeeShop");
    expect(n["@id"]).toBe(`${ORIGIN}/#hq`);
    expect(n.name).toBe("Jangkar Coffee Industry");
    expect(n.address).toEqual({
      "@type": "PostalAddress",
      streetAddress: "Jl. Sako, Palembang",
      addressLocality: "Palembang",
      addressRegion: "Sumatera Selatan",
      addressCountry: "ID",
    });
    expect(n.telephone).toBe("+628999993030");
    expect(n.image).toBe(SHARE);
    expect(n.url).toBe(`${ORIGIN}/id/kontak`);
    expect(n.hasMenu).toBe(`${ORIGIN}/id/menu`);
    expect(n.servesCuisine).toBe("Coffee");
    expect(n.parentOrganization).toEqual({ "@id": `${ORIGIN}/#organization` });
    for (const k of ["geo", "openingHours", "openingHoursSpecification", "aggregateRating", "priceRange"]) {
      expect(n).not.toHaveProperty(k);
    }
  });

  it("koordinat pasti: geo dari outlet", () => {
    const n = hqNode({ ...base, outlet: { ...outlet, coordsApproximate: false } })!;
    expect(n.geo).toEqual({ "@type": "GeoCoordinates", latitude: -2.9, longitude: 104.7 });
  });

  it("alamat kosong: tanpa simpul", () => {
    expect(hqNode({ ...base, outlet: { ...outlet, address: "  " } })).toBeNull();
  });

  it("tanpa telepon: telephone hilang; hasMenu ikut locale", () => {
    const n = hqNode({
      ...base,
      locale: "en",
      settings: { ...settings, contact: { ...settings.contact, phoneHref: null } },
    })!;
    expect(n).not.toHaveProperty("telephone");
    expect(n.hasMenu).toBe(`${ORIGIN}/en/menu`);
    expect(n.url).toBe(`${ORIGIN}/en/contact`);
  });
});

describe("menuNode (K11)", () => {
  const groups: MenuCategory[] = [
    {
      id: "a",
      name: "Signature",
      items: [
        { name: "Kopi Susu", price: "8k" },
        { name: "Americano", price: "8k", soldOut: true },
        { name: "Tanpa Harga", price: "" },
        { name: "Biji", price: "15k / 100gr" },
        { name: "Mahal", price: "Rp 12.500" },
      ],
    },
    { id: "kosong", name: "Kosong", items: [] },
  ];

  it("MenuSection per kelompok, kosong dibuang, offers IDR dan SoldOut", () => {
    const n = menuNode({ groups, title: "Menu Outlet", locale: "id" })!;
    expect(n).toMatchObject({ "@type": "Menu", name: "Menu Outlet", inLanguage: "id" });
    expect(n.hasMenuSection).toHaveLength(1);
    const s = n.hasMenuSection[0];
    expect(s).toMatchObject({ "@type": "MenuSection", name: "Signature" });
    const [susu, ameri, tanpa, biji, mahal] = s.hasMenuItem;
    expect(susu).toEqual({
      "@type": "MenuItem",
      name: "Kopi Susu",
      offers: {
        "@type": "Offer",
        price: 8000,
        priceCurrency: "IDR",
        availability: "https://schema.org/InStock",
      },
    });
    expect(ameri.offers?.availability).toBe("https://schema.org/SoldOut");
    expect(tanpa).not.toHaveProperty("offers");
    expect(biji).not.toHaveProperty("offers");
    expect(mahal.offers?.price).toBe(12500);
  });

  it("tanpa kelompok berisi: null", () => {
    expect(menuNode({ groups: [], title: "Menu", locale: "en" })).toBeNull();
    expect(menuNode({ groups: [groups[1]], title: "Menu", locale: "en" })).toBeNull();
  });
});

describe("productNodes (K12)", () => {
  it("hari ini: semua tanpa harga, tidak ada simpul", () => {
    const list = Array.from({ length: 6 }, (_, i) => product({ slug: `p-${i}` }));
    expect(productNodes({ catalog: list, origin: ORIGIN, locale: "id" })).toEqual([]);
  });

  it("harga 0 atau negatif tidak pernah menjadi Product", () => {
    const list = [product({ basePrice: 0 }), product({ basePrice: -5 })];
    expect(productNodes({ catalog: list, origin: ORIGIN, locale: "id" })).toEqual([]);
  });

  it("berharga: Product dengan offers, url jangkar, image hanya https", () => {
    const [a, b, c] = productNodes({
      catalog: [
        product({ slug: "a", title: "A", basePrice: 50000, image: "https://cdn.x/a.jpg" }),
        product({ slug: "b", title: "B", basePrice: 30000, image: "/uploads/b.jpg", isSoldOut: true }),
        product({ slug: "c", title: "C" }),
      ],
      origin: ORIGIN,
      locale: "en",
    });
    expect(c).toBeUndefined();
    expect(a).toEqual({
      "@type": "Product",
      name: "A",
      url: `${ORIGIN}/en/products#a`,
      image: "https://cdn.x/a.jpg",
      brand: { "@id": `${ORIGIN}/#organization` },
      offers: {
        "@type": "Offer",
        price: 50000,
        priceCurrency: "IDR",
        availability: "https://schema.org/InStock",
        url: `${ORIGIN}/en/products#a`,
      },
    });
    expect(b).not.toHaveProperty("image");
    expect(b.offers.availability).toBe("https://schema.org/SoldOut");
  });
});

describe("faqNode (K13)", () => {
  it("nol pasangan: null", () => {
    expect(faqNode([])).toBeNull();
  });
  it("Question dengan acceptedAnswer", () => {
    const items: FaqItem[] = [{ id: "beans", q: "Apa?", a: "Ini." }];
    expect(faqNode(items)).toEqual({
      "@type": "FAQPage",
      mainEntity: [
        { "@type": "Question", name: "Apa?", acceptedAnswer: { "@type": "Answer", text: "Ini." } },
      ],
    });
  });
});

describe("graph", () => {
  it("membuang null dan undefined; konteks schema.org", () => {
    const g = graph({ "@type": "A" }, null, undefined, { "@type": "B" });
    expect(g["@context"]).toBe("https://schema.org");
    expect(g["@graph"]).toEqual([{ "@type": "A" }, { "@type": "B" }]);
  });
  it("kosong dapat dikenali", () => {
    expect(graph(null, undefined)["@graph"]).toHaveLength(0);
  });
  it("hasil dapat di-JSON-kan", () => {
    const g = graph(websiteNode({ settings, origin: ORIGIN, locale: "id" }));
    expect(JSON.parse(JSON.stringify(g))["@graph"]).toHaveLength(1);
  });
});
