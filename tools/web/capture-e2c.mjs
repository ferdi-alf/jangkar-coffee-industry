// SPDX-License-Identifier: MIT
/**
 * Tangkapan per seksi beranda untuk gate visual E2c (tahap 4): seksi industry, menu, dan products, /id dan
 * /en, di 360, 390, 1024, 1440, 1920, ke .screenshots/e2c/<seksi>-<locale>-<sufiks>-<lebar>.png. Juga:
 * set gerak dikurangi (sufiks + "rm", /id 360 dan 1440), bukti mesin 2.5D (pointer kiri atas dan kanan
 * bawah di 1440; dua bingkai ponsel 390 berjarak 3 s), urutan masuk kartu asal di 1440 (8 bingkai tiap
 * 200 ms), galat konsol, gulir samping, dan chunk three pada gerak dikurangi.
 *
 * Butuh server di --base (dev 3300). Dari akar proyek:
 *     node tools/web/capture-e2c.mjs [--base http://localhost:3300] [--suffix s4]
 */
import { mkdirSync, writeFileSync } from "node:fs";
import { join, resolve } from "node:path";

import { chromium } from "playwright";

const arg = (name, fallback) => (process.argv.includes(name) ? process.argv[process.argv.indexOf(name) + 1] : fallback);
const base = arg("--base", "http://localhost:3300");
const suffix = arg("--suffix", "s4");
const out = join(resolve("."), ".screenshots", "e2c");
mkdirSync(out, { recursive: true });

const SECTIONS = {
  industry: "section[aria-labelledby='home-industry-h']",
  menu: "section[aria-labelledby='home-menu-h']",
  products: "#produk",
};
const ALL_WIDTHS = [
  [360, 780],
  [390, 844],
  [1024, 768],
  [1440, 900],
  [1920, 1080],
];
// --widths 360,1440 --locales id --stills: putaran cepat saat merancang (hanya langkah 1).
const pickW = arg("--widths", "");
const WIDTHS = pickW ? ALL_WIDTHS.filter(([w]) => pickW.split(",").includes(String(w))) : ALL_WIDTHS;
const LOCALES = arg("--locales", "id,en").split(",");
const stillsOnly = process.argv.includes("--stills");
// --enter: hanya urutan masuk kartu asal (langkah 4).
const enterOnly = process.argv.includes("--enter");
const report = { errors: [], hscroll: [], three: null, machine: {}, notes: [] };

async function settleSection(page, sel) {
  // Gulir menembus seksi supaya setiap [data-enter] di dalamnya mendapat data-shown, lalu kembali ke atasnya.
  await page.evaluate(async (s) => {
    const el = document.querySelector(s);
    if (!el) return;
    const top = el.getBoundingClientRect().top + window.scrollY;
    const h = el.offsetHeight;
    for (let y = top - 200; y <= top + h; y += Math.max(200, window.innerHeight / 2)) {
      window.scrollTo(0, y);
      await new Promise((r) => setTimeout(r, 120));
    }
    window.scrollTo(0, Math.max(0, top - 40));
  }, sel);
  await page.waitForTimeout(2200);
}

async function newPage(browser, w, h, opts = {}) {
  const ctx = await browser.newContext({
    viewport: { width: w, height: h },
    deviceScaleFactor: w <= 390 ? 2 : 1,
    isMobile: w <= 390,
    hasTouch: w <= 390,
    reducedMotion: opts.reduce ? "reduce" : "no-preference",
  });
  const page = await ctx.newPage();
  page.on("pageerror", (e) => report.errors.push(`${w} ${opts.tag ?? ""} pageerror ${e.message}`));
  page.on("console", (m) => {
    if (m.type() === "error") report.errors.push(`${w} ${opts.tag ?? ""} console ${m.text().slice(0, 200)}`);
  });
  return { ctx, page };
}

const browser = await chromium.launch();

// 1. Tangkapan diam per seksi.
for (const locale of enterOnly ? [] : LOCALES) {
  for (const [w, h] of WIDTHS) {
    const { ctx, page } = await newPage(browser, w, h, { tag: locale });
    await page.goto(`${base}/${locale}`, { waitUntil: "load" });
    for (const [name, sel] of Object.entries(SECTIONS)) {
      await settleSection(page, sel);
      await page.locator(sel).screenshot({ path: join(out, `${name}-${locale}-${suffix}-${w}.png`) });
    }
    const hs = await page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth);
    if (hs > 0) report.hscroll.push(`${locale} ${w}: ${hs}px`);
    await ctx.close();
  }
}

if (stillsOnly) {
  await browser.close();
  console.log(JSON.stringify(report, null, 2));
  process.exit(0);
}

