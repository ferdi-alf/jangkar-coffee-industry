#!/usr/bin/env node
/**
 * Pemeriksa kepala dokumen, data terstruktur, robots, peta situs, dan 404 situs publik (F-07, F-08, V2, V7, V8).
 *
 * Membaca HTML hasil render server lewat HTTP biasa, tanpa peramban: semua yang diperiksa di sini dirender
 * server, jadi tanpa JavaScript klien pun harus ada. Jalankan terhadap build produksi:
 *
 *   node tools/web/check-seo.mjs [--base http://localhost:3301] [--json]
 *
 * Keluar 1 bila ada satu butir gagal. Host kanonik dibaca dari `<link rel="canonical">` beranda id.
 */

const args = process.argv.slice(2);
const base = (args[args.indexOf("--base") + 1] && args.includes("--base") ? args[args.indexOf("--base") + 1] : "http://localhost:3301").replace(/\/+$/, "");
const asJson = args.includes("--json");

const ROUTES = {
  home: { id: "/id", en: "/en" },
  products: { id: "/id/produk", en: "/en/products" },
  menu: { id: "/id/menu", en: "/en/menu" },
  keliling: { id: "/id/menu/keliling", en: "/en/menu/keliling" },
  about: { id: "/id/tentang", en: "/en/about" },
  contact: { id: "/id/kontak", en: "/en/contact" },
};

/** Simpul halaman yang wajib ada selain Organization dan WebSite (K8 sampai K13, data hari ini). */
const PAGE_NODES = {
  home: ["CafeOrCoffeeShop"],
  products: ["BreadcrumbList"],
  menu: ["BreadcrumbList", "Menu"],
  keliling: ["BreadcrumbList", "Menu"],
  about: ["BreadcrumbList"],
  contact: ["BreadcrumbList", "CafeOrCoffeeShop", "FAQPage"],
};

const results = [];
function check(scope, name, ok, detail = "") {
  results.push({ scope, name, ok: Boolean(ok), detail });
}

async function get(path, redirect = "manual") {
  const res = await fetch(`${base}${path}`, { redirect });
  const text = res.status >= 300 && res.status < 400 ? "" : await res.text();
  return { status: res.status, location: res.headers.get("location"), text };
}

