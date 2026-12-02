// SPDX-License-Identifier: MIT
/**
 * LCP dan CLS profil V17 (docs/features/01-beranda.md): jaringan 1,6 Mbps turun, 750 kbps naik, RTT 150 ms,
 * CPU 4x, cache kosong, build produksi lokal. Tiga kali per lebar, median dilaporkan, plus elemen LCP.
 *
 * Butuh `next start` (bukan dev). Dari akar proyek:
 *     node tools/web/measure-lcp.mjs [--base http://localhost:3200] [--path /id] [--widths 360,1440] [--runs 3] [--reduce]
 */
import { chromium } from "playwright";

const arg = (name, fallback) => (process.argv.includes(name) ? process.argv[process.argv.indexOf(name) + 1] : fallback);
const base = arg("--base", "http://localhost:3200");
const path = arg("--path", "/id");
const widths = arg("--widths", "360,1440").split(",").map(Number);
const runs = Number(arg("--runs", "3"));
const reduce = process.argv.includes("--reduce");

const browser = await chromium.launch();
const results = [];
for (const w of widths) {
  const h = w <= 400 ? 780 : 900;
  const samples = [];
  for (let i = 0; i < runs; i++) {
    const ctx = await browser.newContext({
      viewport: { width: w, height: h },
      deviceScaleFactor: w <= 400 ? 3 : 1,
      isMobile: w <= 400,
      hasTouch: w <= 400,
      reducedMotion: reduce ? "reduce" : "no-preference",
    });
    const page = await ctx.newPage();
    const cdp = await ctx.newCDPSession(page);
    await cdp.send("Network.enable");
    await cdp.send("Network.setCacheDisabled", { cacheDisabled: true });
    await cdp.send("Network.emulateNetworkConditions", {
      offline: false,
      latency: 150,
      downloadThroughput: (1.6 * 1024 * 1024) / 8,
      uploadThroughput: (750 * 1024) / 8,
    });
    await cdp.send("Emulation.setCPUThrottlingRate", { rate: 4 });
    await page.addInitScript(() => {
      window.__lcp = { t: 0, el: "" };
      window.__cls = 0;
      new PerformanceObserver((list) => {
        for (const e of list.getEntries()) {
          window.__lcp = { t: e.startTime, el: e.element ? `${e.element.tagName.toLowerCase()}.${[...e.element.classList].join(".")}` : e.url };
        }
      }).observe({ type: "largest-contentful-paint", buffered: true });
      new PerformanceObserver((list) => {
        for (const e of list.getEntries()) if (!e.hadRecentInput) window.__cls += e.value;
      }).observe({ type: "layout-shift", buffered: true });
    });
    await page.goto(base + path, { waitUntil: "load", timeout: 120000 });
    await page.waitForTimeout(4000);
    samples.push(await page.evaluate(() => ({ lcp: Math.round(window.__lcp.t), el: window.__lcp.el, cls: Number(window.__cls.toFixed(4)) })));
    await ctx.close();
  }
  samples.sort((a, b) => a.lcp - b.lcp);
  results.push({ width: w, median: samples[Math.floor(samples.length / 2)], samples });
}
await browser.close();
console.log(JSON.stringify({ path, reduce, results }, null, 2));
