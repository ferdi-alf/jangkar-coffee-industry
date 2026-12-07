// SPDX-License-Identifier: MIT
/**
 * Pemeriksaan dan tangkapan halaman Kontak (F-06 T9). Dari akar proyek, dengan build produksi di 3301:
 *
 *     node tools/web/capture-kontak.mjs [--base http://localhost:3301] [--shots]
 *
 * Memeriksa: tautan arah (R-083), peta malas dan gagal (K6, K7), alur form dengan respons tiruan (K8 sampai
 * K11; tiruan, supaya pemeriksaan tidak menulis ke kotak masuk produksi), honeypot (K20), tautan dari halaman
 * lain (K17, K21), 360 px gerak menyala dan dikurangi (K18), dan ketajaman ubin di layar 2x. `--shots`
 * menyimpan tangkapan 1440 dan 390 ke `.screenshots/f06/`.
 */
import { mkdirSync } from "node:fs";

import { chromium } from "playwright";

const args = process.argv.slice(2);
const base = args.includes("--base") ? args[args.indexOf("--base") + 1] : "http://localhost:3301";
const shots = args.includes("--shots");
const results = [];
const check = (id, ok, detail = "") => results.push({ id, ok, detail });

const browser = await chromium.launch();

async function open(path, opts = {}) {
  const context = await browser.newContext({ viewport: { width: 1440, height: 900 }, ...opts });
  const page = await context.newPage();
  const requests = [];
  page.on("request", (r) => requests.push(r.url()));
  await page.goto(base + path, { waitUntil: "load" });
  return { context, page, requests };
}

/* V4: tautan arah memakai alamat teks selama koordinat perkiraan. */
{
  const { context, page, requests } = await open("/id/kontak");
  const href = await page.locator("#lokasi a.ct-directions").getAttribute("href");
  const query = new URL(href).searchParams.get("query");
  const note = await page.locator(".ct-map-note").count();
  check("V4 arah memakai alamat teks", !/^-?\d/.test(query) && note === 1, `query="${query}", catatan=${note}`);

  /* V5: Leaflet dan ubin tidak diminta sebelum load selesai (di 1440x900 kotak peta mengintip di layar
     pertama, jadi ia boleh dimuat sesudahnya); di ponsel tidak diminta sama sekali sebelum menggulir. */
  const early = requests.filter((u) => /tile\.openstreetmap|leaflet/i.test(u));
  check("V5 1440: peta belum diminta sampai load", early.length === 0, `${early.length} permintaan saat load`);
  {
    const phone = await open("/id/kontak", { viewport: { width: 390, height: 844 } });
    await phone.page.waitForTimeout(3000);
    const n = phone.requests.filter((u) => /tile\.openstreetmap|leaflet/i.test(u)).length;
    check("V5 390: peta belum diminta tanpa gulir", n === 0, `${n} permintaan dalam 3 s`);
    await phone.context.close();
  }
  await page.locator("#lokasi").scrollIntoViewIfNeeded();
  await page.waitForTimeout(2500);
  const tiles = requests.filter((u) => /tile\.openstreetmap/.test(u));
  check("V5 ubin diminta saat seksi mendekat", tiles.length > 0, `${tiles.length} ubin`);

  /* Header di atas peta: elemen teratas di titik header adalah header. */
  /* Header bersembunyi saat menggulir turun, jadi geser sedikit naik supaya ia tampil lagi. */
  await page.evaluate(() => {
    const map = document.querySelector(".ct-map").getBoundingClientRect();
    window.scrollBy(0, map.top + 200);
  });
  await page.waitForTimeout(300);
  await page.mouse.wheel(0, -120);
  await page.waitForTimeout(700);
  const top = await page.evaluate(() => {
    const map = document.querySelector(".ct-map").getBoundingClientRect();
    const el = document.elementFromPoint(map.left + map.width / 2, 30);
    return el?.closest("header") ? "header" : `${el?.className || el?.tagName} (peta top ${Math.round(map.top)})`;
  });
  check("V8 header di atas peta", top === "header", String(top));

  /* K21: jangkar #lokasi, judul tidak tertutup header. */
  await page.goto(base + "/id/kontak#lokasi", { waitUntil: "load" });
  await page.waitForTimeout(600);
  const h2Top = await page.locator("#contact-visit-h").evaluate((el) => el.getBoundingClientRect().top);
  check("K21 judul #lokasi terlihat di bawah header", h2Top >= 72 && h2Top < 400, `top ${Math.round(h2Top)} px`);
  if (shots) {
    mkdirSync(".screenshots/f06", { recursive: true });
    await page.goto(base + "/id/kontak", { waitUntil: "load" });
    await page.evaluate(async () => {
      for (let y = 0; y < document.body.scrollHeight; y += 400) {
        window.scrollTo(0, y);
        await new Promise((r) => setTimeout(r, 120));
      }
      window.scrollTo(0, 0);
    });
    await page.waitForTimeout(1500);
    await page.screenshot({ path: ".screenshots/f06/kontak-1440.png", fullPage: true });
  }
  await context.close();
}

