#!/usr/bin/env node
/**
 * Makes one image for a design asset (references/frontend/asset-tools.md): local generation first,
 * the cloud only with Ferdi's approval, and an asset request when neither can make it.
 *
 *   node .workbench/skills/creative-mode/scripts/generate-image.mjs --prompt "<object, light, mood>" --out public/images/scene.png
 *        [--width 1536] [--height 864] [--seed 42] [--steps 8] [--dry-run]
 * Then upscale it to twice the size it is shown at: image-tools.mjs upscale (references/frontend/asset-tools.md, HD by default).
 *        [--cloud --model <muapi endpoint> --approval "<Ferdi's OK: date and batch>"]
 *
 * Local: stable-diffusion.cpp with Z-Image-Turbo (Apache-2.0), set up once per machine with
 * scripts/setup-local-image.mjs in the workbench; found in WORKBENCH_AI_DIR or ~/Tools/workbench-ai.
 * Cloud: the Muapi API (as called by open-generative-ai, MIT); the key only in MUAPI_API_KEY, never
 * in the repository. Untested until its first approved run: check the model's page on muapi.ai first.
 * Every image gets <out>.json with its provenance for docs/design/asset-manifest.md.
 * Exit codes: 0 made, 2 invalid input or missing approval, 3 nothing could make it (write an asset request).
 */
import { existsSync, mkdirSync, writeFileSync } from 'node:fs';
import { homedir } from 'node:os';
import { dirname, join, resolve } from 'node:path';
import { spawnSync } from 'node:child_process';

export const LOCAL_MODEL = {
  name: 'Z-Image-Turbo Q4_K (stable-diffusion.cpp)',
  license: 'Apache-2.0 (models), MIT (stable-diffusion.cpp)',
  files: { diffusion: 'models/z_image_turbo-Q4_K.gguf', llm: 'models/Qwen3-4B-Instruct-2507-Q4_K_M.gguf', vae: 'models/ae.safetensors' },
};
const MUAPI = 'https://api.muapi.ai/api/v1';
const DONE = new Set(['completed', 'succeeded', 'success']);
const FAILED = new Set(['failed', 'error', 'cancelled', 'canceled']);

/** Where the local generator lives, and what is missing. */
export function findLocal({ env = process.env, home = homedir(), platform = process.platform, exists = existsSync } = {}) {
  const dir = env.WORKBENCH_AI_DIR || join(home, 'Tools', 'workbench-ai');
  const cli = join(dir, 'sd-cpp', platform === 'win32' ? 'sd-cli.exe' : 'sd-cli');
  const models = Object.fromEntries(Object.entries(LOCAL_MODEL.files).map(([k, rel]) => [k, join(dir, rel)]));
  const missing = [cli, ...Object.values(models)].filter((p) => !exists(p));
  return { dir, cli, models, ok: missing.length === 0, missing };
}

/** Arguments for sd-cli; offload and VAE tiling keep a 6 GB GPU within memory. */
export function localArgs({ models, prompt, width, height, seed, steps, out }) {
  return [
    '--diffusion-model', models.diffusion, '--llm', models.llm, '--vae', models.vae,
    '-p', prompt, '-W', String(width), '-H', String(height), '--steps', String(steps), '--cfg-scale', '1.0',
    '-s', String(seed), '--offload-to-cpu', '--vae-tiling', '-o', out,
  ];
}

const RATIOS = ['1:1', '4:3', '3:4', '3:2', '2:3', '16:9', '9:16', '4:5', '5:4', '21:9'];
export function aspectRatio(width, height) {
  const want = width / height;
  return RATIOS.reduce((best, r) => {
    const [a, b] = r.split(':').map(Number);
    return Math.abs(a / b - want) < Math.abs(best.v - want) ? { r, v: a / b } : best;
  }, { r: '1:1', v: 1 }).r;
}

export function cloudPrecheck({ key, model, approval }) {
  const errors = [];
  if (!approval || approval.trim().length < 8) errors.push('cloud generation costs money and uploads the prompt: ask Ferdi first, then pass his OK with --approval "<date and batch>"');
  if (!key) errors.push('MUAPI_API_KEY is not set (an environment variable, never a file in the repository)');
  if (!model) errors.push('--model <endpoint> is required, for example bytedance-seedream-image; check its price on muapi.ai first');
  return errors;
}

export function cloudRequest({ model, prompt, width, height, seed }) {
  return { url: `${MUAPI}/${model}`, body: { prompt, aspect_ratio: aspectRatio(width, height), image_url: null, ...(seed >= 0 ? { seed } : {}) } };
}

