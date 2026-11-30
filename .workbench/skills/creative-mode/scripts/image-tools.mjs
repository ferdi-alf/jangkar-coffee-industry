#!/usr/bin/env node
/**
 * Local image tools for 2.5D work (references/frontend/asset-tools.md, section Image tools): a cut-out that
 * separates a subject from its background, and a depth map for parallax from one image.
 *
 *   node .workbench/skills/creative-mode/scripts/image-tools.mjs cutout <image> --out public/images/<name>.png [--trim 24] [--matte <mask.png>]
 *   node .workbench/skills/creative-mode/scripts/image-tools.mjs depth <image> --out public/images/<name>-depth.png
 *   node .workbench/skills/creative-mode/scripts/image-tools.mjs upscale <image> --out public/images/<name>@2x.png [--width 2880 | --scale 2]
 *   node .workbench/skills/creative-mode/scripts/image-tools.mjs frames <sequence folder> --out public/sequences/<name> [--desktop 1280] [--phone 640] [--quality 80] [--alpha 100]
 *
 *   node .workbench/skills/creative-mode/scripts/image-tools.mjs grade <image> --out public/images/<name>.png [--tint <#hex> [--tint-strength 0.5]] [--duotone <#shadow>,<#light> [--duotone-strength 1]] [--rim <#hex> [--rim-width 6] [--rim-softness 4] [--rim-angle 315] [--rim-strength 0.8]] [--motion-blur <px> [--motion-angle 0] [--motion-falloff 0]]
 *
 * grade unifies a cut-out with its plate (Pillow and numpy only), in this order when combined: a tint or a duotone, a rim
 * light along the alpha edge (the cut-out needs an alpha channel; the angle is where the light comes from, clockwise from
 * up), then a directional motion blur. The canvas never changes size, so pad a cut-out that touches the edge before a blur.
 * PNG, or WebP when --out ends in .webp. At least one effect is required.
 *
 * frames packs a Blender sequence (blender-model.mjs --sequence) for a canvas scrubbed by scroll (scroll-journey.md,
 * Techniques; ScrollSequence in ui-react): every frame as WebP at the desktop width, every other frame at the phone
 * width, the first frame as the poster, and sequence.json with the count, sizes, file pattern, and bytes. It needs
 * only the Python environment with Pillow, and warns above the frame and byte budget of scroll-journey.md. --alpha sets the
 * WebP alpha quality (100, lossless, by default): a transparent render with a soft contact shadow keeps most of its bytes
 * in a noisy alpha, and --alpha 60 cuts each frame to about a third without a visible change on the edges.
 *
 * upscale runs Real-ESRGAN x4plus (BSD-3-Clause) on the GPU, then Lanczos down to the target, so a generated image
 * reaches twice its display size without looking soft (taste profile S-27). Without --width it doubles the width.
 *
 * The tools live outside every repository in WORKBENCH_AI_DIR, else ~/Tools/workbench-ai (a Python environment
 * in py/ and the models in models/), set up once with scripts/setup-image-tools.mjs and Ferdi's OK.
 * Every output gets <file>.json with the tool, the model, its license, the source, and the time.
 * Exit codes: 0 made, 2 invalid input, 3 tools missing or the run failed.
 */
