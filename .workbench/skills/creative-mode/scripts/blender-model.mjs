#!/usr/bin/env node
/**
 * Makes 3D assets with Blender, headless (references/frontend/asset-tools.md, section Blender): a GLB for
 * three.js, a still (a transparent PNG or WebP with its contact shadow), a seamless video loop with its
 * poster, a contact sheet of four views for the visual inspection, and a sequence: a subject move (a turn, a
 * camera push, an assembly) as numbered frames for a canvas scrubbed by scroll (scroll-journey.md, Techniques).
 *
 *   node .workbench/skills/creative-mode/scripts/blender-model.mjs <template.py> [--glb f.glb] [--still f.png]
 *        [--preview f.png] [--video f.webm] [--video f.mp4] [--poster f.webp] [--sequence <folder>]
 *
 * The sequence mode takes FRAMES (24), MOVE (turn, push, assembly), FRAME_SIZE or FRAME_WIDTH and FRAME_HEIGHT
 * (1280), and per move TURN (360), PUSH_FROM and PUSH_TO (1.6 to 1.0), or EXPLODE (0.6), as environment variables
 * like every other parameter; then image-tools.mjs frames <folder> packs the frames for the web.
 *
 * Templates next to this file (blender/): turned, shell, dress, loop, with the shared studio module
 * wb_studio.py. Their parameters are environment variables and go into the provenance file next to every
 * output (<file>.json), with an empty inspection that the agent fills after looking at the contact sheet;
 * check-glb.mjs fails a model whose inspection is missing. Blender (GPL-2.0-or-later, a tool on the machine,
 * never shipped) is found in BLENDER_PATH, under ~/Tools/blender (scripts/setup-blender.mjs), under Program
 * Files on Windows, in /Applications on macOS, or as blender on PATH.
 * Exit codes: 0 made, 2 invalid input, 3 Blender not found or the run failed.
 */
