#!/usr/bin/env node
/**
 * Builds a hard-surface 3D model with FreeCAD, headless, and exports it as GLB for three.js or
 * <model-viewer> (references/frontend/asset-tools.md).
 *
 *   node .workbench/skills/creative-mode/scripts/freecad-model.mjs <model.py> --out public/models/<name>.glb
 *
 * The model script builds Part shapes and exports them with Import.export([...], os.environ["OUT_FILE"]);
 * ImportGui does not load without the GUI. Templates next to this file (freecad/): ribbed-arch, pedestal,
 * revolve, rounded-shell, ring; their parameters are environment variables and go into the provenance file.
 * FreeCAD (LGPL-2.1, a tool on the machine, never shipped) is found in FREECAD_CMD, under Program Files
 * on Windows, in /Applications on macOS, or as freecadcmd on PATH.
 * Exit codes: 0 made, 2 invalid input, 3 FreeCAD not found or the export failed.
 */
import { copyFileSync, existsSync, mkdirSync, mkdtempSync, readFileSync, readdirSync, rmSync, statSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { basename, dirname, join, resolve, win32 } from 'node:path';
import { spawnSync } from 'node:child_process';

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

/** The freecadcmd executable, newest install first on Windows. */
export function findFreecad({ env = process.env, platform = process.platform, exists = existsSync, listDir = list, lookup = which } = {}) {
  if (env.FREECAD_CMD && exists(env.FREECAD_CMD)) return env.FREECAD_CMD;
  if (platform === 'win32') {
    for (const root of [env.ProgramFiles || 'C:\\Program Files', env['ProgramFiles(x86)']].filter(Boolean)) {
      const installs = listDir(root).filter((d) => /^FreeCAD/i.test(d)).sort().reverse();
      for (const dir of installs) {
        const cmd = win32.join(root, dir, 'bin', 'freecadcmd.exe');
        if (exists(cmd)) return cmd;
      }
    }
  }
  if (platform === 'darwin' && exists('/Applications/FreeCAD.app/Contents/Resources/bin/freecadcmd')) return '/Applications/FreeCAD.app/Contents/Resources/bin/freecadcmd';
  return lookup('freecadcmd') || lookup('FreeCADCmd');
}

/**
 * The parameters a model script reads that are set now, for the provenance file: `os.environ.get("NAME", ...)`
 * in the FreeCAD templates, `param("NAME", ...)` (also `param_int`, `param_float`) in the Blender ones.
 */
export function templateParams(source, env = process.env) {
  const pattern = /(?:os\.environ\.get|\bparam(?:_int|_float)?)\(\s*["']([A-Z][A-Z0-9_]*)["']/g;
  const names = [...new Set([...source.matchAll(pattern)].map((m) => m[1]))].filter((name) => !name.startsWith('OUT_'));
  return Object.fromEntries(names.filter((name) => env[name] !== undefined).map((name) => [name, env[name]]));
}

if (process.argv[1] && process.argv[1].endsWith('freecad-model.mjs')) {
  const argv = process.argv.slice(2);
  const script = argv[0];
  const out = argv.includes('--out') ? resolve(argv[argv.indexOf('--out') + 1]) : null;
  if (!script || !existsSync(script) || !out || !/\.(glb|gltf|stl|obj|step)$/i.test(out)) {
    console.error('usage: freecad-model.mjs <model.py> --out <file.glb>');
    process.exit(2);
  }
  const cmd = findFreecad();
  if (!cmd) {
    console.error('FreeCAD not found. Set FREECAD_CMD to freecadcmd, install FreeCAD, or use another step of "When there is no 3D model" (references/frontend/creative-visuals.md).');
    process.exit(3);
  }
  mkdirSync(dirname(out), { recursive: true });
  const started = Date.now();
  // FreeCAD imports the script as a module and leaves __pycache__ beside it, ignoring PYTHONDONTWRITEBYTECODE:
  // run a copy from a temporary folder so the skill folder and the project stay clean.
  const work = mkdtempSync(join(tmpdir(), 'freecad-'));
  const copy = join(work, basename(script));
  copyFileSync(script, copy);
  const run = spawnSync(cmd, [copy], { env: { ...process.env, OUT_FILE: out, OUT_DIR: dirname(out) }, encoding: 'utf8' });
  rmSync(work, { recursive: true, force: true });
  if (run.status !== 0 || !existsSync(out) || statSync(out).size === 0) {
    console.error(`FreeCAD export failed (exit ${run.status}):\n${`${run.stdout || ''}${run.stderr || ''}`.split('\n').filter(Boolean).slice(-6).join('\n')}`);
    process.exit(3);
  }
  if (statSync(out).size < 1024) {
    console.error(`The export holds no mesh (${statSync(out).size} bytes): call shape.tessellate(<deflection>) before Import.export; without the GUI nothing triangulates the shape.`);
    process.exit(3);
  }
  const kb = Math.round(statSync(out).size / 1024);
  const params = templateParams(readFileSync(script, 'utf8'));
  writeFileSync(`${out}.json`, `${JSON.stringify({ tool: 'FreeCAD (headless)', script: resolve(script), params, made: new Date().toISOString(), kb, seconds: Math.round((Date.now() - started) / 1000) }, null, 2)}\n`);
  console.log(`made: ${out} (${kb} KB). Compress before shipping, and load it with the decoder its compression needs (references/frontend/asset-tools.md, "From model to page").`);
}