import { existsSync, mkdirSync, mkdtempSync, readFileSync, rmSync, statSync, writeFileSync } from 'node:fs';
import { homedir, tmpdir } from 'node:os';
import { dirname, join, resolve } from 'node:path';
import { spawnSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';

const HERE = dirname(fileURLToPath(import.meta.url));

/** The frame sequence budget of references/frontend/scroll-journey.md (Techniques: a frame sequence on a canvas). */
export const SEQUENCE_BUDGET = { desktopFrames: 120, phoneFrames: 60, desktopBytes: 4 * 1024 * 1024, phoneBytes: 1.5 * 1024 * 1024 };

const mb = (n) => `${(n / 1024 / 1024).toFixed(2)} MB`;

/** What a packed sequence spends beyond the budget, as plain sentences; empty when it fits. */
export function sequenceWarnings(manifest, budget = SEQUENCE_BUDGET) {
  const warnings = [];
  if (manifest.count.desktop > budget.desktopFrames) warnings.push(`${manifest.count.desktop} desktop frames, budget about ${budget.desktopFrames}`);
  if (manifest.count.phone > budget.phoneFrames) warnings.push(`${manifest.count.phone} phone frames, budget about ${budget.phoneFrames}`);
  if (manifest.bytes.desktop > budget.desktopBytes) warnings.push(`desktop set ${mb(manifest.bytes.desktop)}, budget ${mb(budget.desktopBytes)}: a lower --alpha for a transparent render with a soft shadow, fewer frames, a smaller width, or a lower --quality`);
  if (manifest.bytes.phone > budget.phoneBytes) warnings.push(`phone set ${mb(manifest.bytes.phone)}, budget ${mb(budget.phoneBytes)}: a lower --alpha, a smaller --phone width, or a lower --quality`);
  return warnings;
}

/** The Python of the tools environment and the model folder, or what is missing. */
export function findImageTools({ env = process.env, platform = process.platform, home = homedir(), exists = existsSync } = {}) {
  const dir = env.WORKBENCH_AI_DIR || join(home, 'Tools', 'workbench-ai');
  const python = platform === 'win32' ? join(dir, 'py', 'Scripts', 'python.exe') : join(dir, 'py', 'bin', 'python');
  const models = { cutout: join(dir, 'models', 'birefnet-lite.onnx'), depth: join(dir, 'models', 'depth-anything-v2-small.onnx') };
  const missing = [python, ...Object.values(models)].filter((p) => !exists(p));
  // The upscaler is its own install; a machine may have the cut-out and depth tools without it.
  const upscalerExe = join(dir, 'upscale', platform === 'win32' ? 'realesrgan-ncnn-vulkan.exe' : 'realesrgan-ncnn-vulkan');
  return { ok: missing.length === 0, dir, python, models, missing, upscaler: exists(upscalerExe) ? upscalerExe : null };
}

if (process.argv[1] && process.argv[1].endsWith('image-tools.mjs')) {
  const [command, input, ...rest] = process.argv.slice(2);
  const value = (flag) => (rest.includes(flag) ? rest[rest.indexOf(flag) + 1] : undefined);
  const out = value('--out') ? resolve(value('--out')) : null;
  if (command === 'frames') {
    if (!input || !existsSync(input) || !statSync(input).isDirectory() || !out) {
      console.error('usage: image-tools.mjs frames <sequence folder> --out <folder> [--desktop 1280] [--phone 640] [--quality 80] [--alpha 100]');
      process.exit(2);
    }
    const tools = findImageTools();
    if (!existsSync(tools.python)) {
      console.error(`The Python environment of the image tools is missing (${tools.python}). With Ferdi's OK, run node <workbench>/scripts/setup-image-tools.mjs.`);
      process.exit(3);
    }
    mkdirSync(out, { recursive: true });
    const args = [join(HERE, 'image_tools.py'), 'frames', resolve(input), out];
    for (const flag of ['--desktop', '--phone', '--quality', '--alpha']) if (value(flag) !== undefined) args.push(flag, value(flag));
    const run = spawnSync(tools.python, args, { encoding: 'utf8', env: { ...process.env, PYTHONDONTWRITEBYTECODE: '1' } });
    if (run.status !== 0 || !existsSync(join(out, 'sequence.json'))) {
      console.error(`frames failed (exit ${run.status}):\n${`${run.stdout || ''}${run.stderr || ''}`.split('\n').filter(Boolean).slice(-8).join('\n')}`);
      process.exit(3);
    }
    const info = JSON.parse((run.stdout || '').trim().split('\n').pop());
    const manifest = JSON.parse(readFileSync(join(out, 'sequence.json'), 'utf8'));
    writeFileSync(join(out, 'sequence.provenance.json'), `${JSON.stringify({ tool: 'image-tools frames', source: resolve(input), made: new Date().toISOString(), seconds: info.seconds, budget: SEQUENCE_BUDGET }, null, 2)}\n`);
    console.log(`made: ${out} (desktop ${manifest.count.desktop} frames at ${manifest.size.desktop.join('x')}, ${mb(manifest.bytes.desktop)}; phone ${manifest.count.phone} at ${manifest.size.phone.join('x')}, ${mb(manifest.bytes.phone)}; poster ${Math.round(manifest.bytes.poster / 1024)} KB; total ${mb(manifest.bytes.total)}; ${info.seconds} s)`);
    for (const warning of sequenceWarnings(manifest)) console.warn(`warning: ${warning} (references/frontend/scroll-journey.md)`);
    process.exit(0);
  }
  if (command === 'grade') {
    const effectFlags = { tint: ['--tint-strength'], duotone: ['--duotone-strength'], rim: ['--rim-width', '--rim-softness', '--rim-angle', '--rim-strength'], 'motion-blur': ['--motion-angle', '--motion-falloff'] };
    const known = new Set([...Object.keys(effectFlags).map((e) => `--${e}`), ...Object.values(effectFlags).flat(), '--out']);
    const flagsGiven = rest.filter((token) => token.startsWith('--'));
    const usage = 'usage: image-tools.mjs grade <image> --out <file.png|file.webp> [--tint <#hex> [--tint-strength 0.5]] [--duotone <#shadow>,<#light> [--duotone-strength 1]] [--rim <#hex> [--rim-width 6] [--rim-softness 4] [--rim-angle 315] [--rim-strength 0.8]] [--motion-blur <px> [--motion-angle 0] [--motion-falloff 0]]';
    const problem = !input || !existsSync(input) || !out || !/\.(png|webp)$/i.test(out) ? 'an input image and --out <file.png|file.webp> are required'
      : flagsGiven.some((f) => !known.has(f)) ? `unknown flag ${flagsGiven.find((f) => !known.has(f))}`
        : !Object.keys(effectFlags).some((e) => rest.includes(`--${e}`)) ? 'at least one effect is required'
          : rest.includes('--tint') && rest.includes('--duotone') ? '--tint and --duotone cannot be combined'
            : Object.entries(effectFlags).flatMap(([e, flags]) => (rest.includes(`--${e}`) ? [] : flags.filter((f) => rest.includes(f)).map((f) => `${f} needs --${e}`)))[0];
    if (problem) {
      console.error(`${problem}\n${usage}`);
      process.exit(2);
    }
    const tools = findImageTools();
    if (!existsSync(tools.python)) {
      console.error(`The Python environment of the image tools is missing (${tools.python}). With Ferdi's OK, run node <workbench>/scripts/setup-image-tools.mjs.`);
      process.exit(3);
    }
    mkdirSync(dirname(out), { recursive: true });
    const args = [join(HERE, 'image_tools.py'), 'grade', resolve(input), out];
    for (const flag of known) if (flag !== '--out' && value(flag) !== undefined) args.push(flag, value(flag));
    const run = spawnSync(tools.python, args, { encoding: 'utf8', env: { ...process.env, PYTHONDONTWRITEBYTECODE: '1' } });
    if (run.status === 2) {
      console.error(`${(run.stderr || '').trim().split('\n').filter(Boolean).pop() || 'invalid input'}\n${usage}`);
      process.exit(2);
    }
    if (run.status !== 0 || !existsSync(out)) {
      console.error(`grade failed (exit ${run.status}):\n${`${run.stdout || ''}${run.stderr || ''}`.split('\n').filter(Boolean).slice(-8).join('\n')}`);
      process.exit(3);
    }
    const info = JSON.parse((run.stdout || '').trim().split('\n').pop());
    writeFileSync(`${out}.json`, `${JSON.stringify({ ...info, tool: 'image-tools grade', source: resolve(input), made: new Date().toISOString(), kb: Math.round(statSync(out).size / 1024) }, null, 2)}\n`);
    console.log(`made: ${out} (${info.effects.map((e) => e.effect).join(' + ')}, ${Math.round(statSync(out).size / 1024)} KB, ${info.seconds} s)`);
    process.exit(0);
  }
  if (!['cutout', 'depth', 'upscale'].includes(command) || !input || !existsSync(input) || !out || !/\.png$/i.test(out)) {
    console.error('usage: image-tools.mjs cutout|depth|upscale <image> --out <file.png> [--trim <px>] [--matte <mask.png>] [--size 518] [--width <px> | --scale 2]');
    process.exit(2);
  }
  const tools = findImageTools();
  if (!tools.ok) {
    console.error(`Image tools missing (${tools.missing.join(', ')}). With Ferdi's OK, run node <workbench>/scripts/setup-image-tools.mjs.`);
    process.exit(3);
  }
  mkdirSync(dirname(out), { recursive: true });
  let source = resolve(input);
  let upscaled = null;
  if (command === 'upscale') {
    if (!tools.upscaler) {
      console.error(`The upscaler is missing (${join(tools.dir, 'upscale')}). With Ferdi's OK, run node <workbench>/scripts/setup-image-tools.mjs.`);
      process.exit(3);
    }
    const work = mkdtempSync(join(tmpdir(), 'wb-upscale-'));
    const x4 = join(work, 'x4.png');
    const started = Date.now();
    const esr = spawnSync(tools.upscaler, ['-i', source, '-o', x4, '-n', 'realesrgan-x4plus', '-s', '4', '-f', 'png', '-m', join(dirname(tools.upscaler), 'models')], { encoding: 'utf8' });
    if (esr.status !== 0 || !existsSync(x4)) {
      console.error(`upscale failed (exit ${esr.status}):\n${`${esr.stdout || ''}${esr.stderr || ''}`.split('\n').filter(Boolean).slice(-6).join('\n')}`);
      rmSync(work, { recursive: true, force: true });
      process.exit(3);
    }
    upscaled = { work, model: 'Real-ESRGAN x4plus (realesrgan-ncnn-vulkan 20220424)', license: 'BSD-3-Clause', scale: 4, upscaleSeconds: Math.round((Date.now() - started) / 100) / 10 };
    source = x4;
  }
  const args = [join(HERE, 'image_tools.py'), command === 'upscale' ? 'resize' : command, source, out];
  if (command === 'upscale') {
    if (value('--width') !== undefined) args.push('--width', value('--width'));
    else args.push('--scale', String(Number(value('--scale') ?? 2) / 4));
  }
  for (const flag of ['--trim', '--matte', '--size']) if (value(flag) !== undefined) args.push(flag, flag === '--matte' ? resolve(value(flag)) : value(flag));
  const run = spawnSync(tools.python, args, { encoding: 'utf8', env: { ...process.env, WORKBENCH_AI_DIR: tools.dir, PYTHONDONTWRITEBYTECODE: '1' } });
  const line = (run.stdout || '').trim().split('\n').pop();
  if (run.status !== 0 || !existsSync(out)) {
    console.error(`${command} failed (exit ${run.status}):\n${`${run.stdout || ''}${run.stderr || ''}`.split('\n').filter(Boolean).slice(-8).join('\n')}`);
    process.exit(3);
  }
  const info = JSON.parse(line);
  if (upscaled) {
    rmSync(upscaled.work, { recursive: true, force: true });
    delete upscaled.work;
    // The resize read the 4x file; the source was a quarter of it.
    Object.assign(info, upscaled, { from: info.from.map((v) => Math.round(v / 4)), seconds: Math.round((upscaled.upscaleSeconds + info.seconds) * 10) / 10 });
  }
  writeFileSync(`${out}.json`, `${JSON.stringify({ ...info, tool: `image-tools ${command}`, source: resolve(input), made: new Date().toISOString(), kb: Math.round(statSync(out).size / 1024) }, null, 2)}\n`);
  console.log(`made: ${out} (${Math.round(statSync(out).size / 1024)} KB, ${info.seconds} s)`);
}
