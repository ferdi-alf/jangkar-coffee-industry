#!/usr/bin/env node
/**
 * Storyboard of a page: screenshots at evenly spaced scroll positions and at the start of every content section,
 * composed into one contact sheet with the scroll position under each frame. After Ferdi chooses a direction, the
 * chosen slice is captured at desktop and phone width, so the whole page and its journey are on record, not only the
 * hero (skills/design-direction/SKILL.md, step 13; ADR-0063).
 *
 *   node .workbench/skills/visual-qa/scripts/storyboard.mjs --url http://localhost:3000/arah/a --width 1440 --height 900
 *     [--frames 8] [--out docs/design/slices/storyboard-arah-a-1440] [--columns 4] [--thumb 480] [--settle 600]
 *     [--reduced] [--fast] [--channel chrome] [--playwright <module>]
 *
 * --url takes http(s), file://, or a path to a local HTML file. Playwright comes from the current folder, as for
 * check-layout.mjs. Writes sheet.png, frame-01.png and up, and storyboard.json (every frame: its scroll position,
 * the share of the page, the section that starts there, `fill`, and `rest`) into --out. Exit codes: 0 made, 2 invalid input.
 *
 * Content share: just before each screenshot the visible content (text, images, video, canvas, svg, and background
 * images; aria-hidden parts, invisible parts, and one backdrop that covers 90% of the screen are left out) is laid on a
 * 48 x 27 grid, and `fill` is the share of cells it covers (0 to 1). `rest` is true when the center of the screen sits
 * inside a section marked data-rest, a pause on purpose. A frame with a fill under 15% and no rest is listed in
 * `warnings` ("frame N: isi NN% dari layar (di bawah 15%)"), and the sheet captions every frame with "isi NN%".
 * The warnings never change the exit code: they are for the gate, not a verdict.
 *
 * --fast captures the frames as a fast reader meets them: wheel bursts (up to 3 screens every 50 ms) from the previous frame
 * until the target is reached or passed (at most 10 s, a scroll lock may hold the page: the frame shows where it is),
 * then a fixed 250 ms and the screenshot, without waiting for the animations. The record gains `fast: true`.
 */
import { existsSync, mkdirSync, writeFileSync } from 'node:fs';
import { join, resolve } from 'node:path';
import { pathToFileURL } from 'node:url';
import { launchBrowser, loadPlaywright } from './check-layout.mjs';

/**
 * The scroll positions to capture: `frames` evenly spaced from the top to the bottom, and the start of every
 * section, sorted; a section start within `merge` px of an even position replaces it, so no two frames repeat.
 */
export function positions({ scrollHeight, viewport, frames = 8, sections = [], merge = 0.15 }) {
  const max = Math.max(0, scrollHeight - viewport);
  const even = frames <= 1 || max === 0 ? [0] : Array.from({ length: frames }, (_, i) => Math.round((max * i) / (frames - 1)));
  const starts = sections.map((s) => ({ y: Math.min(max, Math.max(0, Math.round(s.top))), section: s.id })).filter((s, i, all) => all.findIndex((o) => o.y === s.y) === i);
  const near = viewport * merge;
  const kept = even.filter((y) => !starts.some((s) => Math.abs(s.y - y) < near)).map((y) => ({ y, section: null }));
  return [...kept, ...starts]
    .sort((a, b) => a.y - b.y)
    .map((p) => ({ ...p, share: max ? Math.round((p.y / max) * 100) : 0 }));
}

/**
 * The share (0 to 1) of grid cells whose center lies inside at least one rect. Rects are { left, top, right, bottom }
 * in viewport pixels; overlapping rects count a cell once.
 */
export function fillShare(rects, viewport, grid = { columns: 48, rows: 27 }) {
  const { columns, rows } = grid;
  if (!(viewport.width > 0) || !(viewport.height > 0) || !rects.length) return 0;
  let covered = 0;
  for (let r = 0; r < rows; r += 1) {
    const y = ((r + 0.5) * viewport.height) / rows;
    for (let c = 0; c < columns; c += 1) {
      const x = ((c + 0.5) * viewport.width) / columns;
      if (rects.some((k) => x >= k.left && x < k.right && y >= k.top && y < k.bottom)) covered += 1;
    }
  }
  return covered / (columns * rows);
}

/**
 * Runs in the page: the rects of the visible content that intersect the viewport, and whether the center of the screen
 * sits inside a section marked data-rest.
 */
