// SPDX-License-Identifier: MIT
/**
 * Pemeriksaan, tangkapan, dan still panggung best seller (docs/design/panggung-best-seller.md §7, §8).
 * Dari akar proyek, dengan build produksi di 3301:
 *
 *     node tools/web/capture-best.mjs [--base http://localhost:3301] [--shots] [--gif]
 *     node tools/web/capture-best.mjs --stills     # still-M.webp dan still-M-ponsel.webp dari kanvas
 *
 * Memeriksa: tiga minuman (KB1), transisi 900 ms dari data-phase (KB3), kanvas tidak dibuat sebelum seksi
 * mendekat dan tanpa aset panggung di mode statis dan gerak dikurangi (KB5, KB6), jeda menghentikan rAF
 * (KB5), usap di 390 (KB8), waktu bingkai di CPU 4x (KB5), tanpa gulir samping di 360 (KB8).
 */
import { execFileSync } from "node:child_process";
import { mkdirSync, rmSync, writeFileSync } from "node:fs";

import { chromium } from "playwright";

const args = process.argv.slice(2);
const base = args.includes("--base") ? args[args.indexOf("--base") + 1] : "http://localhost:3301";
const shots = args.includes("--shots");
const gif = args.includes("--gif");
const stills = args.includes("--stills");
const results = [];
const check = (id, ok, detail = "") => results.push({ id, ok, detail });
const OUT = ".screenshots/best";
const ASSETS = ["kopi-susu", "gold-latte", "matcha"];
mkdirSync(OUT, { recursive: true });

const browser = await chromium.launch({ args: ["--use-angle=default", "--ignore-gpu-blocklist"] });

/** Penghitung rAF dipasang sebelum skrip halaman. */
const RAF_COUNTER = () => {
  window.__rafCalls = 0;
  const raf = window.requestAnimationFrame.bind(window);
  window.requestAnimationFrame = (cb) => {
    window.__rafCalls++;
    return raf(cb);
  };
};

async function open(path, opts = {}) {
  const { reduced, ...ctx } = opts;
  const context = await browser.newContext({ viewport: { width: 1440, height: 900 }, reducedMotion: reduced ? "reduce" : "no-preference", ...ctx });
  await context.addInitScript(RAF_COUNTER);
  const page = await context.newPage();
  const requests = [];
  page.on("request", (r) => requests.push(r.url()));
  await page.goto(base + path, { waitUntil: "load" });
  return { context, page, requests };
}

const stageAssets = (reqs) => reqs.filter((u) => /\/menu\/best\/.*-(depth|1200|2000)\.webp|\/menu\/best\/es\.webp|best\.json/.test(u));

async function toStage(page) {
  await page.locator(".bs-stage").scrollIntoViewIfNeeded();
  await page.waitForFunction(() => document.querySelector(".bs-stage")?.getAttribute("data-ready") === "true", null, { timeout: 15000 });
  await page.waitForTimeout(400);
}

