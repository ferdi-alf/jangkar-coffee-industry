#!/usr/bin/env node
/**
 * Which local asset tools exist on this machine, and which of them actually run.
 *
 * Stage 5 of the pipeline (ADR-0063 K2) starts with this check, before any design is drawn. A page that needs a
 * generated image, a cut-out, a 3D model, or a video frame must use the tool for it; a placeholder is never the
 * fallback. When `usable` is empty the agent stops and asks Ferdi instead of faking the asset.
 *
 *   node .workbench/skills/creative-mode/scripts/asset-tools-status.mjs [--smoke] [--json docs/design/asset-tools.json]
 *
 * Without --smoke a tool is only looked up (present or absent); with it, one quick call per present tool proves it runs
 * (60 s at most each). `usable` lists the tools that are present and whose smoke is not "fail".
 * The finders are the ones of the tool scripts themselves, so the paths live in one place.
 * Exit codes: 0 at least one tool is usable, 1 none is, 2 the arguments are wrong.
 */
import { existsSync, mkdirSync, writeFileSync } from 'node:fs';
import { dirname, resolve } from 'node:path';
import { spawnSync } from 'node:child_process';
import { findBlender } from './blender-model.mjs';
import { findFreecad } from './freecad-model.mjs';
import { findLocal } from './generate-image.mjs';
import { findImageTools } from './image-tools.mjs';

export const TOOLS = ['blender', 'freecad', 'image-generator', 'cutout', 'depth', 'upscaler', 'ffmpeg'];
const SMOKE_TIMEOUT = 60_000;

/** Look a program up on PATH: `where` on Windows, `which` elsewhere. */
export const lookup = (name, { platform = process.platform } = {}) => {
  const r = spawnSync(platform === 'win32' ? 'where' : 'which', [name], { encoding: 'utf8' });
  return r.status === 0 ? r.stdout.split(/\r?\n/)[0].trim() || null : null;
};

/** Run a program with a timeout; never throws. `error` is set when it could not start (ENOENT) or timed out. */
export function run(cmd, args = [], { timeout = SMOKE_TIMEOUT } = {}) {
  const r = spawnSync(cmd, args, { encoding: 'utf8', timeout, windowsHide: true });
  return { status: r.status, stdout: r.stdout || '', stderr: r.stderr || '', error: r.error ? r.error.code || r.error.message : null };
}

/** The real finders of this machine. Tests pass fakes. */
export const realFinders = () => ({
  blender: () => findBlender(),
  freecad: () => findFreecad(),
  local: () => findLocal(),
  imageTools: () => findImageTools(),
  ffmpeg: () => lookup('ffmpeg'),
  exists: existsSync,
});

const firstLine = (r) => `${r.stdout}${r.stderr}`.split(/\r?\n/).map((l) => l.trim()).find(Boolean) || '';
const versionIn = (text) => (text.match(/\d+\.\d+(?:\.\d+)?/) || [''])[0];
const entry = (present, path = null) => ({ present, path, version: '', smoke: 'skipped', note: '' });
const tail = (r) => (r.error ? `tidak bisa dijalankan (${r.error})` : `keluar ${r.status}: ${firstLine(r).slice(0, 120)}`);

/**
 * The status of every tool. `finders` and `run` are injected; `smoke` turns the quick calls on.
 * What "smoke ok" means per tool:
 *  - blender: `blender --version` exits 0 (the version is read from its first line).
 *  - freecad: `freecadcmd --version` exits 0 and prints something (FreeCAD 1.x prints "FreeCAD <version>").
 *  - image-generator: `sd-cli --help` exits 0, so the binary and its DLLs load; the model files are checked by presence.
 *  - cutout and depth: the venv Python imports onnxruntime (prints its version); the model file is checked by presence.
 *  - upscaler: the binary starts (no ENOENT or timeout; its `-h` exits non-zero by design), and the Real-ESRGAN x4plus model files exist.
 *  - ffmpeg: `ffmpeg -version` exits 0.
 */