export function collectContent() {
  const vw = innerWidth;
  const vh = innerHeight;
  const skipped = 'script, style, noscript, [aria-hidden="true"]';
  const shown = (el) => {
    let opacity = 1;
    for (let n = el; n; n = n.parentElement) {
      const cs = getComputedStyle(n);
      if (cs.display === 'none') return false;
      opacity *= Number(cs.opacity);
    }
    return opacity >= 0.1 && getComputedStyle(el).visibility !== 'hidden';
  };
  const inView = (r) => r.width > 0 && r.height > 0 && r.right > 0 && r.left < vw && r.bottom > 0 && r.top < vh;
  const rects = [];
  const take = (r) => {
    if (inView(r)) rects.push({ left: r.left, top: r.top, right: r.right, bottom: r.bottom });
  };
  const walker = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT);
  for (let n = walker.nextNode(); n; n = walker.nextNode()) {
    const el = n.parentElement;
    if (!el || !n.textContent.trim() || el.closest(skipped) || !shown(el)) continue;
    const range = document.createRange();
    range.selectNodeContents(n);
    for (const r of range.getClientRects()) take(r);
  }
  for (const el of document.body.querySelectorAll('*')) {
    const media = el.matches('img, picture, video, canvas, svg') && !(el.parentElement && el.parentElement.closest('svg'));
    if (!media && !/url\(/.test(getComputedStyle(el).backgroundImage)) continue;
    if (el.closest(skipped) || !shown(el)) continue;
    const r = el.getBoundingClientRect();
    if (!inView(r)) continue;
    const w = Math.min(r.right, vw) - Math.max(r.left, 0);
    const h = Math.min(r.bottom, vh) - Math.max(r.top, 0);
    if ((w * h) / (vw * vh) >= 0.9) continue; // a full-screen backdrop is not content
    take(r);
  }
  const center = document.elementFromPoint(vw / 2, vh / 2);
  return { rects, rest: !!(center && center.closest('[data-rest]')) };
}

/** A page URL from a URL or a local file path. */
export function pageUrl(input) {
  if (/^(https?|file):/i.test(input)) return input;
  return pathToFileURL(resolve(input)).href;
}

function args(argv) {
  const out = { width: 1440, height: 900, frames: 8, settle: 600, reduced: false, fast: false };
  for (let i = 0; i < argv.length; i += 1) {
    const [key, value] = [argv[i], argv[i + 1]];
    if (key === '--url') out.url = value;
    if (key === '--width') out.width = Number(value);
    if (key === '--height') out.height = Number(value);
    if (key === '--frames') out.frames = Number(value);
    if (key === '--out') out.out = value;
    if (key === '--columns') out.columns = Number(value);
    if (key === '--thumb') out.thumb = Number(value);
    if (key === '--settle') out.settle = Number(value);
    if (key === '--channel') out.channel = value;
    if (key === '--playwright') out.playwright = value;
    if (key === '--reduced') out.reduced = true;
    if (key === '--fast') out.fast = true;
  }
  return out;
}

/** Composes the frames into one sheet in the browser's own canvas: a grid with a caption under each frame. */
async function composeSheet(browser, frames, { columns, thumb }) {
  const page = await browser.newPage();
  try {
    const data = await page.evaluate(
      async ({ frames, columns, thumb }) => {
        const load = (b64) =>
          new Promise((done, fail) => {
            const img = new Image();
            img.onload = () => done(img);
            img.onerror = fail;
            img.src = `data:image/png;base64,${b64}`;
          });
        const images = await Promise.all(frames.map((f) => load(f.png)));
        const scale = thumb / images[0].width;
        const cellH = Math.round(images[0].height * scale);
        const gap = 16;
        const caption = 28;
        const rows = Math.ceil(images.length / columns);
        const canvas = document.createElement('canvas');
        canvas.width = columns * thumb + (columns + 1) * gap;
        canvas.height = rows * (cellH + caption) + (rows + 1) * gap;
        const ctx = canvas.getContext('2d');
        ctx.fillStyle = '#16161a';
        ctx.fillRect(0, 0, canvas.width, canvas.height);
        ctx.font = '14px system-ui, sans-serif';
        ctx.textBaseline = 'middle';
        images.forEach((img, i) => {
          const x = gap + (i % columns) * (thumb + gap);
          const y = gap + Math.floor(i / columns) * (cellH + caption + gap);
          ctx.drawImage(img, x, y, thumb, cellH);
          ctx.strokeStyle = '#3a3a42';
          ctx.strokeRect(x + 0.5, y + 0.5, thumb - 1, cellH - 1);
          ctx.fillStyle = '#e8e8ec';
          const f = frames[i];
          ctx.fillText(`${i + 1}. y ${f.y} px (${f.share}%)${f.section ? ` - ${f.section}` : ''} - isi ${Math.round(f.fill * 100)}%`, x + 2, y + cellH + caption / 2);
        });
        return canvas.toDataURL('image/png').split(',')[1];
      },
      { frames, columns, thumb },
    );
    return Buffer.from(data, 'base64');
  } finally {
    await page.close();
  }
}