/* V5 gagal: ubin diblokir, kotak tetap, fakta dan tombol arah tetap ada. */
{
  const context = await browser.newContext({ viewport: { width: 1440, height: 900 } });
  await context.route(/tile\.openstreetmap\.org/, (r) => r.abort());
  const page = await context.newPage();
  await page.goto(base + "/id/kontak", { waitUntil: "load" });
  const before = await page.locator(".ct-map").evaluate((el) => el.getBoundingClientRect().height);
  await page.locator("#lokasi").scrollIntoViewIfNeeded();
  await page.waitForTimeout(2000);
  const after = await page.locator(".ct-map").evaluate((el) => el.getBoundingClientRect().height);
  const facts = await page.locator("#lokasi dd").count();
  const dir = await page.locator("#lokasi a.ct-directions").isVisible();
  check("V5 ubin diblokir: kotak tetap, fakta dan arah ada", before === after && facts >= 1 && dir, `tinggi ${before} ke ${after}, ${facts} fakta`);
  await context.close();
}

/* Ketajaman ubin di layar 2x (check-layout berjalan di DPR 1, tempat ubin 1x memang benar). */
{
  const { context, page } = await open("/id/kontak", { deviceScaleFactor: 2 });
  await page.locator("#lokasi").scrollIntoViewIfNeeded();
  await page.waitForTimeout(3000);
  const ratio = await page.evaluate(() => {
    const imgs = [...document.querySelectorAll(".ct-map img.leaflet-tile-loaded")];
    if (!imgs.length) return 0;
    return Math.min(...imgs.map((i) => i.naturalWidth / i.getBoundingClientRect().width));
  });
  check("Ubin peta 2x di layar 2x", ratio >= 2, `rasio ${ratio}`);
  await context.close();
}