// 2. Gerak dikurangi: tangkapan dan skrip yang diminta (three tidak boleh ada).
if (!enterOnly) {
  const scripts = new Set();
  for (const [w, h] of [ALL_WIDTHS[0], ALL_WIDTHS[3]]) {
    const { ctx, page } = await newPage(browser, w, h, { reduce: true, tag: "rm" });
    page.on("request", (r) => r.resourceType() === "script" && scripts.add(r.url()));
    await page.goto(`${base}/id`, { waitUntil: "load" });
    for (const [name, sel] of Object.entries(SECTIONS)) {
      await settleSection(page, sel);
      await page.locator(sel).screenshot({ path: join(out, `${name}-id-${suffix}rm-${w}.png`) });
    }
    report.machine[`rm-${w}`] = await page.evaluate(() => ({
      canvas: document.querySelectorAll(".aa-hub-machine canvas").length,
      mode: document.querySelector(".aa-hub-machine")?.getAttribute("data-mode"),
    }));
    await ctx.close();
  }
  let withThree = 0;
  for (const url of scripts) {
    const body = await fetch(url).then((r) => r.text()).catch(() => "");
    if (body.includes("WebGLRenderer")) withThree += 1;
  }
  report.three = { scripts: scripts.size, withWebGLRenderer: withThree };
}

// 3. Bukti mesin 2.5D: pointer desktop, ayunan ponsel.
if (!enterOnly) {
  const { ctx, page } = await newPage(browser, 1440, 900, { tag: "mouse" });
  await page.goto(`${base}/id`, { waitUntil: "load" });
  const sel = SECTIONS.industry;
  await settleSection(page, sel);
  await page.waitForSelector(".aa-hub-machine[data-ready='true']", { timeout: 15000 });
  const box = await page.locator(sel).boundingBox();
  const machine = page.locator(".aa-hub-machine");
  await page.mouse.move(box.x + 20, Math.max(5, box.y + 20));
  await page.waitForTimeout(2500);
  report.machine.topLeft = await page.evaluate(() => window.__hubMachine);
  await machine.screenshot({ path: join(out, `machine-${suffix}-1440-kiri-atas.png`) });
  await page.mouse.move(box.x + box.width - 20, Math.min(895, box.y + box.height - 20));
  await page.waitForTimeout(2500);
  report.machine.bottomRight = await page.evaluate(() => window.__hubMachine);
  await machine.screenshot({ path: join(out, `machine-${suffix}-1440-kanan-bawah.png`) });
  await ctx.close();
}
if (!enterOnly) {
  const { ctx, page } = await newPage(browser, 390, 844, { tag: "sway" });
  await page.goto(`${base}/id`, { waitUntil: "load" });
  await settleSection(page, SECTIONS.industry);
  await page.locator(".aa-hub-machine").scrollIntoViewIfNeeded();
  await page.waitForSelector(".aa-hub-machine[data-ready='true']", { timeout: 15000 });
  await page.locator(".aa-hub-machine").screenshot({ path: join(out, `machine-${suffix}-390-a.png`) });
  const a = await page.evaluate(() => window.__hubMachine);
  await page.waitForTimeout(3000);
  await page.locator(".aa-hub-machine").screenshot({ path: join(out, `machine-${suffix}-390-b.png`) });
  const b = await page.evaluate(() => window.__hubMachine);
  report.machine.sway = { a, b };
  await ctx.close();
}

// 4. Urutan masuk kartu asal di 1440: delapan bingkai tiap 200 ms sejak kartu terlihat.
{
  const { ctx, page } = await newPage(browser, 1440, 900, { tag: "enter" });
  await page.goto(`${base}/id`, { waitUntil: "load" });
  const card = page.locator(".aa-origin-card");
  await page.waitForTimeout(1500);
  await page.evaluate(() => {
    const el = document.querySelector(".aa-origin-card");
    window.scrollTo(0, el.getBoundingClientRect().top + window.scrollY - 160);
  });
  // Tangkapan halaman berpotongan (lebih cepat dari tangkapan elemen), satu tiap 200 ms sejak gulir.
  const bb = await card.boundingBox();
  const clip = { x: bb.x - 12, y: bb.y - 32, width: bb.width + 24, height: bb.height + 56 };
  const t0 = Date.now();
  for (let i = 0; i < 8; i++) {
    const wait = t0 + i * 200 - Date.now();
    if (wait > 0) await page.waitForTimeout(wait);
    await page.screenshot({ path: join(out, `origin-enter-${suffix}-1440-${i}.png`), clip, animations: "allow" });
  }
  await ctx.close();
}

await browser.close();
if (!enterOnly) writeFileSync(join(out, `report-${suffix}.json`), JSON.stringify(report, null, 2));
console.log(JSON.stringify(report, null, 2));