export async function storyboard({ url, width = 1440, height = 900, frames = 8, out, columns, thumb, settle = 600, reduced = false, fast = false, playwright, channel }) {
  const phone = width < 768;
  const cols = columns ?? (phone ? 6 : 4);
  const size = thumb ?? (phone ? 220 : 480);
  mkdirSync(out, { recursive: true });
  const browser = await launchBrowser(playwright.chromium, channel);
  try {
    const page = await browser.newPage({ viewport: { width, height }, reducedMotion: reduced ? 'reduce' : 'no-preference' });
    await page.goto(pageUrl(url), { waitUntil: 'networkidle' });
    await page.waitForTimeout(settle);
    const layout = await page.evaluate(() => ({
      scrollHeight: document.documentElement.scrollHeight,
      viewport: innerHeight,
      sections: [...document.querySelectorAll('[data-check="section"]')].map((s) => ({ id: s.id || s.getAttribute('data-journey-step') || s.getAttribute('data-form') || 'section', top: s.getBoundingClientRect().top + scrollY })),
    }));
    const plan = positions({ ...layout, frames });
    const shots = [];
    for (const [i, p] of plan.entries()) {
      if (fast) {
        // A fast reader: wheel bursts from where the last frame was, until the target is reached (or 10 s), no settling.
        await page.mouse.move(width / 2, height / 2);
        const began = Date.now();
        while (Date.now() - began < 10000) {
          const now = await page.evaluate(() => scrollY);
          if (now >= p.y - 1) break;
          await page.mouse.wheel(0, Math.min(3 * height, p.y - now)); // the last burst stops at the frame, so no two frames repeat
          await page.waitForTimeout(50);
        }
        await page.waitForTimeout(250);
      } else {
        await page.evaluate((y) => window.scrollTo({ top: y, behavior: 'instant' }), p.y);
        // Let entrances and scrubbed motion land: finite animations finish (at most 2 s), then a short pause.
        await page.evaluate(() =>
          Promise.race([
            Promise.all(document.getAnimations().filter((a) => a.effect?.getTiming?.().iterations !== Infinity).map((a) => a.finished.catch(() => {}))),
            new Promise((done) => setTimeout(done, 2000)),
          ]),
        );
        await page.waitForTimeout(settle);
      }
      const y = await page.evaluate(() => Math.round(scrollY));
      const content = await page.evaluate(collectContent);
      const fill = Math.round(fillShare(content.rects, { width, height }) * 100) / 100;
      const png = await page.screenshot();
      const file = join(out, `frame-${String(i + 1).padStart(2, '0')}.png`);
      writeFileSync(file, png);
      shots.push({ ...p, y, fill, rest: content.rest, file, png: png.toString('base64') });
    }
    await page.close();
    const sheet = join(out, 'sheet.png');
    writeFileSync(sheet, await composeSheet(browser, shots, { columns: cols, thumb: size }));
    const warnings = shots.flatMap((f, i) => (f.fill < 0.15 && !f.rest ? [`frame ${i + 1}: isi ${Math.round(f.fill * 100)}% dari layar (di bawah 15%)`] : []));
    const record = { url: pageUrl(url), width, height, reduced, ...(fast ? { fast: true } : {}), made: new Date().toISOString(), scrollHeight: layout.scrollHeight, sheet, frames: shots.map(({ png, ...rest }) => rest), warnings };
    writeFileSync(join(out, 'storyboard.json'), `${JSON.stringify(record, null, 2)}\n`);
    return record;
  } finally {
    await browser.close();
  }
}

if (process.argv[1] && process.argv[1].endsWith('storyboard.mjs')) {
  const opts = args(process.argv.slice(2));
  const local = opts.url && !/^(https?|file):/i.test(opts.url);
  if (!opts.url || (local && !existsSync(opts.url)) || !(opts.width > 0) || !(opts.height > 0) || !(opts.frames > 0)) {
    console.error('usage: node storyboard.mjs --url <url|file.html> [--width 1440] [--height 900] [--frames 8] [--out <folder>] [--columns 4] [--thumb 480] [--settle 600] [--reduced] [--fast] [--channel chrome]');
    process.exit(2);
  }
  const out = resolve(opts.out ?? join('.screenshots', `storyboard-${opts.width}`));
  const record = await storyboard({ ...opts, out, playwright: loadPlaywright(opts.playwright) });
  console.log(`storyboard: ${record.frames.length} frames at ${opts.width} x ${opts.height}, sheet ${record.sheet}`);
  for (const f of record.frames) console.log(`  ${f.file}: y ${f.y} px (${f.share}%)${f.section ? `, ${f.section}` : ''}, isi ${Math.round(f.fill * 100)}%${f.rest ? ', jeda' : ''}`);
  for (const w of record.warnings) console.log(`  peringatan: ${w}`);
}
