// SPDX-License-Identifier: MIT
/**
 * Tangkapan dan ukuran halaman Tentang (F-05, T10), diadaptasi dari capture-menu.mjs.
 *
 * 1. Statis (gerak dikurangi): halaman penuh 360, 768, 1440 untuk /id/tentang dan 1440 untuk /en/about; gulir
 *    samping, target sentuh di bawah 44 px, jumlah h1, dan permintaan GLB atau three.js (harus nol, K6).
 * 2. Pemutar (gerak menyala) di 1440x900 dan 390x844: GLB tidak diminta saat muat (K2), diminta saat seksi
 *    mendekat; masuk dari atas lewat roda sungguhan, satu tangkapan per babak, lepas di babak terakhir ke
 *    perjalanan; masuk dari bawah lalu naik sampai lepas di babak pertama (K3, K4); hash #perjalanan langsung.
 *
 * Keluaran ke .screenshots/f05/<nama>-<suffix>.png dan ringkasan JSON di stdout. Butuh dev di --base (3300):
 *     node tools/web/capture-tentang.mjs [--base http://localhost:3300] [--suffix r1]
 */
import { mkdirSync } from "node:fs";
import { join, resolve } from "node:path";

import { chromium } from "playwright";

const arg = (name, fallback) => (process.argv.includes(name) ? process.argv[process.argv.indexOf(name) + 1] : fallback);
const base = arg("--base", "http://localhost:3300");
const suffix = arg("--suffix", "r1");
const out = join(resolve("."), ".screenshots", "f05");
mkdirSync(out, { recursive: true });

const heavy = (url) => /roaster\.glb|draco_|three/.test(url);
const browser = await chromium.launch({ args: ["--use-angle=d3d11", "--enable-gpu", "--ignore-gpu-blocklist"] });
const report = [];

// ------------------------------------------------------------------ 0. jejak pemutar (--trace, T14 dan V17)
/*
 * scrollY dicatat per bingkai selama setiap gerakan, lalu dihitung pembalikan arahnya (selisih bertanda berganti,
 * selisih di bawah 0,5 px diabaikan). Gerakan: roda trackpad (aliran rapat delta kecil yang mengecil), roda tetikus
 * (satu langkah 100), usapan sentuh (CDP touch, hanya di ponsel), PageDown atau PageUp. Alur per gerakan: masuk dari
 * atas (mulai di zona dekat, setengah layar di atas seksi), masuk dari bawah (setengah layar di bawah babak terakhir),
 * dan penyeberangan trackpad bermomentum dari jauh. Setiap alur mengulang gerakan yang sama enam kali dan mencatat
 * babak sesudah tiap gerakan, jadi "satu gerakan satu babak" dan "lepas pada gerakan pertama" terbaca dari urutannya.
 *     node tools/web/capture-tentang.mjs --trace [--label sebelum]
 */
// ------------------------------------------------------------------ 0b. bidikan kamera (--shots, T15 dan T16, V18 dan V19)
/*
 * Keempat bidikan di 360x740, 390x844, 412x915, dan 1440x900: tangkapan per bidikan dan ukuran kotak mesin di layar
 * terhadap viewport dan kartu keterangan aktif. Kotak mesin diukur dari piksel: kartu, rel, label, dan header
 * disembunyikan sebentar, lalu piksel gelap (luminans di bawah 70, badan mesin hitam) dikumpulkan. Probe dev
 * `__aaProbe` memakai sudut kotak sumbu model dan melebihkan ukurannya, jadi tidak dipakai di sini.
 *     node tools/web/capture-tentang.mjs --shots --label sesudah [--viewports 390x844,1440x900]
 */
async function darkBox(png) {
  const sharp = (await import("sharp")).default;
  const { data, info } = await sharp(png).raw().toBuffer({ resolveWithObject: true });
  let x0 = Infinity, y0 = Infinity, x1 = -1, y1 = -1;
  for (let y = 0; y < info.height; y++) {
    for (let x = 0; x < info.width; x++) {
      const i = (y * info.width + x) * info.channels;
      if (0.2126 * data[i] + 0.7152 * data[i + 1] + 0.0722 * data[i + 2] >= 70) continue;
      if (x < x0) x0 = x;
      if (x > x1) x1 = x;
      if (y < y0) y0 = y;
      if (y > y1) y1 = y;
    }
  }
  return x1 < 0 ? null : { x0, y0, x1: x1 + 1, y1: y1 + 1 };
}

