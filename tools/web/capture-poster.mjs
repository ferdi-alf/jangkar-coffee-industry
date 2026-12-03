// SPDX-License-Identifier: MIT
/**
 * Mengambil poster beranda arah A dari render 3D-nya sendiri (perbaikan gate tahap 6, butir 9).
 *
 * Poster lama adalah still Cycles, jadi saat kanvas WebGL menggantikannya bayangan dan tekstur melompat. Sekarang
 * poster adalah tangkapan kanvas itu sendiri pada bidikan pembuka (mode poster beranda di modules/about/process/AboutProcess.tsx (dulu HomeJourney beranda, dihapus F-05), hanya di dev): kamera,
 * ruang, cahaya, bayangan, dan tekstur berbenih tetap sama persis, jadi peralihannya tidak terlihat.
 *
 * Butuh server dev berjalan (npm run dev). Dari akar proyek:
 *     node tools/web/capture-poster.mjs [--base http://localhost:3000] [--set cangkir|mesin|tentang]
 *
 * Set `cangkir` (bawaan sejak 2026-12-01, docs/design/pembuka-cangkir.md §6 langkah 6): lapisan biji dan tetes
 * diam pembuka cangkir, dari mode poster dev `?poster=biji` dan `?poster=biji-ponsel` di HomeOpening. Wilayah
 * [-1,2, 1,2] x [-0,7, 0,75] tinggi kotak di sekitar pusat cangkir memenuhi jendela (tinggi kotak = tinggi
 * jendela / 1,45), jadi kanvas utuh adalah berkasnya. Keluaran apps/web/public/kopi/cangkir/cangkir-biji-still.webp
 * dan cangkir-biji-still-ponsel.webp.
 *
 * Set `mesin` (sejarah): poster mesin di bawah ini butuh halaman yang merender panggung mesin (sekarang di
 * modules/about/process/, belum dirender di mana pun sampai F-05).
 * Keluaran: apps/web/public/arah/a-pembuka.webp (3120 x 1200, zoom 1) dan a-pembuka-ponsel.webp (1050 x 1400,
 * zoom 0.7), TRANSPARAN seperti kanvasnya: latar ruang dan kolam cahaya milik CSS halaman, jadi poster hanya
 * membawa mesin dan bayangannya. Ukuran dan zoom harus sama dengan POSTERS di modules/about/process/AboutProcess.tsx (dulu HomeJourney beranda, dihapus F-05).
 */
import { spawnSync } from "node:child_process";
import { mkdtempSync, readFileSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join, resolve } from "node:path";

import { chromium } from "playwright";

const root = resolve(".");
const base = process.argv.includes("--base") ? process.argv[process.argv.indexOf("--base") + 1] : "http://localhost:3000";
const set = process.argv.includes("--set") ? process.argv[process.argv.indexOf("--set") + 1] : "cangkir";
const SETS = {
  cangkir: [
    { query: "poster=biji", width: 2880, height: 1740, out: "cangkir-biji-still.webp", ready: "cupPoster", canvas: ".aa-cup-layer canvas", dir: ["kopi", "cangkir"] },
    { query: "poster=biji-ponsel", width: 1920, height: 1160, out: "cangkir-biji-still-ponsel.webp", ready: "cupPoster", canvas: ".aa-cup-layer canvas", dir: ["kopi", "cangkir"] },
  ],
  mesin: [
    { query: "poster=desktop", width: 3120, height: 1200, out: "a-pembuka.webp", ready: "aaPoster", canvas: ".aa-stage3d canvas", dir: ["arah"] },
    { query: "poster=phone", width: 1050, height: 1400, out: "a-pembuka-ponsel.webp", ready: "aaPoster", canvas: ".aa-stage3d canvas", dir: ["arah"] },
  ],
  // F-05 T12: poster seksi proses halaman Tentang, bidikan `uraian` dengan GLB ber-AO verteks.
  tentang: [
    // Rapat 2x (Ferdi, 2026-12-03): poster tampil 2340 x 900 CSS di desktop 1440x900 dan 904 x 1206 di ponsel 390x844,
    // jadi kanvas poster dirender pada skala 1,5 (4680 x 1800) dan 1,75 (1838 x 2450). Mode poster memakai DPR halaman.
    { path: "/id/tentang", query: "poster=desktop", width: 3120, height: 1200, scale: 1.5, out: "tentang-proses.webp", ready: "aaPoster", canvas: ".aa-stage3d canvas", dir: ["arah"] },
    { path: "/id/tentang", query: "poster=phone", width: 1050, height: 1400, scale: 1.75, out: "tentang-proses-ponsel.webp", ready: "aaPoster", canvas: ".aa-stage3d canvas", dir: ["arah"] },
  ],
};
const variants = SETS[set];
if (!variants) throw new Error(`set tidak dikenal: ${set}`);

const tools = JSON.parse(readFileSync(join(root, "docs", "design", "asset-tools.json"), "utf8")).tools;
const python = tools.cutout?.path;
if (!python) throw new Error("Python lingkungan image tools tidak ditemukan di docs/design/asset-tools.json");

// GPU bila ada (ANGLE D3D11 di Windows), jatuh ke SwiftShader bila tidak: hasilnya sama, hanya lebih lambat.
const browser = await chromium.launch({
  args: ["--use-angle=d3d11", "--enable-gpu", "--ignore-gpu-blocklist", "--enable-unsafe-swiftshader"],
});
const dir = mkdtempSync(join(tmpdir(), "aa-poster-"));
try {
  for (const v of variants) {
    const page = await browser.newPage({ viewport: { width: v.width, height: v.height }, deviceScaleFactor: v.scale ?? 1 });
    const errors = [];
    page.on("pageerror", (e) => errors.push(String(e)));
    page.on("console", (m) => m.type() === "error" && errors.push(m.text()));
    await page.goto(`${base}${v.path ?? "/id"}?${v.query}`, { waitUntil: "load" });
    await page.waitForFunction((key) => document.documentElement.dataset[key] === "ready", v.ready, { timeout: 180_000 });
    // Lencana dev Next (nextjs-portal) ikut terpotret di atas kanvas bila tidak disembunyikan.
    await page.addStyleTag({ content: "nextjs-portal { display: none !important; }" });
    // Kanvas memudar masuk 480 ms; tunggu sampai penuh.
    await page.waitForTimeout(900);
    const gpu = await page.evaluate(() => {
      const gl = document.createElement("canvas").getContext("webgl2");
      const ext = gl?.getExtension("WEBGL_debug_renderer_info");
      return ext ? gl.getParameter(ext.UNMASKED_RENDERER_WEBGL) : "tidak diketahui";
    });
    const png = join(dir, v.out.replace(".webp", ".png"));
    await page.locator(v.canvas).first().screenshot({ path: png, omitBackground: true });
    await page.close();
    const target = join(root, "apps", "web", "public", ...v.dir, v.out);
    const run = spawnSync(python, ["-I", "-c", `from PIL import Image; import sys; Image.open(sys.argv[1]).convert("RGBA").save(sys.argv[2], "WEBP", quality=84, alpha_quality=90, method=6)`, png, target], { encoding: "utf8" });
    if (run.status !== 0) throw new Error(run.stderr);
    console.log(`${v.out}: ${Math.round(v.width * (v.scale ?? 1))}x${Math.round(v.height * (v.scale ?? 1))}, renderer ${gpu}${errors.length ? `, galat: ${errors.join(" | ")}` : ""}`);
  }
} finally {
  await browser.close();
}
writeFileSync(join(dir, "done"), "");
