// SPDX-License-Identifier: MIT
/**
 * Tangkapan dan ukuran halaman Menu (F-03 dan F-04, T10): halaman penuh di 360, 768, 1440 untuk kedua
 * tab dalam bahasa Indonesia dan tab Outlet bahasa Inggris, set gerak dikurangi (360 dan 1440), lalu
 * ukuran: gulir samping, target sentuh di bawah 44 px, harga yang terdorong keluar barisnya, dan galat
 * konsol. Diadaptasi dari capture-produk.mjs. Keluaran ke .screenshots/f03/<nama>-<lebar>[-rm].png dan
 * ringkasan JSON di stdout.
 *
 * Butuh server di --base (dev 3300). Dari akar proyek:
 *     node tools/web/capture-menu.mjs [--base http://localhost:3300] [--suffix r1]
 */
import { mkdirSync } from "node:fs";
import { join, resolve } from "node:path";

import { chromium } from "playwright";

const arg = (name, fallback) => (process.argv.includes(name) ? process.argv[process.argv.indexOf(name) + 1] : fallback);
const base = arg("--base", "http://localhost:3300");
const suffix = arg("--suffix", "r1");
const out = join(resolve("."), ".screenshots", "f03");
mkdirSync(out, { recursive: true });

const PAGES = { outlet: "/id/menu", keliling: "/id/menu/keliling", "en-outlet": "/en/menu" };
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
      if (reduced && (locale === "en-outlet" || width === 768)) continue;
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
        // Harga harus tetap di dalam barisnya: nama panjang membungkus, harga tidak terdorong keluar.
        const pushed = [...document.querySelectorAll(".mn-row")]
          .filter((row) => {
            const dd = row.querySelector("dd")?.getBoundingClientRect();
            const r = row.getBoundingClientRect();
            return dd && (dd.right > r.right + 1 || dd.left < r.left);
          })
          .map((row) => row.querySelector("dt")?.textContent.trim());
        return {
          scrollWidth: document.documentElement.scrollWidth,
          pushed,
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

await browser.close();
console.log(JSON.stringify(report, null, 1));