if (process.argv.includes("--shots")) {
  const label = arg("--label", "bidikan");
  const viewports = arg("--viewports", "360x740,390x844,412x915,1440x900")
    .split(",")
    .map((v) => v.split("x").map(Number));
  const rows = [];
  for (const [width, height] of viewports) {
    const context = await browser.newContext({ viewport: { width, height }, reducedMotion: "no-preference" });
    const page = await context.newPage();
    const errors = [];
    page.on("pageerror", (e) => errors.push(String(e)));
    await page.goto(base + "/id/tentang" + arg("--query", ""), { waitUntil: "load" });
    await page.addStyleTag({ content: "nextjs-portal { display: none !important; }" });
    await page.waitForTimeout(600);
    const geo = () =>
      page.evaluate(() => {
        const el = document.getElementById("proses");
        const top = el.getBoundingClientRect().top + window.scrollY;
        return { top, marks: [...el.querySelectorAll(".aa-chapter")].map((c) => c.getBoundingClientRect().top + window.scrollY - top) };
      });
    let g = await geo();
    await page.evaluate((y) => window.scrollTo({ top: y, behavior: "instant" }), g.top - height * 3);
    await page.waitForTimeout(300);
    await page.evaluate((y) => window.scrollTo({ top: y, behavior: "instant" }), g.top - height * 1.2);
    await page.waitForFunction(() => document.querySelector("#proses .aa-stage3d")?.dataset.ready === "true", null, { timeout: 120000 }).catch(() => {});
    for (let n = 0; n < 4; n++) {
      g = await geo();
      await page.evaluate((y) => window.scrollTo({ top: y, behavior: "instant" }), Math.round(g.top + g.marks[n]));
      await page.waitForTimeout(2200);
      const hide = await page.addStyleTag({ content: ".aa-card, .aa-rail, .aa-tags, header, .ab-skip { visibility: hidden !important; }" });
      const raw = await page.screenshot();
      await hide.evaluate((n) => n.remove());
      await page.waitForTimeout(150);
      const box = await darkBox(raw);
      const m = await page.evaluate(() => {
        const el = document.getElementById("proses");
        const card = el.querySelector('.aa-chapter[data-active="true"] .aa-card')?.getBoundingClientRect() ?? null;
        return { chapter: el.dataset.chapter, card: card && { x0: card.left, y0: card.top, x1: card.right, y1: card.bottom } };
      });
      const { card } = m;
      const overlap =
        box && card ? Math.max(0, Math.min(box.x1, card.x1) - Math.max(box.x0, card.x0)) * Math.max(0, Math.min(box.y1, card.y1) - Math.max(box.y0, card.y0)) : 0;
      const name = `kamera-${width}x${height}-${m.chapter || n}-${label}.png`;
      await page.screenshot({ path: join(out, name) });
      rows.push({
        viewport: `${width}x${height}`,
        bidikan: m.chapter,
        tinggiPersen: box ? Math.round(((box.y1 - box.y0) / height) * 100) : null,
        lebarPersen: box ? Math.round(((box.x1 - box.x0) / width) * 100) : null,
        mesin: box && [box.x0, box.y0, box.x1, box.y1].map(Math.round).join(","),
        utuh: box ? box.x0 >= 0 && box.y0 >= 0 && box.x1 <= width && box.y1 <= height : null,
        kartu: card && [card.x0, card.y0, card.x1, card.y1].map(Math.round).join(","),
        irisanKartu: box ? Math.round((overlap / ((box.x1 - box.x0) * (box.y1 - box.y0))) * 100) : null,
        name,
      });
    }
    if (errors.length) rows.push({ viewport: `${width}x${height}`, errors });
    await context.close();
  }
  await browser.close();
  console.table(rows.filter((r) => r.bidikan !== undefined));
  for (const r of rows) if (r.errors) console.log(r.viewport, r.errors);
  process.exit(0);
}