if (stills) {
  for (const [suffix, viewport, dpr] of [["", { width: 1440, height: 900 }, 2], ["-ponsel", { width: 390, height: 844 }, 2.5]]) {
    const { context, page } = await open("/id/menu?still=1", { viewport, deviceScaleFactor: dpr });
    await toStage(page);
    for (let i = 0; i < ASSETS.length; i++) {
      if (i > 0) {
        await page.locator(".bs-thumb").nth(i).click();
        await page.waitForFunction((n) => document.querySelector(".bs-host")?.dataset.drink === String(n) && document.querySelector(".bs-host")?.dataset.phase === "idle", i);
        await page.waitForTimeout(300);
      }
      const data = await page.evaluate(() => document.querySelector(".bs-canvas").toDataURL("image/png"));
      const png = `${OUT}/still-${ASSETS[i]}${suffix}.png`;
      writeFileSync(png, Buffer.from(data.split(",")[1], "base64"));
      const webp = `apps/web/public/menu/best/still-${ASSETS[i]}${suffix}.webp`;
      execFileSync("python", ["-c", `from PIL import Image; im=Image.open(r"${png}"); im.save(r"${webp}","WEBP",quality=88,method=6,alpha_quality=90); print(r"${webp}", im.size)${suffix ? "" : `; h=im.resize((im.width//2, im.height//2), Image.LANCZOS); h.save(r"${webp.replace(".webp", "-1x.webp")}","WEBP",quality=88,method=6,alpha_quality=90)`}`], { stdio: "inherit" });
    }
    await context.close();
  }
  await browser.close();
  process.exit(0);
}

/* KB1 dan kanvas malas. */
{
  const { context, page, requests } = await open("/id/menu");
  const names = await page.locator(".bs-thumb").evaluateAll((els) => els.map((e) => e.getAttribute("aria-label")));
  check("KB1 tiga minuman", names.length === 3, names.join(", "));
  const early = await page.locator(".bs-canvas").count();
  check("KB5 kanvas belum dibuat sebelum seksi mendekat", early === 0 && stageAssets(requests).length === 0, `kanvas ${early}, aset ${stageAssets(requests).length}`);
  await toStage(page);
  check("KB5 kanvas dibuat saat mendekat", (await page.locator(".bs-canvas").count()) === 1);

  /* KB3: transisi 900 ms dari data-phase. */
  const t = await page.evaluate(async () => {
    const host = document.querySelector(".bs-host");
    const marks = {};
    const t0 = performance.now();
    const mo = new MutationObserver(() => (marks[host.dataset.phase] ??= performance.now() - t0));
    mo.observe(host, { attributes: true, attributeFilter: ["data-phase"] });
    document.querySelectorAll(".bs-arrow")[1].click();
    await new Promise((r) => setTimeout(r, 1600));
    mo.disconnect();
    return marks;
  });
  const dur = (t.idle ?? 0) - (t.out ?? 0);
  check("KB3 transisi sekitar 900 ms", Math.abs(dur - 900) < 80 && t.in - t.out > 380 && t.in - t.out < 520, `out ${Math.round(t.out)}, in ${Math.round(t.in)}, idle ${Math.round(t.idle)} ms`);
  const name = await page.locator(".bs-name:not([data-out])").innerText();
  check("KB1 nama ikut berganti", /Gold Latte/.test(name), name);

  /* KB5: waktu bingkai di CPU 4x. */
  const cdp = await context.newCDPSession(page);
  await cdp.send("Emulation.setCPUThrottlingRate", { rate: 4 });
  await page.mouse.move(900, 400);
  const ft = await page.evaluate(async () => {
    const d = [];
    let last = performance.now();
    await new Promise((res) => {
      const step = (now) => {
        d.push(now - last);
        last = now;
        if (d.length < 180) requestAnimationFrame(step);
        else res();
      };
      requestAnimationFrame(step);
    });
    d.shift();
    return { avg: d.reduce((a, b) => a + b, 0) / d.length, p95: [...d].sort((a, b) => a - b)[Math.floor(d.length * 0.95)], tier: document.querySelector(".bs-host").dataset.tier ?? "0" };
  });
  check("KB5 waktu bingkai CPU 4x", ft.avg <= 17.5, `rata-rata ${ft.avg.toFixed(1)} ms, p95 ${ft.p95.toFixed(1)} ms, tier ${ft.tier}`);
  await cdp.send("Emulation.setCPUThrottlingRate", { rate: 1 });

  /* KB5: jeda menghentikan rAF. */
  /* Kamera mengikuti pointer (interaksi, bukan idle loop) dan butuh sekitar 2,5 s untuk menetap. */
  await page.locator(".bs-arrow").nth(2).click();
  await page.waitForTimeout(3500);
  const before = await page.evaluate(() => window.__rafCalls);
  await page.waitForTimeout(1000);
  const after = await page.evaluate(() => window.__rafCalls);
  check("KB5 jeda menghentikan rAF", after - before <= 2, `${after - before} rAF dalam 1 s sesudah jeda`);
  await page.locator(".bs-arrow").nth(2).click();

  if (shots) {
    for (let i = 0; i < 3; i++) {
      await page.locator(".bs-thumb").nth(i).click();
      await page.waitForTimeout(1300);
      await page.locator(".bs").screenshot({ path: `${OUT}/1440-${ASSETS[i]}.png` });
    }
  }
  if (gif) {
    rmSync(`${OUT}/gif`, { recursive: true, force: true });
    mkdirSync(`${OUT}/gif`, { recursive: true });
    await page.locator(".bs-thumb").nth(0).click();
    await page.waitForTimeout(1300);
    const box = await page.locator(".bs-stage").boundingBox();
    const clip = { x: box.x, y: Math.max(0, box.y), width: box.width - 2, height: Math.min(box.height, 900) };
    let n = 0;
    for (let k = 0; k < 6; k++) await page.screenshot({ path: `${OUT}/gif/f${String(n++).padStart(3, "0")}.png`, clip });
    await page.locator(".bs-arrow").nth(1).evaluate((b) => b.click());
    const t0 = Date.now();
    while (Date.now() - t0 < 1500) await page.screenshot({ path: `${OUT}/gif/f${String(n++).padStart(3, "0")}.png`, clip });
    execFileSync("ffmpeg", ["-y", "-loglevel", "error", "-framerate", "12", "-i", `${OUT}/gif/f%03d.png`, "-vf", "scale=720:-1:flags=lanczos,split[a][b];[a]palettegen[p];[b][p]paletteuse", `${OUT}/transisi.gif`]);
    check("GIF transisi", true, `${OUT}/transisi.gif, ${n} bingkai`);
  }
  await context.close();
}

/* KB6: mode statis dan gerak dikurangi: tanpa kanvas dan tanpa aset panggung, still berganti. */
for (const [label, path, reduced] of [["?static=1", "/id/menu?static=1", false], ["gerak dikurangi", "/id/menu/keliling", true]]) {
  const { context, page, requests } = await open(path, { reduced });
  await page.locator(".bs-stage").scrollIntoViewIfNeeded();
  await page.waitForTimeout(1500);
  await page.locator(".bs-arrow").nth(1).click();
  await page.waitForTimeout(500);
  const on = await page.locator('.bs-still[data-on="true"] img').getAttribute("src");
  const pause = await page.locator(".bs-arrow").count();
  check(`KB6 ${label}: tanpa kanvas dan aset panggung`, (await page.locator(".bs-canvas").count()) === 0 && stageAssets(requests).length === 0, `aset ${stageAssets(requests).length}`);
  check(`KB6 ${label}: still berganti, tanpa tombol jeda`, /gold-latte/.test(on ?? "") && pause === 2, `${on}, tombol ${pause}`);
  await context.close();
}

/* KB8: 390 usap dan 360 tanpa gulir samping. */
{
  const { context, page } = await open("/id/menu", { viewport: { width: 390, height: 844 }, hasTouch: true, isMobile: true, deviceScaleFactor: 2 });
  await toStage(page);
  await page.evaluate(() => {
    const el = document.querySelector(".bs-stage");
    const r = el.getBoundingClientRect();
    const y = r.top + r.height / 2;
    const ev = (type, x) => el.dispatchEvent(new PointerEvent(type, { pointerType: "touch", clientX: x, clientY: y, bubbles: true, isPrimary: true }));
    ev("pointerdown", 300);
    ev("pointerup", 200);
  });
  await page.waitForTimeout(1300);
  const name = await page.locator(".bs-name:not([data-out])").innerText();
  check("KB8 usap kiri di 390 = berikutnya", /Gold Latte/.test(name), name);
  const targets = await page.locator(".bs-thumb, .bs-arrow").evaluateAll((els) => els.map((e) => Math.min(e.getBoundingClientRect().width, e.getBoundingClientRect().height)));
  check("KB8 target sentuh 44 px", Math.min(...targets) >= 44, targets.join(", "));
  if (shots) {
    for (let i = 0; i < 3; i++) {
      await page.locator(".bs-thumb").nth(i).click();
      await page.waitForTimeout(1300);
      await page.locator(".bs").screenshot({ path: `${OUT}/390-${ASSETS[i]}.png` });
    }
  }
  await context.close();
}
{
  const { context, page } = await open("/id/menu/keliling", { viewport: { width: 360, height: 740 } });
  await page.locator(".bs-stage").scrollIntoViewIfNeeded();
  await page.waitForTimeout(800);
  const sw = await page.evaluate(() => document.documentElement.scrollWidth);
  check("KB8 360 tanpa gulir samping", sw <= 360, `scrollWidth ${sw}`);
  await context.close();
}

await browser.close();
for (const r of results) console.log(`${r.ok ? "LOLOS" : "GAGAL"}  ${r.id}${r.detail ? `  (${r.detail})` : ""}`);
process.exit(results.every((r) => r.ok) ? 0 : 1);
