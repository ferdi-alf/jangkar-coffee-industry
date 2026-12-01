// SPDX-License-Identifier: MIT
/**
 * Mengambil poster beranda arah A dari render 3D-nya sendiri (perbaikan gate tahap 6, butir 9).
 *
 * Poster lama adalah still Cycles, jadi saat kanvas WebGL menggantikannya bayangan dan tekstur melompat. Sekarang
 * poster adalah tangkapan kanvas itu sendiri pada bidikan pembuka (mode poster beranda di modules/home/journey/HomeJourney.tsx, hanya di dev): kamera,
 * ruang, cahaya, bayangan, dan tekstur berbenih tetap sama persis, jadi peralihannya tidak terlihat.
 *
 * Butuh server dev berjalan (npm run dev). Dari akar proyek:
 *     node tools/web/capture-poster.mjs [--base http://localhost:3000]
 * Keluaran: apps/web/public/arah/a-pembuka.webp (3120 x 1200, zoom 1) dan a-pembuka-ponsel.webp (1050 x 1400,
 * zoom 0.7), TRANSPARAN seperti kanvasnya: latar ruang dan kolam cahaya milik CSS halaman, jadi poster hanya
 * membawa mesin dan bayangannya. Ukuran dan zoom harus sama dengan POSTERS di modules/home/journey/HomeJourney.tsx.
 */
import { spawnSync } from "node:child_process";
import { mkdtempSync, readFileSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join, resolve } from "node:path";

import { chromium } from "playwright";

const root = resolve(".");
const base = process.argv.includes("--base") ? process.argv[process.argv.indexOf("--base") + 1] : "http://localhost:3000";
const variants = [
  { name: "desktop", width: 3120, height: 1200, out: "a-pembuka.webp" },
  { name: "phone", width: 1050, height: 1400, out: "a-pembuka-ponsel.webp" },
];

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
    const page = await browser.newPage({ viewport: { width: v.width, height: v.height }, deviceScaleFactor: 1 });
    const errors = [];
    page.on("pageerror", (e) => errors.push(String(e)));
    page.on("console", (m) => m.type() === "error" && errors.push(m.text()));
    await page.goto(`${base}/id?poster=${v.name}`, { waitUntil: "load" });
    await page.waitForFunction(() => document.documentElement.dataset.aaPoster === "ready", null, { timeout: 180_000 });
    // Kanvas memudar masuk 480 ms; tunggu sampai penuh.
    await page.waitForTimeout(900);
    const gpu = await page.evaluate(() => {
      const gl = document.createElement("canvas").getContext("webgl2");
      const ext = gl?.getExtension("WEBGL_debug_renderer_info");
      return ext ? gl.getParameter(ext.UNMASKED_RENDERER_WEBGL) : "tidak diketahui";
    });
    const png = join(dir, `${v.name}.png`);
    await page.locator(".aa-stage3d canvas").screenshot({ path: png, omitBackground: true });
    await page.close();
    const target = join(root, "apps", "web", "public", "arah", v.out);
    const run = spawnSync(python, ["-I", "-c", `from PIL import Image; import sys; Image.open(sys.argv[1]).convert("RGBA").save(sys.argv[2], "WEBP", quality=84, alpha_quality=90, method=6)`, png, target], { encoding: "utf8" });
    if (run.status !== 0) throw new Error(run.stderr);
    console.log(`${v.out}: ${v.width}x${v.height}, renderer ${gpu}${errors.length ? `, galat: ${errors.join(" | ")}` : ""}`);
  }
} finally {
  await browser.close();
}
writeFileSync(join(dir, "done"), "");