if (process.argv.includes("--trace")) {
  const label = arg("--label", "jejak");
  const settleMs = Number(arg("--settle-ms", "2400"));
  const results = [];
  for (const [width, height, phone] of [
    [1440, 900, false],
    [390, 844, true],
  ]) {
    const context = await browser.newContext({
      viewport: { width, height },
      hasTouch: phone,
      isMobile: phone,
      deviceScaleFactor: 1,
      reducedMotion: "no-preference",
    });
    const page = await context.newPage();
    const errors = [];
    page.on("pageerror", (e) => errors.push(String(e)));
    await page.goto(base + "/id/tentang", { waitUntil: "load" });
    await page.addStyleTag({ content: "nextjs-portal { display: none !important; }" });
    await page.waitForTimeout(800);
    const cdp = await context.newCDPSession(page);
    // Pasang pemutar (pengamat GLB menunggu gulir pertama), lalu tunggu kanvas siap supaya bingkainya nyata.
    await page.evaluate(() => window.scrollTo(0, document.getElementById("proses").getBoundingClientRect().top + window.scrollY - window.innerHeight * 1.5));
    await page.waitForTimeout(300);
    await page.evaluate(() => window.scrollTo(0, document.getElementById("proses").getBoundingClientRect().top + window.scrollY - window.innerHeight * 1.2));
    await page.waitForFunction(() => document.querySelector("#proses .aa-stage3d")?.dataset.ready === "true", null, { timeout: 120000 }).catch(() => {});

    const geometry = () =>
      page.evaluate(() => {
        const el = document.getElementById("proses");
        const top = el.getBoundingClientRect().top + window.scrollY;
        const marks = [...el.querySelectorAll(".aa-chapter")].map((c) => Math.round(c.getBoundingClientRect().top + window.scrollY - top));
        return { top: Math.round(top), marks, vh: window.innerHeight };
      });
    const where = async () => {
      const g = await geometry();
      const y = await page.evaluate(() => window.scrollY);
      const s = y - g.top;
      const tol = g.vh * 0.05;
      const at = g.marks.findIndex((m) => Math.abs(s - m) <= tol);
      const last = g.marks[g.marks.length - 1];
      return { s: Math.round(s), at: at >= 0 ? at : s < -tol ? "atas" : s > last + tol ? "bawah" : "antara" };
    };
    const startTrace = () =>
      page.evaluate(() => {
        const w = window;
        w.__trace = [window.scrollY];
        w.__tracing = true;
        const loop = () => {
          if (!w.__tracing) return;
          w.__trace.push(window.scrollY);
          requestAnimationFrame(loop);
        };
        requestAnimationFrame(loop);
      });
    const stopTrace = () =>
      page.evaluate(() => {
        window.__tracing = false;
        return window.__trace;
      });
    const reversals = (ys) => {
      let sign = 0;
      let n = 0;
      for (let i = 1; i < ys.length; i++) {
        const d = ys[i] - ys[i - 1];
        if (Math.abs(d) < 0.5) continue;
        const sg = Math.sign(d);
        if (sign && sg !== sign) n++;
        sign = sg;
      }
      return n;
    };
    const wheel = (dy) => cdp.send("Input.dispatchMouseEvent", { type: "mouseWheel", x: width / 2, y: height / 2, deltaX: 0, deltaY: dy });
    const pause = (ms) => new Promise((r) => setTimeout(r, ms));
    // Jeda terpanjang antar event roda yang benar-benar terkirim: CDP menunggu tiap event selesai ditangani, jadi
    // bingkai berat di halaman membuat jeda nyata di aliran roda buatan ini (tidak terjadi pada aliran OS).
    let maxGap = 0;
    const gestures = {
      // Trackpad: 34 delta rapat tiap 16 ms, dari 46 px mengecil 9 persen per event (puncak lalu ekor inersia).
      trackpad: async (dir) => {
        let last = Date.now();
        for (let i = 0; i < 34; i++) {
          const d = Math.max(1, 46 * 0.91 ** i);
          await wheel(dir * d);
          await pause(16);
          const t = Date.now();
          maxGap = Math.max(maxGap, t - last);
          last = t;
        }
      },
      // Trackpad pelan: 40 delta rata 2 px tiap 16 ms, tanpa jeda dan tanpa membesar (temuan review revisi gate 1).
      pelan: async (dir) => {
        for (let i = 0; i < 40; i++) {
          await wheel(dir * 2);
          await pause(16);
        }
      },
      mouse: async (dir) => wheel(dir * 100),
      key: async (dir) => page.keyboard.press(dir > 0 ? "PageDown" : "PageUp"),
      touch: async (dir) => {
        const x = width / 2;
        const y0 = dir > 0 ? height * 0.7 : height * 0.3;
        const y1 = dir > 0 ? height * 0.35 : height * 0.65;
        await cdp.send("Input.dispatchTouchEvent", { type: "touchStart", touchPoints: [{ x, y: y0 }] });
        for (let i = 1; i <= 10; i++) {
          await cdp.send("Input.dispatchTouchEvent", { type: "touchMove", touchPoints: [{ x, y: y0 + ((y1 - y0) * i) / 10 }] });
          await pause(16);
        }
        await cdp.send("Input.dispatchTouchEvent", { type: "touchEnd", touchPoints: [] });
      },
    };
    const only = arg("--kinds", "").split(",").filter(Boolean);
    const kinds = (phone ? ["trackpad", "pelan", "mouse", "touch", "key"] : ["trackpad", "pelan", "mouse", "key"]).filter((k) => !only.length || only.includes(k));
    for (const kind of kinds) {
      for (const flow of ["atas", "bawah", "seberang"]) {
        if (flow === "seberang" && kind !== "trackpad" && kind !== "touch") continue;
        const g = await geometry();
        const last = g.marks[g.marks.length - 1];
        const start = flow === "atas" ? -0.5 * g.vh : flow === "bawah" ? last + 0.5 * g.vh : -1.05 * g.vh;
        const dir = flow === "bawah" ? -1 : 1;
        // Lompat jauh dulu lalu ke titik mulai: lompatan lebih dari satu layar tidak ditangkap pemutar, jadi
        // gerakan pertama alur ini yang masuk, bukan gulir penyiapannya.
        const far = flow === "bawah" ? last + 3 * g.vh : -3 * g.vh;
        await page.evaluate((y) => window.scrollTo({ top: y, behavior: "instant" }), g.top + far);
        await page.waitForTimeout(400);
        await page.evaluate((y) => window.scrollTo({ top: y, behavior: "instant" }), g.top + start);
        await page.waitForTimeout(1200);
        const moves = [];
        for (let i = 0; i < 6; i++) {
          const before = await where();
          maxGap = 0;
          await startTrace();
          await gestures[kind](dir);
          await page.waitForTimeout(settleMs);
          const ys = await stopTrace();
          const after = await where();
          const balik = reversals(ys);
          // Jejak lengkap hanya untuk gerakan yang berbalik, sebagai bukti sebabnya.
          moves.push({ dari: before.at, ke: after.at, s: after.s, balik, bingkai: ys.length, jedaMaks: maxGap, ...(balik ? { ys: ys.map((v) => Math.round(v - g.top)) } : {}) });
        }
        results.push({
          viewport: `${width}x${height}`,
          gerakan: kind,
          alur: flow,
          totalBalik: moves.reduce((a, m) => a + m.balik, 0),
          urutan: moves.map((m) => `${m.dari}>${m.ke}${m.balik ? ` (balik ${m.balik})` : ""}${m.jedaMaks > 120 ? ` [jeda ${m.jedaMaks} ms]` : ""}`).join("  "),
          moves,
        });
      }
    }
    results.push({ viewport: `${width}x${height}`, errors });
    await context.close();
  }
  await browser.close();
  const file = join(out, `trace-${label}.json`);
  const { writeFileSync } = await import("node:fs");
  writeFileSync(file, JSON.stringify(results, null, 1));
  for (const r of results) if (r.gerakan) console.log(`${r.viewport} ${r.gerakan.padEnd(8)} ${r.alur.padEnd(8)} balik=${r.totalBalik}  ${r.urutan}`);
  for (const r of results) if (r.errors?.length) console.log(r.viewport, "errors:", r.errors);
  console.log("jejak:", file);
  process.exit(0);
}