/* Form: K9 galat klien tanpa jaringan dan fokus, K8 sukses, K10 gagal, K11 429, 422 dipetakan. */
{
  const { context, page } = await open("/id/kontak");
  let posts = 0;
  let reply = { status: 201, body: { success: true, data: { received: true } } };
  await page.route("**/api/csrf", (r) => r.fulfill({ status: 200, json: { success: true, data: { token: "t" } } }));
  await page.route("**/api/contact", async (r) => {
    posts += 1;
    if (reply === "abort") return r.abort();
    await new Promise((res) => setTimeout(res, 400));
    return r.fulfill({ status: reply.status, json: reply.body });
  });
  const form = page.locator("#pesan form");
  const submit = form.locator("button[type=submit]");
  const name = form.locator("input[autocomplete=name]");
  const email = form.locator("input[type=email]");
  const message = form.locator("textarea");

  await submit.click();
  await page.waitForTimeout(300);
  const focused = await page.evaluate(() => document.activeElement?.getAttribute("autocomplete"));
  const invalid = await form.locator("[aria-invalid=true]").count();
  const described = await name.getAttribute("aria-describedby");
  check("K9 kosong: galat per medan, fokus pertama, tanpa jaringan", posts === 0 && invalid === 3 && focused === "name" && !!described, `posts ${posts}, invalid ${invalid}, fokus ${focused}`);

  await name.fill("Uji");
  await email.fill("salah");
  await message.fill("pendek");
  await submit.click();
  await page.waitForTimeout(300);
  const errs = await form.locator(".ct-error").allInnerTexts();
  check("K9 surel salah dan pesan pendek", posts === 0 && errs.length === 2, errs.join(" | "));

  await email.fill("uji@contoh.com");
  await message.fill("Pesan uji yang cukup panjang.");
  const w0 = await submit.evaluate((el) => el.getBoundingClientRect().width);
  await submit.click();
  await page.waitForTimeout(150);
  const sendingText = await submit.innerText();
  const disabled = await submit.isDisabled();
  const w1 = await submit.evaluate((el) => el.getBoundingClientRect().width);
  await page.waitForTimeout(800);
  const status = await form.locator("[role=status]").innerText();
  const cleared = await name.inputValue();
  check("K8 sukses: Mengirim nonaktif lebar tetap, form dikosongkan, diumumkan", disabled && /Mengirim/.test(sendingText) && Math.abs(w0 - w1) < 1 && cleared === "" && /terkirim/i.test(status), `lebar ${w0} ke ${w1}, status "${status}"`);

  const fill = async () => {
    await name.fill("Uji");
    await email.fill("uji@contoh.com");
    await message.fill("Pesan uji yang cukup panjang.");
  };
  reply = "abort";
  await fill();
  await submit.click();
  await page.waitForTimeout(600);
  const failText = await form.locator("[role=status]").innerText();
  const kept = await name.inputValue();
  const wa = await form.locator("[role=status] a[href*='wa.me']").count();
  check("K10 jaringan putus: gagal, isian utuh, ajakan WhatsApp, tombol aktif", kept === "Uji" && wa === 1 && !(await submit.isDisabled()) && /gagal/i.test(failText), failText);

  reply = { status: 429, body: { success: false, error: { code: "RATE_LIMITED", message: "x" } } };
  await submit.click();
  await page.waitForTimeout(800);
  const limited = await form.locator("[role=status]").innerText();
  check("K11 429: Terlalu banyak percobaan, isian utuh", /Terlalu banyak/.test(limited) && (await name.inputValue()) === "Uji", limited);

  reply = { status: 422, body: { success: false, error: { code: "VALIDATION_ERROR", message: "x", details: [{ field: "message", message: "message.tooShort" }] } } };
  await submit.click();
  await page.waitForTimeout(800);
  const mapped = await form.locator(".ct-error").allInnerTexts();
  const f422 = await page.evaluate(() => document.activeElement?.tagName);
  check("422 dipetakan ke medan dari kamus, fokus ke medan", mapped.some((t) => /minimal 10/.test(t)) && f422 === "TEXTAREA", `${mapped.join(" | ")}, fokus ${f422}`);

  reply = { status: 503, body: { success: false, error: { code: "NOT_CONFIGURED", message: "Layanan pesan belum aktif." } } };
  await submit.click();
  await page.waitForTimeout(800);
  const raw = await form.locator("[role=status]").innerText();
  check("K10 503: pesan server tidak tampil mentah", !/belum aktif/.test(raw) && /gagal/i.test(raw), raw);

  /* K20: honeypot tidak terjangkau Tab dan tidak di pohon aksesibilitas. */
  await name.focus();
  const stops = [];
  for (let i = 0; i < 6; i += 1) {
    await page.keyboard.press("Tab");
    stops.push(await page.evaluate(() => document.activeElement?.getAttribute("autocomplete") || document.activeElement?.tagName));
  }
  const snapshot = await page.locator("#pesan").ariaSnapshot();
  check("K20 honeypot tidak terjangkau Tab dan tidak terbaca", !stops.includes("off") && !/Website/.test(snapshot), stops.join(","));
  await context.close();
}