async function cloudGenerate(opts, key) {
  const { url, body } = cloudRequest(opts);
  const headers = { 'Content-Type': 'application/json', 'x-api-key': key };
  const submit = await fetch(url, { method: 'POST', headers, body: JSON.stringify(body) });
  if (!submit.ok) throw new Error(`submit ${submit.status}: ${(await submit.text()).slice(0, 200)}`);
  let result = await submit.json();
  const id = result.request_id || result.id;
  for (let i = 0; id && !DONE.has(String(result.status).toLowerCase()) && i < 120; i += 1) {
    await new Promise((r) => setTimeout(r, 2000));
    const poll = await fetch(`${MUAPI}/predictions/${id}/result`, { headers });
    if (!poll.ok && poll.status < 500) throw new Error(`poll ${poll.status}: ${(await poll.text()).slice(0, 200)}`);
    if (poll.ok) result = await poll.json();
    if (FAILED.has(String(result.status).toLowerCase())) throw new Error(`generation failed: ${result.error?.message || result.error || result.message || 'no detail'}`);
  }
  const image = result.outputs?.[0] || result.url || result.output?.url;
  if (!image) throw new Error('no image in the result');
  const file = await fetch(image);
  if (!file.ok) throw new Error(`download ${file.status}`);
  writeFileSync(opts.out, Buffer.from(await file.arrayBuffer()));
}

function parse(argv) {
  const get = (name, fallback) => (argv.includes(name) ? argv[argv.indexOf(name) + 1] : fallback);
  return {
    prompt: get('--prompt'),
    out: get('--out'),
    width: Number(get('--width', 1536)),
    height: Number(get('--height', 864)),
    seed: Number(get('--seed', 42)),
    steps: Number(get('--steps', 8)),
    cloud: argv.includes('--cloud'),
    model: get('--model'),
    approval: get('--approval'),
    dryRun: argv.includes('--dry-run'),
  };
}

if (process.argv[1] && process.argv[1].endsWith('generate-image.mjs')) {
  const opts = parse(process.argv.slice(2));
  if (!opts.prompt || !opts.out || !(opts.width % 16 === 0 && opts.height % 16 === 0)) {
    console.error('usage: generate-image.mjs --prompt "<text>" --out <file.png> [--width 1536] [--height 864] (sizes in multiples of 16)');
    process.exit(2);
  }
  opts.out = resolve(opts.out);
  mkdirSync(dirname(opts.out), { recursive: true });
  const provenance = { prompt: opts.prompt, width: opts.width, height: opts.height, seed: opts.seed, made: new Date().toISOString() };

  if (opts.cloud) {
    const key = process.env.MUAPI_API_KEY;
    const errors = cloudPrecheck({ key, model: opts.model, approval: opts.approval });
    if (errors.length) {
      console.error(errors.map((e) => `- ${e}`).join('\n'));
      process.exit(2);
    }
    if (opts.dryRun) {
      console.log(JSON.stringify(cloudRequest(opts), null, 2));
      process.exit(0);
    }
    try {
      await cloudGenerate(opts, key);
    } catch (err) {
      console.error(`cloud generation failed: ${err.message}\nNext: write an asset request for Ferdi (templates/asset-request.md).`);
      process.exit(3);
    }
    writeFileSync(`${opts.out}.json`, `${JSON.stringify({ ...provenance, tool: `muapi ${opts.model}`, license: 'per the model terms on muapi.ai; record them in the asset manifest', approval: opts.approval }, null, 2)}\n`);
    console.log(`made (cloud): ${opts.out}`);
    process.exit(0);
  }

  const local = findLocal();
  if (!local.ok) {
    console.error(`local generation is not set up; missing:\n${local.missing.map((m) => `  ${m}`).join('\n')}\nSet it up once with: node <workbench>/scripts/setup-local-image.mjs\nOtherwise ask Ferdi for the cloud (--cloud) or write an asset request (templates/asset-request.md).`);
    process.exit(3);
  }
  const args = localArgs({ ...opts, models: local.models });
  if (opts.dryRun) {
    console.log([local.cli, ...args].join(' '));
    process.exit(0);
  }
  const started = Date.now();
  const run = spawnSync(local.cli, args, { stdio: ['ignore', 'ignore', 'pipe'], encoding: 'utf8' });
  if (run.status !== 0 || !existsSync(opts.out)) {
    console.error(`local generation failed (exit ${run.status}): ${(run.stderr || '').split('\n').filter(Boolean).slice(-3).join(' | ')}\nNext: ask Ferdi for the cloud (--cloud) or write an asset request.`);
    process.exit(3);
  }
  const seconds = Math.round((Date.now() - started) / 1000);
  writeFileSync(`${opts.out}.json`, `${JSON.stringify({ ...provenance, tool: LOCAL_MODEL.name, license: LOCAL_MODEL.license, steps: opts.steps, seconds }, null, 2)}\n`);
  console.log(`made (local, ${seconds} s): ${opts.out}`);
}
