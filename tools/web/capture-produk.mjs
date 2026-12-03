// SPDX-License-Identifier: MIT
/**
 * Tangkapan dan ukuran halaman Produk (F-02, T11): halaman penuh di 360, 768, 1440 untuk /id/produk dan
 * /en/products, set gerak dikurangi (360 dan 1440), lalu ukuran: gulir samping, target sentuh di bawah
 * 44 px, pendaratan tautan langsung #robusta-gold-series-250gr terhadap header, dan galat konsol.
 * Keluaran ke .screenshots/f02/<locale>-<lebar>[-rm].png dan ringkasan JSON di stdout.
 *
 * Butuh server di --base (dev 3300). Dari akar proyek:
 *     node tools/web/capture-produk.mjs [--base http://localhost:3300] [--suffix r1]
 */
import { mkdirSync } from "node:fs";
import { join, resolve } from "node:path";

import { chromium } from "playwright";

const arg = (name, fallback) => (process.argv.includes(name) ? process.argv[process.argv.indexOf(name) + 1] : fallback);
const base = arg("--base", "http://localhost:3300");
const suffix = arg("--suffix", "r1");
const out = join(resolve("."), ".screenshots", "f02");
mkdirSync(out, { recursive: true });

const PAGES = { id: "/id/produk", en: "/en/products" };
const SIZES = [
  [360, 780],
  [768, 1024],
  [1440, 900],
];

/** Gulir sampai bawah supaya reveal setiap seksi terpicu, lalu kembali ke atas. */
async function scrollThrough(page) {
  // Tunggu HomeReveal terpasang (hidrasi); kalau tidak, seksi yang tergulir lewat sebelum observer ada tetap tersembunyi.
  await page.waitForFunction(() => document.documentElement.dataset.reveal === "on", null, { timeout: 15000 });
  await page.evaluate(async () => {
    for (let y = 0; y < document.documentElement.scrollHeight; y += 300) {
      window.scrollTo(0, y);
      await new Promise((r) => setTimeout(r, 60));
    }
    window.scrollTo(0, 0);
  });
  await page.waitForTimeout(1200);
}

const browser = await chromium.launch();
const report = [];

for (const reduced of [false, true]) {
  for (const [locale, path] of Object.entries(PAGES)) {
    for (const [width, height] of SIZES) {
      if (reduced && (locale === "en" || width === 768)) continue;
      const context = await browser.newContext({
        viewport: { width, height },
        reducedMotion: reduced ? "reduce" : "no-preference",
      });
      const page = await context.newPage();
      const errors = [];
      page.on("console", (m) => m.type() === "error" && errors.push(m.text()));
      page.on("pageerror", (e) => errors.push(String(e)));
      await page.goto(base + path, { waitUntil: "load" });
      await page.waitForTimeout(800);
      if (!reduced) await scrollThrough(page);

      const metrics = await page.evaluate(() => {
        const small = [...document.querySelectorAll("main a, main button")]
          .map((el) => ({ el, r: el.getBoundingClientRect() }))
          .filter(({ r }) => r.width > 0 && r.height < 44)
          .map(({ el, r }) => `${el.textContent.trim().slice(0, 30)} (${Math.round(r.height)})`);
        return {
          scrollWidth: document.documentElement.scrollWidth,
          h1: document.querySelectorAll("h1").length,
          small,
        };
      });
      const name = `${locale}-${width}${reduced ? "-rm" : ""}-${suffix}.png`;
      await page.screenshot({ path: join(out, name), fullPage: true });
      report.push({ name, width, ...metrics, errors });
      await context.close();
    }
  }
}

// Tautan langsung: produk itu harus mendarat di bawah header, tidak tertutup.
for (const [width, height] of [[360, 780], [1440, 900]]) {
  const context = await browser.newContext({ viewport: { width, height } });
  const page = await context.newPage();
  await page.goto(`${base}/id/produk#robusta-gold-series-250gr`, { waitUntil: "load" });
  await page.waitForTimeout(1500);
  const landing = await page.evaluate(() => {
    const target = document.getElementById("robusta-gold-series-250gr")?.getBoundingClientRect();
    const header = document.querySelector(".aa-header")?.getBoundingClientRect();
    return { targetTop: Math.round(target?.top ?? -1), headerBottom: Math.round(header?.bottom ?? -1) };
  });
  await page.screenshot({ path: join(out, `anchor-${width}-${suffix}.png`) });
  report.push({ name: `anchor-${width}`, ...landing });
  await context.close();
}

await browser.close();
console.log(JSON.stringify(report, null, 1));