export function status({ finders = realFinders(), run: runner = run, now = () => new Date(), smoke = false } = {}) {
  const exists = finders.exists || existsSync;
  const tools = {};
  const check = (name, tool, fn) => {
    if (smoke && tool.present) {
      const result = fn();
      tool.smoke = result.ok ? 'ok' : 'fail';
      if (result.version) tool.version = result.version;
      if (result.note) tool.note = result.note;
    }
    tools[name] = tool;
  };

  const blender = finders.blender();
  check('blender', entry(!!blender, blender || null), () => {
    const r = runner(blender, ['--version'], { timeout: SMOKE_TIMEOUT });
    const ok = !r.error && r.status === 0;
    return { ok, version: versionIn(firstLine(r)), note: ok ? '' : tail(r) };
  });

  const freecad = finders.freecad();
  check('freecad', entry(!!freecad, freecad || null), () => {
    const r = runner(freecad, ['--version'], { timeout: SMOKE_TIMEOUT });
    const out = firstLine(r);
    const ok = !r.error && r.status === 0 && !!out;
    return { ok, version: versionIn(out), note: ok ? '' : tail(r) };
  });

  const local = finders.local();
  const generator = entry(!!local.ok, local.ok ? local.cli : null);
  if (!local.ok) generator.note = `tidak lengkap: ${(local.missing || []).length} berkas hilang (setup-local-image.mjs)`;
  check('image-generator', generator, () => {
    const r = runner(local.cli, ['--help'], { timeout: SMOKE_TIMEOUT });
    const ok = !r.error && r.status === 0;
    return { ok, note: ok ? '' : tail(r) };
  });

  const tk = finders.imageTools();
  const missing = new Set(tk.missing || []);
  const pythonProbe = () => {
    const r = runner(tk.python, ['-c', 'import onnxruntime; print(onnxruntime.__version__)'], { timeout: SMOKE_TIMEOUT });
    const ok = !r.error && r.status === 0;
    return { ok, version: ok ? firstLine(r) : '', note: ok ? '' : tail(r) };
  };
  for (const name of ['cutout', 'depth']) {
    const gone = [tk.python, tk.models?.[name]].filter((p) => p && missing.has(p));
    const tool = entry(gone.length === 0, gone.length === 0 ? tk.python : null);
    if (gone.length) tool.note = `hilang: ${gone.join(', ')} (setup-image-tools.mjs)`;
    check(name, tool, pythonProbe);
  }

  const upscalerDir = tk.upscaler ? dirname(tk.upscaler) : null;
  const upscaler = entry(!!tk.upscaler, tk.upscaler || null);
  if (!tk.upscaler) upscaler.note = 'realesrgan-ncnn-vulkan tidak ada (setup-image-tools.mjs)';
  check('upscaler', upscaler, () => {
    const r = runner(tk.upscaler, ['-h'], { timeout: SMOKE_TIMEOUT });
    const modelFiles = ['realesrgan-x4plus.bin', 'realesrgan-x4plus.param'].map((f) => resolve(upscalerDir, 'models', f));
    const lost = modelFiles.filter((f) => !exists(f));
    const ok = !r.error && lost.length === 0;
    return { ok, note: ok ? '' : r.error ? tail(r) : `model hilang: ${lost.join(', ')}` };
  });

  const ffmpeg = finders.ffmpeg();
  check('ffmpeg', entry(!!ffmpeg, ffmpeg || null), () => {
    const r = runner(ffmpeg, ['-version'], { timeout: SMOKE_TIMEOUT });
    const ok = !r.error && r.status === 0;
    return { ok, version: versionIn(firstLine(r)), note: ok ? '' : tail(r) };
  });

  const ordered = Object.fromEntries(TOOLS.map((t) => [t, tools[t]]));
  const usable = TOOLS.filter((t) => ordered[t].present && ordered[t].smoke !== 'fail');
  return { version: 1, checked: now().toISOString(), smoke, tools: ordered, usable };
}

export function table(result) {
  const rows = TOOLS.map((t) => {
    const x = result.tools[t];
    return `${t.padEnd(16)}${(x.present ? 'ada' : 'tidak ada').padEnd(11)}${x.smoke.padEnd(9)}${(x.version || '-').padEnd(9)}${x.note || ''}`.trimEnd();
  });
  return [`${'alat'.padEnd(16)}${'status'.padEnd(11)}${'smoke'.padEnd(9)}${'versi'.padEnd(9)}catatan`, ...rows, '', `Dapat dipakai: ${result.usable.join(', ') || '(tidak ada)'}`].join('\n');
}

if (process.argv[1] && process.argv[1].endsWith('asset-tools-status.mjs')) {
  const argv = process.argv.slice(2);
  const known = new Set(['--smoke', '--json']);
  const jsonMissing = argv.includes('--json') && !argv[argv.indexOf('--json') + 1];
  const bad = argv.some((a) => a.startsWith('--') && !known.has(a)) || jsonMissing;
  if (bad) {
    console.error('usage: node asset-tools-status.mjs [--smoke] [--json docs/design/asset-tools.json]');
    process.exit(2);
  }
  const result = status({ smoke: argv.includes('--smoke') });
  console.log(table(result));
  if (argv.includes('--json')) {
    const out = resolve(argv[argv.indexOf('--json') + 1]);
    mkdirSync(dirname(out), { recursive: true });
    writeFileSync(out, `${JSON.stringify(result, null, 2)}\n`);
  }
  if (result.usable.length === 0) console.error('Tidak ada alat lokal yang bisa dipakai: berhenti dan tanyakan ke Ferdi (ADR-0063 K2).');
  process.exit(result.usable.length ? 0 : 1);
}