const decode = (s) =>
  s.replace(/&amp;/g, "&").replace(/&quot;/g, '"').replace(/&#x27;/g, "'").replace(/&lt;/g, "<").replace(/&gt;/g, ">");

function attr(tag, name) {
  const m = tag.match(new RegExp(`\\s${name}="([^"]*)"`, "i"));
  return m ? decode(m[1]) : null;
}

function head(html) {
  const h = (html.match(/<head>([\s\S]*?)<\/head>/) ?? [, ""])[1];
  const metas = [...h.matchAll(/<meta\s[^>]*>/g)].map((m) => m[0]);
  const links = [...h.matchAll(/<link\s[^>]*>/g)].map((m) => m[0]);
  const meta = (key) => metas.filter((t) => attr(t, "property") === key || attr(t, "name") === key).map((t) => attr(t, "content"));
  return {
    titles: [...h.matchAll(/<title>([\s\S]*?)<\/title>/g)].map((m) => decode(m[1])),
    meta,
    canonical: links.filter((t) => attr(t, "rel") === "canonical").map((t) => attr(t, "href")),
    alternates: Object.fromEntries(
      links.filter((t) => attr(t, "rel") === "alternate" && attr(t, "hrefLang")).map((t) => [attr(t, "hrefLang"), attr(t, "href")]),
    ),
  };
}

function graphs(html) {
  const out = [];
  for (const m of html.matchAll(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/g)) {
    try {
      out.push({ ok: true, value: JSON.parse(m[1]), raw: m[1] });
    } catch (error) {
      out.push({ ok: false, error: String(error), raw: m[1] });
    }
  }
  return out;
}

function langSwitchHrefs(html) {
  const m = html.match(/data-check="lang-switch"[\s\S]*?<\/div>/);
  if (!m) return null;
  return [...m[0].matchAll(/<a\s[^>]*>/g)].map((t) => ({ href: attr(t[0], "href"), lang: attr(t[0], "hrefLang") }));
}

const home = head((await get("/id")).text);
const origin = (home.canonical[0] ?? "").replace(/\/id$/, "");
check("situs", "host kanonik mutlak dari beranda", /^https?:\/\/[^/]+$/.test(origin), origin);

for (const [page, paths] of Object.entries(ROUTES)) {
  for (const locale of ["id", "en"]) {
    const path = paths[locale];
    const other = locale === "id" ? "en" : "id";
    const scope = path;
    const res = await get(path);
    check(scope, "status 200", res.status === 200, String(res.status));
    const html = res.text;
    const h = head(html);

    check(scope, "lang sesuai", new RegExp(`<html[^>]*\\slang="${locale}"`).test(html));
    check(scope, "satu <title> tidak kosong", h.titles.length === 1 && h.titles[0].trim() !== "", h.titles.join(" | "));
    const desc = h.meta("description");
    check(scope, "satu deskripsi", desc.length === 1 && desc[0].trim() !== "", desc[0]);
    check(scope, "kanonik ke dirinya", h.canonical.length === 1 && h.canonical[0] === `${origin}${path}`, h.canonical.join());
    check(
      scope,
      "hreflang id, en, x-default mutlak",
      h.alternates.id === `${origin}${paths.id}` && h.alternates.en === `${origin}${paths.en}` && h.alternates["x-default"] === `${origin}${paths.id}`,
      JSON.stringify(h.alternates),
    );

    const ogTitle = h.meta("og:title")[0];
    const twTitle = h.meta("twitter:title")[0];
    const title = h.titles[0];
    const shareTitleOk = page === "home" ? Boolean(ogTitle) : ogTitle === title;
    check(scope, "og:title milik halaman", shareTitleOk && twTitle === ogTitle, `${ogTitle} / ${twTitle}`);
    check(scope, "og dan twitter deskripsi sama", h.meta("og:description")[0] && h.meta("og:description")[0] === h.meta("twitter:description")[0]);
    if (page !== "home") check(scope, "deskripsi og = deskripsi halaman", h.meta("og:description")[0] === desc[0]);
    check(scope, "og:site_name", h.meta("og:site_name")[0] === "Jangkar Coffee Industry", h.meta("og:site_name")[0]);
    check(
      scope,
      "og:locale dan pasangannya",
      h.meta("og:locale")[0] === (locale === "id" ? "id_ID" : "en_US") && h.meta("og:locale:alternate")[0] === (locale === "id" ? "en_US" : "id_ID"),
    );
    const ogImage = h.meta("og:image")[0] ?? "";
    check(scope, "og:image mutlak", /^https?:\/\//.test(ogImage), ogImage);
    check(scope, "twitter:image", h.meta("twitter:image")[0] === ogImage);
    check(scope, "tanpa noindex (robots_index menyala)", !h.meta("robots").some((c) => /noindex/.test(c ?? "")), h.meta("robots").join());

    // Data terstruktur
    const gs = graphs(html);
    check(scope, "JSON-LD valid", gs.length > 0 && gs.every((g) => g.ok), gs.filter((g) => !g.ok).map((g) => g.error).join());
    check(scope, "tanpa < mentah di JSON-LD", gs.every((g) => !g.raw.includes("<")));
    const nodes = gs.filter((g) => g.ok).flatMap((g) => g.value["@graph"] ?? []);
    const types = nodes.map((n) => n["@type"]);
    check(scope, "Organization dan WebSite", types.includes("Organization") && types.includes("WebSite"), types.join());
    for (const t of PAGE_NODES[page]) check(scope, `simpul ${t}`, types.includes(t), types.join());
    const org = nodes.find((n) => n["@type"] === "Organization");
    if (org) {
      check(scope, "Organization bernama resmi", org.name === "Jangkar Coffee Industry");
      check(scope, "sameAs hanya https", (org.sameAs ?? []).every((u) => u.startsWith("https://")), (org.sameAs ?? []).join());
      check(scope, "logo mutlak", /^https?:\/\//.test(org.logo ?? ""), org.logo);
    }
    const site = nodes.find((n) => n["@type"] === "WebSite");
    if (site) check(scope, "WebSite inLanguage", site.inLanguage === locale, site.inLanguage);
    const hq = nodes.find((n) => n["@type"] === "CafeOrCoffeeShop");
    if (hq) {
      check(scope, "HQ tanpa jam, rating, harga", !hq.openingHours && !hq.openingHoursSpecification && !hq.aggregateRating && !hq.priceRange);
      check(scope, "HQ hasMenu ke Menu bahasa ini", hq.hasMenu === `${origin}${ROUTES.menu[locale]}`, hq.hasMenu);
    }
    const crumb = nodes.find((n) => n["@type"] === "BreadcrumbList");
    if (crumb) {
      const last = crumb.itemListElement.at(-1);
      check(scope, "remah roti berakhir di halaman ini", last.item === `${origin}${path}`, last.item);
    }
    const menu = nodes.find((n) => n["@type"] === "Menu");
    if (menu) {
      const sections = menu.hasMenuSection ?? [];
      const items = sections.flatMap((s) => s.hasMenuItem ?? []);
      check(scope, "Menu bersection dan berharga", sections.length > 0 && items.some((i) => i.offers?.priceCurrency === "IDR"), `${sections.length} kelompok, ${items.length} item`);
      check(scope, "Roastery Corner tidak ikut", !sections.some((s) => /roastery/i.test(s.name)), sections.map((s) => s.name).join());
      check(scope, "tanpa harga 0", items.every((i) => !i.offers || i.offers.price > 0));
    }
    const products = nodes.filter((n) => n["@type"] === "Product");
    check(scope, "Product hanya yang berharga", products.every((p) => p.offers?.price > 0), `${products.length} Product`);
    const faq = nodes.find((n) => n["@type"] === "FAQPage");
    if (faq) {
      const visible = decode(html.replace(/<script[\s\S]*?<\/script>/g, ""));
      check(scope, "FAQ sama dengan teks yang tampil", faq.mainEntity.every((q) => visible.includes(q.name)), `${faq.mainEntity.length} tanya`);
    }

    // Pengalih bahasa (V2)
    const sw = langSwitchHrefs(html);
    check(scope, "pengalih bahasa ke pasangan", sw && sw.length === 1 && sw[0].href === paths[other] && sw[0].lang === other, JSON.stringify(sw));
  }
}

// Robots dan peta situs (V7, K6, K20)
const robots = await get("/robots.txt");
check("/robots.txt", "200", robots.status === 200);
check("/robots.txt", "menolak /api/ saja", /Disallow: \/api\//.test(robots.text) && !/Disallow: \/\s*$/m.test(robots.text));
check("/robots.txt", "menyebut peta situs", robots.text.includes(`Sitemap: ${origin}/sitemap.xml`));
const sitemap = await get("/sitemap.xml");
const locs = [...sitemap.text.matchAll(/<loc>([^<]+)<\/loc>/g)].map((m) => m[1]);
const expected = Object.values(ROUTES).flatMap((p) => [p.id, p.en]).map((p) => `${origin}${p}`);
check("/sitemap.xml", "12 URL halaman persis", locs.length === 12 && expected.every((u) => locs.includes(u)), `${locs.length} URL`);
check("/sitemap.xml", "pasangan xhtml:link", (sitemap.text.match(/hreflang="x-default"/g) ?? []).length === 12);
check("/sitemap.xml", "tanpa panel dan /arah", !/\/(arah|dashboard|login|menu-admin)/.test(sitemap.text.replace(/\/menu\/keliling|\/menu</g, "")));
check("/sitemap.xml", "tanpa lastmod", !/<lastmod>/.test(sitemap.text));

// Panel tetap noindex (K20)
const login = await get("/login");
check("/login", "noindex", head(login.text).meta("robots").some((c) => /noindex/.test(c ?? "")), head(login.text).meta("robots").join());

// 404 (V8, K16, K17)
const notFound = [
  ["/id/xyz", "id"],
  ["/en/xyz", "en"],
  ["/en/produk", "en"],
  ["/id/products", "id"],
  ["/id/tidak-ditemukan", "id"],
];
for (const [path, locale] of notFound) {
  const res = await get(path);
  const html = res.text;
  const h = head(html);
  check(path, "status 404", res.status === 404, String(res.status));
  check(path, "lang sesuai", new RegExp(`<html[^>]*\\slang="${locale}"`).test(html));
  check(path, "noindex", h.meta("robots").some((c) => /noindex/.test(c ?? "")), h.meta("robots").join());
  check(path, "header dan footer situs", /class="aa-header/.test(html) && /class="aa-footer/.test(html));
  const block = html.match(/data-page="not-found"[\s\S]*?<\/main>/);
  check(path, "satu h1 dan lima tautan", block && (block[0].match(/<h1/g) ?? []).length === 1 && (block[0].match(/<a\s/g) ?? []).length === 5);
  check(path, "tanpa kanonik", h.canonical.length === 0, h.canonical.join());
  const sw = langSwitchHrefs(html);
  const other = locale === "id" ? "en" : "id";
  check(path, "pengalih ke beranda bahasa lain", sw && sw.length === 1 && sw[0].href === `/${other}`, JSON.stringify(sw));
}
const bare = await get("/xyz");
check("/xyz", "307 ke /id/xyz", bare.status === 307 && (bare.location ?? "").endsWith("/id/xyz"), `${bare.status} ${bare.location}`);

// Negosiasi bahasa (K1, K2) lewat proxy
for (const [header, want] of [
  ["en-US,en;q=0.9", "/en"],
  ["en;q=0, id", "/id"],
  ["fr", "/id"],
]) {
  const res = await fetch(`${base}/`, { redirect: "manual", headers: { "accept-language": header } });
  check("/", `Accept-Language ${header}`, res.status === 307 && (res.headers.get("location") ?? "").endsWith(want), `${res.status} ${res.headers.get("location")}`);
}

const failed = results.filter((r) => !r.ok);
if (asJson) {
  console.log(JSON.stringify({ base, origin, total: results.length, failed }, null, 2));
} else {
  for (const r of failed) console.log(`GAGAL  ${r.scope}  ${r.name}${r.detail ? `  (${r.detail})` : ""}`);
  console.log(`\n${results.length - failed.length}/${results.length} lolos, ${failed.length} gagal (${base}, host ${origin})`);
}
process.exit(failed.length ? 1 : 0);