async function open(width, height, reduced, path) {
  const context = await browser.newContext({ viewport: { width, height }, reducedMotion: reduced ? "reduce" : "no-preference" });
  const page = await context.newPage();
  const errors = [];
  const requests = [];
  page.on("console", (m) => m.type() === "error" && errors.push(m.text()));
  page.on("pageerror", (e) => errors.push(String(e)));
  page.on("request", (r) => heavy(r.url()) && requests.push(r.url().split("/").pop()));
  await page.goto(base + path, { waitUntil: "load" });
  await page.addStyleTag({ content: "nextjs-portal { display: none !important; }" });
  await page.waitForTimeout(900);
  return { context, page, errors, requests };
}

const metrics = (page) =>
  page.evaluate(() => {
    const small = [...document.querySelectorAll("main a, main button")]
      .map((el) => ({ el, r: el.getBoundingClientRect() }))
      .filter(({ el, r }) => r.width > 0 && r.height < 44 && !el.classList.contains("ab-skip"))
      .map(({ el, r }) => `${el.textContent.trim().slice(0, 30)} (${Math.round(r.height)})`);
    return {
      scrollWidth: document.documentElement.scrollWidth,
      h1: document.querySelectorAll("h1").length,
      canvas: document.querySelectorAll("#proses canvas").length,
      years: [...document.querySelectorAll(".ab-year")].map((y) => y.textContent.trim()),
      small,
    };
  });