/* K17, K21: tautan dari halaman lain mendarat di Kontak, Produk dan Menu ke #lokasi. */
for (const [from, selector, hash] of [
  ["/id", ".aa-contact a.aa-btn", ""],
  ["/id/tentang", ".ab-close a.aa-btn", ""],
  ["/id/produk", "a[href*='/id/kontak#lokasi']", "#lokasi"],
  ["/id/menu", "a[href*='/id/kontak#lokasi']", "#lokasi"],
  ["/en/products", "a[href*='/en/contact#lokasi']", "#lokasi"],
]) {
  const { context, page } = await open(from);
  const href = await page.locator(selector).first().getAttribute("href");
  const res = await page.request.get(base + href.split("#")[0]);
  check(`K17 ${from} ke ${href}`, res.status() === 200 && href.endsWith(hash), `HTTP ${res.status()}`);
  await context.close();
}

/* K18: 360 px, gerak menyala dan dikurangi. */
for (const motion of ["no-preference", "reduce"]) {
  const { context, page } = await open("/id/kontak", { viewport: { width: 360, height: 760 }, reducedMotion: motion, hasTouch: true, isMobile: true, deviceScaleFactor: 2 });
  const sw = await page.evaluate(() => document.documentElement.scrollWidth);
  const small = await page.evaluate(() =>
    [...document.querySelectorAll("main a, main button, main input:not([tabindex='-1']), main textarea")]
      .filter((el) => el.offsetParent && !el.closest(".leaflet-control-attribution"))
      .map((el) => ({ el, r: el.getBoundingClientRect() }))
      .filter(({ el, r }) => r.height < 44 && !(el.closest(".ct-status") || el.closest(".ct-faq-item")))
      .map(({ el, r }) => `${el.tagName}.${el.className}:${Math.round(r.height)}`),
  );
  const primary = await page.locator(".ct-head .aa-btn").evaluate((el) => el.getBoundingClientRect().height);
  const inputFont = await page.locator("#pesan input[autocomplete=name]").evaluate((el) => getComputedStyle(el).fontSize);
  const hidden = await page.evaluate(() =>
    [...document.querySelectorAll("[data-enter] .ct-facts > div, [data-enter] .ct-stagger > *")].filter((el) => getComputedStyle(el).opacity === "0").length,
  );
  check(`K18 360 ${motion}: tanpa gulir samping`, sw === 360, `scrollWidth ${sw}`);
  check(`K18 360 ${motion}: target sentuh 44, tombol utama 52, input 16 px`, small.length === 0 && primary >= 52 && inputFont === "16px", `${small.join(", ") || "-"}; tombol ${primary}; input ${inputFont}`);
  if (motion === "reduce") check("K18 reduced motion: tanpa keadaan tersembunyi", hidden === 0, `${hidden} tersembunyi`);
  if (shots && motion === "no-preference") {
    await page.evaluate(async () => {
      for (let y = 0; y < document.body.scrollHeight; y += 300) {
        window.scrollTo(0, y);
        await new Promise((r) => setTimeout(r, 120));
      }
      window.scrollTo(0, 0);
    });
    await page.waitForTimeout(1500);
    await page.screenshot({ path: ".screenshots/f06/kontak-360.png", fullPage: true });
  }
  await context.close();
}

await browser.close();
const failed = results.filter((r) => !r.ok);
console.log("| Hasil | Cek | Rincian |\n| --- | --- | --- |");
for (const r of results) console.log(`| ${r.ok ? "ok" : "gagal"} | ${r.id} | ${r.detail.replace(/\|/g, "/")} |`);
console.log(`\n${results.length - failed.length} ok, ${failed.length} gagal`);
process.exit(failed.length ? 1 : 0);