import { copyFileSync, cpSync, existsSync, mkdirSync, mkdtempSync, readFileSync, readdirSync, rmSync, statSync, writeFileSync } from 'node:fs';
import { homedir, tmpdir } from 'node:os';
import { basename, dirname, join, resolve, win32, posix } from 'node:path';
import { spawnSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';
import { templateParams } from './freecad-model.mjs';

const HERE = dirname(fileURLToPath(import.meta.url));
export const TEMPLATES = join(HERE, 'blender');

const which = (name) => {
  const r = spawnSync(process.platform === 'win32' ? 'where' : 'which', [name], { encoding: 'utf8' });
  return r.status === 0 ? r.stdout.split(/\r?\n/)[0].trim() : null;
};
const list = (dir) => {
  try {
    return readdirSync(dir);
  } catch {
    return [];
  }
};
const newestFirst = (names) => [...names].sort((a, b) => b.localeCompare(a, 'en', { numeric: true }));

/** The blender executable: BLENDER_PATH, the portable build of setup-blender, an installed build, or PATH. */
export function findBlender({ env = process.env, platform = process.platform, home = homedir(), exists = existsSync, listDir = list, lookup = which } = {}) {
  if (env.BLENDER_PATH && exists(env.BLENDER_PATH)) return env.BLENDER_PATH;
  const path = platform === 'win32' ? win32 : posix;
  const exe = platform === 'win32' ? 'blender.exe' : 'blender';
  const portable = env.BLENDER_DIR || path.join(home, 'Tools', 'blender');
  for (const dir of newestFirst(listDir(portable).filter((d) => /^blender-\d/i.test(d)))) {
    const candidate = path.join(portable, dir, exe);
    if (exists(candidate)) return candidate;
  }
  if (platform === 'win32') {
    for (const root of [env.ProgramFiles || 'C:\\Program Files', env['ProgramFiles(x86)']].filter(Boolean)) {
      const foundation = win32.join(root, 'Blender Foundation');
      for (const dir of newestFirst(listDir(foundation).filter((d) => /^Blender/i.test(d)))) {
        const candidate = win32.join(foundation, dir, 'blender.exe');
        if (exists(candidate)) return candidate;
      }
    }
  }
  if (platform === 'darwin' && exists('/Applications/Blender.app/Contents/MacOS/Blender')) return '/Applications/Blender.app/Contents/MacOS/Blender';
  return lookup('blender');
}

/** The output flags of the command line, as absolute paths per kind. */
export function parseOutputs(argv) {
  const out = { glb: [], still: [], preview: [], video: [], poster: [], sequence: [] };
  for (let i = 0; i < argv.length; i++) {
    const kind = argv[i].startsWith('--') ? argv[i].slice(2) : null;
    if (kind && kind in out && argv[i + 1]) out[kind].push(resolve(argv[++i]));
  }
  return out;
}

// A sequence is a folder: its last segment has no extension.
const PATTERNS = { glb: /\.glb$/i, still: /\.(png|webp|jpe?g)$/i, preview: /\.png$/i, video: /\.(webm|mp4)$/i, poster: /\.(png|webp|jpe?g)$/i, sequence: /(^|[\\/])[^\\/.]+[\\/]?$/ };

/** The frames a sequence run wrote, in order. */
export function sequenceFrames(folder, listDir = list) {
  return listDir(folder).filter((f) => /^frame-\d{4}\.png$/.test(f)).sort();
}

/** Bytes of an output: a file, or every frame of a sequence folder. */
const bytes = (kind, file) => (kind === 'sequence' ? sequenceFrames(file).reduce((n, f) => n + statSync(join(file, f)).size, 0) : statSync(file).size);

/** What a reviewer checks on the contact sheet before the asset goes on a page (asset-tools.md, Visual inspection). */
export const INSPECTION_CHECKLIST = [
  'Silhouette: the details that make the object read as itself (rim, neck, seams, buttons), not a primitive',
  'Material: metal reflects its surroundings, glass refracts, paint and plastic have a coat or a soft sheen',
  'Light: long soft highlights along the form, no blown or flat areas',
  'Grounding: a contact shadow under the object',
  'Surface: a label, a screen, or a texture where the real object has one, sharp at the size it is shown',
  'Color: the palette, hues that sit together, with tints and shades',
];

if (process.argv[1] && process.argv[1].endsWith('blender-model.mjs')) {
  const argv = process.argv.slice(2);
  const template = argv[0] && !argv[0].startsWith('--') ? resolve(argv[0]) : null;
  const outputs = parseOutputs(argv.slice(1));
  const all = Object.entries(outputs).flatMap(([kind, files]) => files.map((file) => ({ kind, file })));
  const wrong = all.find(({ kind, file }) => !PATTERNS[kind].test(file));
  if (!template || !existsSync(template) || all.length === 0 || wrong) {
    console.error('usage: blender-model.mjs <template.py> [--glb f.glb] [--still f.png|webp] [--preview f.png] [--video f.webm|mp4] [--poster f.png|webp] [--sequence <folder>]');
    if (wrong) console.error(`--${wrong.kind} does not take ${basename(wrong.file)}`);
    process.exit(2);
  }
  const blender = findBlender();
  if (!blender) {
    console.error('Blender not found. Run node <workbench>/scripts/setup-blender.mjs (with Ferdi\'s OK), set BLENDER_PATH, or use FreeCAD or another step of "When there is no 3D model" (references/frontend/creative-visuals.md).');
    process.exit(3);
  }
  for (const { kind, file } of all) mkdirSync(kind === 'sequence' ? file : dirname(file), { recursive: true });
  // Run a copy, next to a copy of the studio module, so nothing lands in the skill folder or the project.
  const work = mkdtempSync(join(tmpdir(), 'blender-'));
  cpSync(TEMPLATES, work, { recursive: true });
  const script = join(work, basename(template));
  if (resolve(dirname(template)) !== resolve(TEMPLATES)) copyFileSync(template, script);
  const meta = join(work, 'meta.json');
  const started = Date.now();
  const run = spawnSync(blender, ['-b', '--factory-startup', '-noaudio', '--python-exit-code', '1', '--python', script], {
    env: {
      ...process.env,
      OUT_GLB: outputs.glb.join(';'),
      OUT_STILL: outputs.still.join(';'),
      OUT_PREVIEW: outputs.preview.join(';'),
      OUT_VIDEO: outputs.video.join(';'),
      OUT_POSTER: outputs.poster.join(';'),
      OUT_SEQUENCE: outputs.sequence.join(';'),
      OUT_META: meta,
    },
    encoding: 'utf8',
    maxBuffer: 256 * 1024 * 1024,
  });
  const info = existsSync(meta) ? JSON.parse(readFileSync(meta, 'utf8')) : {};
  rmSync(work, { recursive: true, force: true });
  const missing = all.filter(({ kind, file }) => !existsSync(file) || (kind === 'sequence' ? sequenceFrames(file).length === 0 : statSync(file).size === 0));
  if (run.status !== 0 || missing.length > 0) {
    const tail = `${run.stdout || ''}${run.stderr || ''}`.split('\n').filter((l) => l.trim() && !/^\s*\d{2}:\d{2}\.\d{3}\s/.test(l)).slice(-12).join('\n');
    console.error(`Blender failed (exit ${run.status})${missing.length ? `; missing: ${missing.map((m) => basename(m.file)).join(', ')}` : ''}:\n${tail}`);
    process.exit(3);
  }
  const small = outputs.glb.find((file) => statSync(file).size < 1024);
  if (small) {
    console.error(`${basename(small)} holds no mesh (${statSync(small).size} bytes).`);
    process.exit(3);
  }
  const source = [readFileSync(template, 'utf8'), readFileSync(join(TEMPLATES, 'wb_studio.py'), 'utf8')].join('\n');
  const seconds = Math.round((Date.now() - started) / 1000);
  const record = {
    tool: `Blender ${info.blender || ''} (headless)`.replace('  ', ' '),
    template: basename(template),
    script: template,
    params: templateParams(source),
    outputs: all.map(({ kind, file }) => ({ kind, file, kb: Math.round(bytes(kind, file) / 1024), ...(kind === 'sequence' ? { frames: sequenceFrames(file).length } : {}) })),
    made: new Date().toISOString(),
    seconds,
    ...info,
  };
  const inspected = outputs.glb.length + outputs.still.length > 0;
  for (const { kind, file } of all) {
    if (kind === 'preview') continue;
    const inspection = ['glb', 'still'].includes(kind)
      ? { inspection: { preview: outputs.preview[0] ?? null, verdict: null, by: null, notes: null, checklist: INSPECTION_CHECKLIST } }
      : {};
    // A sequence keeps its record inside its folder, so the folder moves as one piece.
    writeFileSync(kind === 'sequence' ? join(file, 'sequence.json') : `${file}.json`, `${JSON.stringify({ ...record, ...inspection }, null, 2)}\n`);
  }
  for (const { kind, file } of all) console.log(`made: ${file} (${kind}${kind === 'sequence' ? `, ${sequenceFrames(file).length} frames` : ''}, ${Math.round(bytes(kind, file) / 1024)} KB)`);
  if (outputs.sequence.length) console.log(`Pack the frames for the web: node ${join(HERE, 'image-tools.mjs')} frames <folder> --out <public folder>`);
  console.log(`${seconds} s.${inspected ? ' Look at the contact sheet, then fill "inspection" in the provenance file (references/frontend/asset-tools.md, Visual inspection); check-glb.mjs fails a model without it.' : ''}`);
}