// ------------------------------------------------------------------ 1. statis
for (const [path, width, height] of [
  ["/id/tentang", 360, 780],
  ["/id/tentang", 768, 1024],
  ["/id/tentang", 1440, 900],
  ["/en/about", 1440, 900],
]) {
  const { context, page, errors, requests } = await open(width, height, true, path);
  await page.evaluate(async () => {
    for (let y = 0; y < document.documentElement.scrollHeight; y += 400) {
      window.scrollTo(0, y);
      await new Promise((r) => setTimeout(r, 40));
    }
    window.scrollTo(0, 0);
  });
  await page.waitForTimeout(600);
  const name = `${path.split("/")[1]}-${width}-rm-${suffix}.png`;
  await page.screenshot({ path: join(out, name), fullPage: true });
  report.push({ name, ...(await metrics(page)), heavyRequests: requests, errors });
  await context.close();
}

// ------------------------------------------------------------------ 2. pemutar
const procTop = (page) => page.evaluate(() => document.getElementById("proses").getBoundingClientRect().top + window.scrollY);
const state = (page) =>
  page.evaluate(() => {
    const el = document.getElementById("proses");
    return { y: Math.round(window.scrollY), s: Math.round(window.scrollY - (el.getBoundingClientRect().top + window.scrollY)), chapter: el.dataset.chapter, ready: el.querySelector(".aa-stage3d")?.dataset.ready };
  });

for (const [width, height, tag] of [
  [1440, 900, "desk"],
  [390, 844, "phone"],
]) {
  const { context, page, errors, requests } = await open(width, height, false, "/id/tentang");
  const atLoad = [...requests];
  const top = await procTop(page);
  // Mendekat: satu setengah layar di atas seksi (di dalam margin IntersectionObserver satu layar).
  await page.evaluate((y) => window.scrollTo(0, y), top - height * 1.5);
  await page.waitForTimeout(400);
  await page.evaluate((y) => window.scrollTo(0, y), top - 200);
  await page.waitForFunction(() => document.querySelector("#proses .aa-stage3d")?.dataset.ready === "true", null, { timeout: 120000 }).catch(() => {});
  const nearRequests = [...requests];
  // Masuk dari atas dengan roda sungguhan.
  await page.mouse.move(width / 2, height / 2);
  const steps = [];
  for (let i = 0; i < 7; i++) {
    await page.mouse.wheel(0, 120);
    await page.waitForTimeout(Number(arg("--step-ms", "2300")));
    const st = await state(page);
    steps.push(st);
    if (st.chapter) await page.screenshot({ path: join(out, `proses-${tag}-${i}-${st.chapter}-${suffix}.png`) });
  }
  await page.screenshot({ path: join(out, `proses-${tag}-sesudah-${suffix}.png`) });
  // Masuk dari bawah: mulai dari puncak perjalanan (tepat di bawah babak keluar), naik dengan roda.
  const up = [];
  await page.evaluate(() => window.scrollTo(0, document.getElementById("perjalanan").getBoundingClientRect().top + window.scrollY - window.innerHeight * 0.5));
  await page.waitForTimeout(600);
  for (let i = 0; i < 8; i++) {
    await page.mouse.wheel(0, -120);
    await page.waitForTimeout(Number(arg("--step-ms", "2300")));
    up.push(await state(page));
  }
  // Hash langsung.
  await page.goto(base + "/id/tentang#perjalanan", { waitUntil: "load" });
  await page.waitForTimeout(1500);
  const hash = await page.evaluate(() => {
    const r = document.getElementById("perjalanan").getBoundingClientRect();
    return { top: Math.round(r.top), chapter: document.getElementById("proses").dataset.chapter };
  });
  report.push({ name: `pemutar-${tag}`, glbAtLoad: atLoad, glbNear: nearRequests, down: steps, up, hash, errors });
  await context.close();
}

await browser.close();
console.log(JSON.stringify(report, null, 1));
