#!/usr/bin/env node
/**
 * Particle form kit (references/frontend/particle-systems.md, section 6; build recipe in
 * skills/threejs/references/particle-forms.md): point buffers for particle forms, as files a page loads.
 * Pure Node, no dependencies, no network. Deterministic: the same arguments give byte-identical files.
 *
 *   node .workbench/skills/threejs/scripts/particle-forms.mjs <form> [<form> ...] --count <n> --out <dir> [--seed 1] [--preview]
 *   node .workbench/skills/threejs/scripts/particle-forms.mjs --from-image <png> [--name logo] --count <n> --out <dir> [--depth 0.05]
 *   node .workbench/skills/threejs/scripts/particle-forms.mjs --from-svg <svg> [--name mark] --count <n> --out <dir>
 *   node .workbench/skills/threejs/scripts/particle-forms.mjs --from-glb <glb> [--name object] --count <n> --out <dir>
 *   node .workbench/skills/threejs/scripts/particle-forms.mjs --list
 *
 * Presets and sampled sources may be mixed in one call; every form of one call has the same count and the same
 * point order, so point i of one form is the point of the same rank in every other form (a morph moves each point a
 * short way) and the first k points of any form are a uniform sample of it (a lower quality tier draws a prefix).
 *
 * Per form, into --out:
 *   <name>.bin       little-endian Float32, count * 3 values (x, y, z); the largest extent spans -1 to 1, centered, y up
 *   <name>.attr.bin  little-endian Float32, count * 3 values per point: t (0 to 1, along the form's main axis or
 *                    strand, for color), size (0.5 to 1.5, relative point size), phase (0 to 1, random, for idle motion
 *                    and morph stagger; it follows the point's place in the order, so every form of one count and seed
 *                    has the same phases and a point keeps its idle motion when the page swaps one form for another)
 *   manifest.json    one per --out folder (merged across calls): per form its kind, count, seed, files, bytes, bounds,
 *                    and parameters, plus the kit version
 * A sampled PNG is fitted by its image frame (the longer side spans -1 to 1), so a mask that fills only the left half stays
 * on the left; every other form is fitted by the bounding box of its points. t of an axis form grows with height.
 * --preview also writes <name>.preview.png (a check image, not a page asset) through the Python of the image tools
 * (skills/creative-mode/scripts/image-tools.mjs); without that Python the preview is skipped with a note.
 *
 * Exit codes: 0 made, 2 invalid input (with a usage line).
 */
import { existsSync, mkdirSync, readFileSync, statSync, writeFileSync } from 'node:fs';
import { basename, join, resolve } from 'node:path';
import { spawnSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';
import { inflateSync } from 'node:zlib';

// The preview needs the Python of the image tools; a project without the creative-mode skill still runs the kit.
let findImageTools = null;
try {
  ({ findImageTools } = await import('../../creative-mode/scripts/image-tools.mjs'));
} catch {
  findImageTools = null;
}

export const VERSION = '1.0.0';
const MAX_COUNT = 2_000_000;
const USAGE = 'usage: particle-forms.mjs <form> [<form> ...] --count <n> --out <dir> [--seed 1] [--preview]\n'
  + '       particle-forms.mjs --from-image <png> | --from-svg <svg> | --from-glb <glb> [--name <name>] [--depth 0.05] --count <n> --out <dir>\n'
  + '       particle-forms.mjs --list';

/** Invalid input: the CLI prints the message and the usage line and exits 2. */
export class InputError extends Error {}

// ---------------------------------------------------------------------------------------------------------------
// Random numbers and noise (seeded, so the same arguments give the same bytes)

export function mulberry32(seed) {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

function hashString(text) {
  let h = 0x811c9dc5;
  for (let i = 0; i < text.length; i += 1) h = Math.imul(h ^ text.charCodeAt(i), 0x01000193);
  return h >>> 0;
}

/** A seeded generator: next() in [0, 1), gauss() standard normal, trunc(limit) a normal cut at plus or minus limit. */
export function makeRng(seed) {
  const next = mulberry32(seed);
  let spare = null;
  const gauss = () => {
    if (spare !== null) {
      const value = spare;
      spare = null;
      return value;
    }
    let u = 0;
    while (u === 0) u = next();
    const radius = Math.sqrt(-2 * Math.log(u));
    const angle = 2 * Math.PI * next();
    spare = radius * Math.sin(angle);
    return radius * Math.cos(angle);
  };
  const trunc = (limit = 2.5) => {
    let g = gauss();
    while (Math.abs(g) > limit) g = gauss();
    return g;
  };
  return { next, gauss, trunc, seed: seed >>> 0 };
}

/** Smooth value noise in [-1, 1] over three dimensions. */
function makeNoise(seed) {
  const lattice = (x, y, z) => {
    let h = (Math.imul(x, 374761393) + Math.imul(y, 668265263) + Math.imul(z, 1442695041) + Math.imul(seed | 0, 1274126177)) | 0;
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    h ^= h >>> 16;
    return ((h >>> 0) / 4294967296) * 2 - 1;
  };
  const fade = (t) => t * t * (3 - 2 * t);
  const lerp = (a, b, t) => a + (b - a) * t;
  return (x, y = 0, z = 0) => {
    const x0 = Math.floor(x);
    const y0 = Math.floor(y);
    const z0 = Math.floor(z);
    const fx = fade(x - x0);
    const fy = fade(y - y0);
    const fz = fade(z - z0);
    const row = (dy, dz) => lerp(lattice(x0, y0 + dy, z0 + dz), lattice(x0 + 1, y0 + dy, z0 + dz), fx);
    return lerp(lerp(row(0, 0), row(1, 0), fy), lerp(row(0, 1), row(1, 1), fy), fz);
  };
}

/** Split `total` into integers that follow `weights` and sum to exactly `total` (largest remainder). */
function apportion(total, weights) {
  const sum = weights.reduce((a, b) => a + b, 0);
  const raw = weights.map((w) => (sum > 0 ? (total * w) / sum : 0));
  const out = raw.map(Math.floor);
  let left = total - out.reduce((a, b) => a + b, 0);
  const order = raw.map((r, i) => [r - out[i], i]).sort((a, b) => b[0] - a[0] || a[1] - b[1]);
  for (let k = 0; left > 0 && order.length > 0; k = (k + 1) % order.length, left -= 1) out[order[k][1]] += 1;
  return out;
}

const clamp = (v, lo, hi) => (v < lo ? lo : v > hi ? hi : v);

// ---------------------------------------------------------------------------------------------------------------
// The raw cloud a generator fills, and what every form goes through: fit, attributes, common point order

class Cloud {
  constructor(n) {
    this.n = n;
    this.i = 0;
    this.x = new Float64Array(n);
    this.y = new Float64Array(n);
    this.z = new Float64Array(n);
    this.t = new Float64Array(n).fill(Number.NaN);
    this.s = new Float64Array(n).fill(Number.NaN);
  }

  /** t and s are optional: t defaults to the height, s to a random size. */
  push(x, y, z, t = Number.NaN, s = Number.NaN) {
    if (this.i >= this.n) throw new Error('generator produced more points than asked');
    const i = this.i;
    this.i += 1;
    this.x[i] = x;
    this.y[i] = y;
    this.z[i] = z;
    this.t[i] = t;
    this.s[i] = s;
  }
}

/** Center the bounding box (or the given frame, for a sampled image) on the origin and scale so the largest extent spans -1 to 1. */
function fit(cloud, frame = null) {
  const { n } = cloud;
  if (n === 0) return;
  const axes = [cloud.x, cloud.y, cloud.z];
  const lo = frame ? [...frame.lo] : [Infinity, Infinity, Infinity];
  const hi = frame ? [...frame.hi] : [-Infinity, -Infinity, -Infinity];
  for (let a = 0; a < 3 && !frame; a += 1) {
    for (let i = 0; i < n; i += 1) {
      const v = axes[a][i];
      if (v < lo[a]) lo[a] = v;
      if (v > hi[a]) hi[a] = v;
    }
  }
  const extent = Math.max(hi[0] - lo[0], hi[1] - lo[1], hi[2] - lo[2]);
  const scale = extent > 1e-12 ? 2 / extent : 1;
  for (let a = 0; a < 3; a += 1) {
    const center = (lo[a] + hi[a]) / 2;
    for (let i = 0; i < n; i += 1) axes[a][i] = (axes[a][i] - center) * scale;
  }
}

/** The one permutation of a call: the same count and seed give the same order for every form. */
export function permutation(count, seed) {
  const next = mulberry32((seed >>> 0) ^ 0x5bd1e995);
  const order = new Uint32Array(count);
  for (let i = 0; i < count; i += 1) order[i] = i;
  for (let i = count - 1; i > 0; i -= 1) {
    const j = Math.floor(next() * (i + 1));
    const swap = order[i];
    order[i] = order[j];
    order[j] = swap;
  }
  return order;
}

/**
 * The common point order. Points are ranked by height and, inside each run of about sqrt(count) ranks, by the angle
 * around the y axis; then every form of the call applies the same seeded permutation to those ranks. Point i of one
 * form is therefore the point of the same rank in every other form, and the first k points are a uniform sample.
 * The phase (the third attribute) is drawn here per place in the order, from the count and the seed alone, so it is the
 * same in every form of a call. `positions` and `attrs` are Float32Arrays of count * 3 values; returns new arrays.
 */
export function orderPoints(positions, attrs, seed = 1) {
  const n = positions.length / 3;
  const ranked = Array.from({ length: n }, (_, i) => i).sort((a, b) => positions[a * 3 + 1] - positions[b * 3 + 1] || a - b);
  const run = Math.max(1, Math.round(Math.sqrt(n)));
  for (let start = 0; start < n; start += run) {
    const part = ranked.slice(start, start + run);
    const angle = (i) => Math.atan2(positions[i * 3 + 2], positions[i * 3]);
    part.sort((a, b) => angle(a) - angle(b) || a - b);
    for (let k = 0; k < part.length; k += 1) ranked[start + k] = part[k];
  }
  const order = permutation(n, seed);
  const phase = mulberry32((seed >>> 0) ^ 0x9e3779b9);
  const outPositions = new Float32Array(n * 3);
  const outAttrs = new Float32Array(n * 3);
  for (let j = 0; j < n; j += 1) {
    const from = ranked[order[j]];
    for (let c = 0; c < 3; c += 1) {
      outPositions[j * 3 + c] = positions[from * 3 + c];
      outAttrs[j * 3 + c] = attrs[from * 3 + c];
    }
    outAttrs[j * 3 + 2] = phase();
  }
  return { positions: outPositions, attrs: outAttrs };
}

/** Fit, fill in the attributes, and put the points in the common order. */
function finish(cloud, rng, seed, zJitter = 0, frame = null) {
  if (cloud.i !== cloud.n) throw new Error(`generator produced ${cloud.i} of ${cloud.n} points`);
  fit(cloud, frame);
  const n = cloud.n;
  let yMin = Infinity;
  let yMax = -Infinity;
  for (let i = 0; i < n; i += 1) {
    if (cloud.y[i] < yMin) yMin = cloud.y[i];
    if (cloud.y[i] > yMax) yMax = cloud.y[i];
  }
  const ySpan = yMax - yMin > 1e-12 ? yMax - yMin : 1;
  const positions = new Float32Array(n * 3);
  const attrs = new Float32Array(n * 3);
  for (let i = 0; i < n; i += 1) {
    const z = zJitter > 0 ? cloud.z[i] + (rng.next() * 2 - 1) * zJitter : cloud.z[i];
    positions[i * 3] = clamp(cloud.x[i], -1, 1);
    positions[i * 3 + 1] = clamp(cloud.y[i], -1, 1);
    positions[i * 3 + 2] = clamp(z, -1, 1);
    const t = Number.isNaN(cloud.t[i]) ? (cloud.y[i] - yMin) / ySpan : cloud.t[i];
    const size = Number.isNaN(cloud.s[i]) ? 0.5 + rng.next() : cloud.s[i];
    attrs[i * 3] = clamp(t, 0, 1);
    attrs[i * 3 + 1] = clamp(size, 0.5, 1.5);
    attrs[i * 3 + 2] = rng.next();
  }
  return orderPoints(positions, attrs, seed);
}

function assertCount(count) {
  if (!Number.isInteger(count) || count < 1 || count > MAX_COUNT) throw new InputError(`--count must be a whole number from 1 to ${MAX_COUNT}`);
}

function assertSeed(seed) {
  if (!Number.isInteger(seed) || seed < 0) throw new InputError('--seed must be a whole number, 0 or more');
}

// ---------------------------------------------------------------------------------------------------------------
// Presets. Each is (count, rng, params) => Cloud, with .defaults and .describe. Shapes follow
// references/frontend/particle-systems.md, section 6; the numbers are contoh defaults and can be passed to generate().

/** A hollow shell on a Fibonacci lattice, lumpy by noise, the grain fine. */
function sphere(n, rng, p) {
  const cloud = new Cloud(n);
  const noise = makeNoise(rng.seed);
  const golden = Math.PI * (3 - Math.sqrt(5));
  for (let i = 0; i < n; i += 1) {
    const y = 1 - (2 * (i + 0.5)) / n;
    const ring = Math.sqrt(Math.max(0, 1 - y * y));
    const angle = golden * i;
    const dx = Math.cos(angle) * ring;
    const dz = Math.sin(angle) * ring;
    const radius = 1 + p.lump * noise(dx * p.noiseScale, y * p.noiseScale, dz * p.noiseScale) + (rng.next() - 0.5) * p.grain;
    cloud.push(dx * radius, y * radius, dz * radius);
  }
  return cloud;
}
sphere.describe = 'a hollow shell on a Fibonacci lattice, lumpy by noise of about 5% of the radius, fine grain';
sphere.defaults = { lump: 0.05, noiseScale: 1.6, grain: 0.012 };

/** A band of points around a circle in the xz plane, ragged at the edge; rotate the Points object to face the camera. */
function ring(n, rng, p) {
  const cloud = new Cloud(n);
  const noise = makeNoise(rng.seed);
  for (let i = 0; i < n; i += 1) {
    const angle = rng.next() * 2 * Math.PI;
    const cx = Math.cos(angle);
    const cz = Math.sin(angle);
    const radius = p.radius * (1 + p.ragged * noise(cx * 2, cz * 2)) + (rng.trunc(2.5) * p.band) / 5;
    cloud.push(cx * radius, (rng.trunc(2.5) * p.thickness) / 5, cz * radius, angle / (2 * Math.PI));
  }
  return cloud;
}
ring.describe = 'a thin band of points around a circle in the xz plane (rotate it to face the camera), Gaussian across the band, ragged edge';
ring.previewPitch = 55;
ring.defaults = { radius: 1, band: 0.12, thickness: 0.03, ragged: 0.012 };

/**
 * Two strands 180 degrees apart on one vertical axis, rungs of short point rows between them at regular steps, a
 * Gaussian scatter around each strand, and a sparse halo. The column leans a little and its width varies.
 * t is the height (the position along the strands).
 */
function helix(n, rng, p) {
  const cloud = new Cloud(n);
  const [strandCount, rungCount, haloCount] = apportion(n, [p.strandShare, p.rungShare, p.haloShare]);
  const rungs = Math.max(1, Math.round(p.turns * p.rungsPerTurn));
  const radiusAt = (h) => p.radius * (1 + p.widthVary * Math.sin(h * 8.2 + 1));
  const axisX = (h) => p.lean * (2 * h - 1);
  const angleAt = (h) => 2 * Math.PI * p.turns * h;
  for (let i = 0; i < strandCount; i += 1) {
    const h = rng.next();
    const angle = angleAt(h) + (i % 2) * Math.PI;
    const r = radiusAt(h);
    cloud.push(
      axisX(h) + r * Math.cos(angle) + rng.trunc() * p.scatter,
      (h - 0.5) * p.height + rng.trunc() * p.scatter * 0.6,
      r * Math.sin(angle) + rng.trunc() * p.scatter,
      h,
      0.7 + 0.8 * rng.next(),
    );
  }
  for (let i = 0; i < rungCount; i += 1) {
    const h = (Math.floor(rng.next() * rungs) + 0.5) / rungs;
    const angle = angleAt(h);
    const along = (rng.next() * 2 - 1) * radiusAt(h);
    cloud.push(
      axisX(h) + along * Math.cos(angle) + rng.trunc() * p.scatter * 0.3,
      (h - 0.5) * p.height + rng.trunc() * p.scatter * 0.4,
      along * Math.sin(angle) + rng.trunc() * p.scatter * 0.3,
      h,
      1 + 0.5 * rng.next(),
    );
  }
  for (let i = 0; i < haloCount; i += 1) {
    const h = rng.next();
    const angle = rng.next() * 2 * Math.PI;
    const r = Math.abs(rng.trunc(2)) * p.radius * 1.5;
    cloud.push(axisX(h) + r * Math.cos(angle), (h - 0.5) * p.height, r * Math.sin(angle), h, 0.5 + 0.4 * rng.next());
  }
  return cloud;
}
helix.describe = 'a double helix: two strands 180 degrees apart, rungs, a Gaussian scatter around each strand, a sparse halo; tall, y up';
helix.defaults = { turns: 2.5, radius: 0.28, height: 2, scatter: 0.025, rungsPerTurn: 4, strandShare: 0.6, rungShare: 0.28, haloShare: 0.12, lean: 0.04, widthVary: 0.12 };

/**
 * Stacked rings of evenly spaced points on the concave curve r = rTop * (1 - y)^1.6 (y from 0 at the top rim to 1 at
 * the tip), ring spacing shrinking toward the tip, the point count per ring following its circumference so the
 * lattice stays even. Appends `n` points to `cloud`; `up` is +1 for a tip pointing down, -1 for a tip pointing up.
 */
function funnelRings(cloud, n, rng, p, { base, up, twist }) {
  if (n <= 0) return;
  const area = (2 * Math.PI * p.height) / (p.curve + 1);
  const spacing = Math.sqrt(area / n);
  const rings = Math.max(3, Math.round(p.height / (1.24 * spacing)));
  const rows = [];
  for (let k = 0; k < rings; k += 1) {
    const s = (k + 0.5) / rings;
    const y = (s - 0.38 * s * s) / 0.62;
    rows.push({ y, r: (1 - y) ** p.curve });
  }
  const counts = apportion(n, rows.map((row) => row.r));
  rows.forEach((row, k) => {
    const m = counts[k];
    for (let j = 0; j < m; j += 1) {
      const angle = ((j + 0.5 * (k % 2)) / m) * 2 * Math.PI + twist;
      const r = p.radius * row.r;
      cloud.push(
        r * Math.cos(angle) + rng.gauss() * p.jitter,
        base + up * p.height * (1 - row.y) + rng.gauss() * p.jitter,
        r * Math.sin(angle) + rng.gauss() * p.jitter,
        undefined,
        0.7 + 0.6 * row.r + 0.2 * rng.next(),
      );
    }
  });
}

/** A funnel: wide at the top, closing to a tip at the bottom (t grows with height: 0 at the tip, 1 at the rim). */
function funnel(n, rng, p) {
  const cloud = new Cloud(n);
  funnelRings(cloud, n, rng, p, { base: -p.height / 2, up: 1, twist: 0 });
  return cloud;
}
funnel.describe = 'stacked rings on the concave curve r = rTop * (1 - y)^1.6, an even lattice, ring spacing shrinking to a tip; wide at the top';
funnel.previewPitch = 20;
funnel.defaults = { radius: 1, height: 1, curve: 1.6, jitter: 0.002 };

/** Two funnels meeting at a waist, with a short bright dash of points at the waist. */
function hourglass(n, rng, p) {
  const cloud = new Cloud(n);
  const [upper, lower, waist] = apportion(n, [(1 - p.waistShare) / 2, (1 - p.waistShare) / 2, p.waistShare]);
  funnelRings(cloud, upper, rng, p, { base: 0, up: 1, twist: 0 });
  funnelRings(cloud, lower, rng, p, { base: 0, up: -1, twist: Math.PI / 7 });
  for (let i = 0; i < waist; i += 1) {
    cloud.push((rng.next() - 0.5) * p.waistWidth * p.radius, rng.gauss() * p.jitter * 3, rng.gauss() * p.jitter * 3, 0.5, 1.2 + 0.3 * rng.next());
  }
  return cloud;
}
hourglass.describe = 'two funnels meeting at a waist: lattices of stacked rings, the lower one turned a little, a bright dash at the waist';
hourglass.previewPitch = 12;
hourglass.defaults = { radius: 1, height: 0.8, curve: 1.6, jitter: 0.002, waistShare: 0.03, waistWidth: 0.1 };

const sub = (a, b) => [a[0] - b[0], a[1] - b[1], a[2] - b[2]];
const dot = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
const cross = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
const unit = (a) => {
  const length = Math.hypot(a[0], a[1], a[2]) || 1;
  return [a[0] / length, a[1] / length, a[2] / length];
};

/**
 * Several strands braided around a torus knot curve (face-on, in the xy plane, so it reads as a circle of about the
 * form's size), each point scattered a little, inside a sparse circular shell. t runs along the curve.
 */
function torusKnot(n, rng, p) {
  const cloud = new Cloud(n);
  const [strandPoints, shellPoints] = apportion(n, [1 - p.shell, p.shell]);
  const loops = p.p;
  const curveAt = (phi) => {
    const k = (p.q * phi) / loops;
    const r = 2 + Math.cos(k);
    return { c: [(r * Math.cos(phi)) / 3, (r * Math.sin(phi)) / 3, -Math.sin(k) / 3], core: [(2 * Math.cos(phi)) / 3, (2 * Math.sin(phi)) / 3, 0] };
  };
  for (let i = 0; i < strandPoints; i += 1) {
    const strand = i % p.strands;
    const u = rng.next();
    const phi = u * 2 * Math.PI * loops;
    const here = curveAt(phi);
    const ahead = curveAt(phi + 0.002);
    const tangent = unit(sub(ahead.c, here.c));
    let out = sub(here.c, here.core);
    out = unit(sub(out, tangent.map((v) => v * dot(out, tangent))));
    const side = cross(tangent, out);
    const around = (2 * Math.PI * strand) / p.strands + p.braid * phi;
    const ca = Math.cos(around) * p.tube;
    const sa = Math.sin(around) * p.tube;
    cloud.push(
      here.c[0] + out[0] * ca + side[0] * sa + rng.trunc() * p.scatter,
      here.c[1] + out[1] * ca + side[1] * sa + rng.trunc() * p.scatter,
      here.c[2] + out[2] * ca + side[2] * sa + rng.trunc() * p.scatter,
      u,
      0.6 + 0.8 * rng.next(),
    );
  }
  for (let i = 0; i < shellPoints; i += 1) {
    const angle = rng.next() * 2 * Math.PI;
    const r = p.shellRadius;
    cloud.push(r * Math.cos(angle), r * Math.sin(angle), rng.trunc() * 0.01, angle / (2 * Math.PI), 0.5 + 0.3 * rng.next());
  }
  return cloud;
}
torusKnot.describe = 'a torus knot of several braided strands with a scatter, inside a sparse circular shell; face-on in the xy plane';
torusKnot.defaults = { p: 2, q: 3, strands: 8, tube: 0.09, braid: 1.5, scatter: 0.012, shell: 0.06, shellRadius: 1.12 };

/** Rotate `v` around the unit axis `k` by `angle` (Rodrigues). */
function rotate(v, k, angle) {
  const c = Math.cos(angle);
  const s = Math.sin(angle);
  const d = dot(k, v) * (1 - c);
  const x = cross(k, v);
  return [v[0] * c + x[0] * s + k[0] * d, v[1] * c + x[1] * s + k[1] * d, v[2] * c + x[2] * s + k[2] * d];
}

/** A branching structure: every level splits into `children`, shorter, the count of points per level falling. */
function branches(rng, { start, dir, length, depth, children, spread, shrink, fall }) {
  const segments = [];
  const visit = (from, heading, len, level) => {
    const to = [from[0] + heading[0] * len, from[1] + heading[1] * len, from[2] + heading[2] * len];
    segments.push({ a: from, b: to, level });
    if (level + 1 >= depth) return;
    const turn = rng.next() * 2 * Math.PI;
    for (let c = 0; c < children; c += 1) {
      const helper = Math.abs(heading[1]) > 0.9 ? [1, 0, 0] : [0, 1, 0];
      const perpendicular = unit(cross(heading, helper));
      const axis = rotate(perpendicular, heading, turn + (2 * Math.PI * c) / children);
      visit(to, unit(rotate(heading, axis, spread * (0.75 + 0.5 * rng.next()))), len * shrink * (0.85 + 0.3 * rng.next()), level + 1);
    }
  };
  visit(start, dir, length, 0);
  const perLevel = new Map();
  for (const segment of segments) perLevel.set(segment.level, (perLevel.get(segment.level) ?? 0) + 1);
  for (const segment of segments) segment.weight = fall ** segment.level / perLevel.get(segment.level);
  return segments;
}

/** Map the bounding box of a set of segments onto a target box. */
function mapSegments(segments, box) {
  const lo = [Infinity, Infinity, Infinity];
  const hi = [-Infinity, -Infinity, -Infinity];
  for (const segment of segments) for (const end of [segment.a, segment.b]) for (let c = 0; c < 3; c += 1) {
    lo[c] = Math.min(lo[c], end[c]);
    hi[c] = Math.max(hi[c], end[c]);
  }
  const map = (v) => v.map((value, c) => {
    const [from, to] = box[c];
    const span = hi[c] - lo[c];
    return span > 1e-12 ? from + ((value - lo[c]) / span) * (to - from) : (from + to) / 2;
  });
  return segments.map((segment) => ({ ...segment, a: map(segment.a), b: map(segment.b) }));
}

/** Scatter `n` points along weighted segments with a Gaussian jitter; t is the height. */
function scatterOnSegments(cloud, rng, segments, n, sigma, size) {
  const lengths = segments.map((segment) => segment.weight * Math.hypot(...sub(segment.b, segment.a)) ** 0.5);
  const counts = apportion(n, lengths);
  segments.forEach((segment, k) => {
    for (let j = 0; j < counts[k]; j += 1) {
      const u = rng.next();
      cloud.push(
        segment.a[0] + (segment.b[0] - segment.a[0]) * u + rng.trunc() * sigma,
        segment.a[1] + (segment.b[1] - segment.a[1]) * u + rng.trunc() * sigma,
        segment.a[2] + (segment.b[2] - segment.a[2]) * u + rng.trunc() * sigma,
        undefined,
        size + 0.5 * rng.next(),
      );
    }
  });
}

/**
 * A tall tree of light: a root fan (about 18% of the height), a braided trunk (about 62%) with two orbs at a third
 * and two thirds, and a canopy that splits again and again, the count of points falling with each level.
 */
function tree(n, rng, p) {
  const cloud = new Cloud(n);
  const [rootN, trunkN, orbN, canopyN] = apportion(n, [p.rootShare, p.trunkShare, p.orbShare, p.canopyShare]);
  const rootTop = -1 + 2 * p.rootHeight;
  const canopyBase = rootTop + 2 * p.trunkHeight;
  const roots = mapSegments(
    branches(rng, { start: [0, 0, 0], dir: [0, -1, 0], length: 1, depth: p.rootDepth, children: 3, spread: 0.75, shrink: 0.7, fall: 0.8 }),
    [[-p.width * 0.55, p.width * 0.55], [-1, rootTop], [-p.width * 0.3, p.width * 0.3]],
  );
  scatterOnSegments(cloud, rng, roots, rootN, p.scatter, 0.8);
  const strands = 3;
  for (let i = 0; i < trunkN; i += 1) {
    const h = rng.next();
    const around = (2 * Math.PI * (i % strands)) / strands + h * 2 * Math.PI * p.braidTurns;
    cloud.push(p.trunkRadius * Math.cos(around) + rng.trunc() * p.scatter * 0.5, rootTop + (canopyBase - rootTop) * h, p.trunkRadius * Math.sin(around) + rng.trunc() * p.scatter * 0.5, undefined, 0.8 + 0.4 * rng.next());
  }
  for (let i = 0; i < orbN; i += 1) {
    const level = rootTop + (canopyBase - rootTop) * (i % 2 === 0 ? 1 / 3 : 2 / 3);
    cloud.push(rng.gauss() * p.orbRadius, level + rng.gauss() * p.orbRadius, rng.gauss() * p.orbRadius, undefined, 1.1 + 0.4 * rng.next());
  }
  const canopy = mapSegments(
    branches(rng, { start: [0, 0, 0], dir: [0, 1, 0], length: 1, depth: p.canopyDepth, children: 2, spread: 0.6, shrink: 0.72, fall: 0.8 }),
    [[-p.width, p.width], [canopyBase - p.canopyOverlap, 1], [-p.width * 0.5, p.width * 0.5]],
  );
  scatterOnSegments(cloud, rng, canopy, canopyN, p.scatter, 0.6);
  return cloud;
}
tree.describe = 'a tall tree of light: a root fan, a braided trunk with two orbs, a canopy that splits again and again with a falling count per level';
tree.defaults = { width: 0.72, rootHeight: 0.18, trunkHeight: 0.62, rootDepth: 4, canopyDepth: 6, rootShare: 0.2, trunkShare: 0.24, orbShare: 0.04, canopyShare: 0.52, trunkRadius: 0.035, canopyOverlap: 0.2, braidTurns: 6, orbRadius: 0.035, scatter: 0.012 };

/**
 * A perspective-free grid: rows of points over a relief of smooth noise. The camera makes the perspective (spacing
 * grows toward the viewer when the camera looks down the rows). t runs from the far row (0) to the near row (1).
 */
function hills(n, rng, p) {
  const cloud = new Cloud(n);
  const noise = makeNoise(rng.seed);
  const rows = Math.max(1, p.rows > 0 ? p.rows : Math.round(Math.sqrt((n * p.depth) / p.width)));
  const base = Math.floor(n / rows);
  const extra = n % rows;
  const relief = (x, z) => p.relief * (noise(x * p.scale, 0, z * p.scale) + 0.45 * noise(x * p.scale * 2.3 + 7, 0, z * p.scale * 2.3 + 3));
  for (let row = 0; row < rows; row += 1) {
    const m = base + (row < extra ? 1 : 0);
    const z = ((row + 0.5) / rows - 0.5) * p.depth;
    for (let j = 0; j < m; j += 1) {
      const x = (((j + 0.5 + 0.5 * (row % 2) - 0.25) / m) * 2 - 1) * (p.width / 2);
      const jx = x + (rng.next() - 0.5) * p.jitter * (p.width / m);
      cloud.push(jx, relief(jx, z), z, (row + 0.5) / rows, 0.6 + 0.5 * rng.next());
    }
  }
  return cloud;
}
hills.describe = 'a perspective-free grid of rows over a relief of smooth noise; the camera makes the perspective';
hills.previewPitch = 30;
hills.defaults = { width: 2, depth: 1, rows: 0, relief: 0.09, scale: 1.7, jitter: 0.25 };

const smoothstep = (a, b, x) => {
  const t = clamp((x - a) / (b - a), 0, 1);
  return t * t * (3 - 2 * t);
};

/** The layout of the membrane before fitting: the outline function, the holes, and the outline's bounding box. */
export function membraneLayout(params = {}) {
  const p = { ...membrane.defaults, ...params };
  const outline = (angle) => 1 + p.lobeA * Math.sin(3 * angle + p.phaseA) + p.lobeB * Math.sin(5 * angle + p.phaseB);
  const holes = Array.from({ length: p.holes }, (_, k) => {
    const angle = (2 * Math.PI * (k + 0.5)) / p.holes + 0.35;
    return { x: p.holeRadius * Math.cos(angle) * p.width, y: p.holeRadius * Math.sin(angle) * p.height, rx: p.holeSize * p.width, ry: p.holeSize * 0.8 * p.height };
  });
  let [minX, maxX, minY, maxY] = [Infinity, -Infinity, Infinity, -Infinity];
  for (let k = 0; k < 720; k += 1) {
    const angle = (k / 720) * 2 * Math.PI;
    const x = Math.cos(angle) * outline(angle) * p.width;
    const y = Math.sin(angle) * outline(angle) * p.height;
    [minX, maxX, minY, maxY] = [Math.min(minX, x), Math.max(maxX, x), Math.min(minY, y), Math.max(maxY, y)];
  }
  return { outline, holes, bbox: { minX, maxX, minY, maxY } };
}

/**
 * A lobed membrane in the xy plane (face-on, a little depth): a lattice inside an outline of low lobes, taller than
 * wide, four empty holes around the center, two nested denser rings, hair filaments reaching outward from the outline
 * (a few ending in a node), and nothing else. t is the distance from the center (0) to the filament tips (1).
 */
function membrane(n, rng, p) {
  const cloud = new Cloud(n);
  const { outline, holes } = membraneLayout(p);
  const [bodyN, ringN, hairN, nodeN] = apportion(n, [p.bodyShare, p.ringShare, p.filamentShare, p.nodeShare]);
  const inHole = (x, y, scale = 1) => holes.some((h) => ((x - h.x) / h.rx) ** 2 + ((y - h.y) / h.ry) ** 2 < scale * scale);
  const inBody = (x, y) => Math.hypot(x / p.width, y / p.height) <= outline(Math.atan2(y / p.height, x / p.width));
  const depthAt = (x, y) => p.depth * Math.max(0, 1 - Math.hypot(x / p.width, y / p.height) ** 2);
  const put = (x, y, size) => cloud.push(x, y, depthAt(x, y) + rng.trunc() * p.depth * 0.15, undefined, size);

  // the body: a jittered hex lattice, spacing found from the area, then thinned to the exact count
  const lattice = (spacing) => {
    const found = [];
    const rowStep = spacing * Math.sqrt(3) / 2;
    const reach = 1 + p.lobeA + p.lobeB;
    for (let row = 0, y = -p.height * reach; y <= p.height * reach; row += 1, y += rowStep) {
      for (let x = -p.width * reach + (row % 2) * spacing / 2; x <= p.width * reach; x += spacing) {
        const jx = x + (rng.next() - 0.5) * spacing * p.jitter;
        const jy = y + (rng.next() - 0.5) * spacing * p.jitter;
        if (inBody(jx, jy) && !inHole(jx, jy, 1)) found.push([jx, jy]);
      }
    }
    return found;
  };
  let spacing = Math.sqrt((2 * Math.PI * p.width * p.height * 0.93) / (Math.sqrt(3) * Math.max(1, bodyN)));
  let found = lattice(spacing);
  for (let attempt = 0; attempt < 10 && found.length < bodyN; attempt += 1) {
    spacing *= found.length === 0 ? 0.5 : Math.min(0.97, Math.sqrt(found.length / bodyN));
    found = lattice(spacing);
  }
  for (let i = 0; i < bodyN && i < found.length; i += 1) {
    const j = i + Math.floor(rng.next() * (found.length - i));
    [found[i], found[j]] = [found[j], found[i]];
    put(found[i][0], found[i][1], 0.6 + 0.4 * rng.next());
  }
  for (let i = found.length; i < bodyN; i += 1) {
    let x;
    let y;
    do {
      x = (rng.next() * 2 - 1) * p.width * 1.2;
      y = (rng.next() * 2 - 1) * p.height * 1.2;
    } while (!inBody(x, y) || inHole(x, y, 1));
    put(x, y, 0.6 + 0.4 * rng.next());
  }

  // two nested denser bands around the center
  const counts = apportion(ringN, p.rings);
  p.rings.forEach((radius, k) => {
    for (let i = 0; i < counts[k]; i += 1) {
      let x;
      let y;
      do {
        const angle = rng.next() * 2 * Math.PI;
        const r = radius + rng.trunc() * p.ringBand;
        x = Math.cos(angle) * r * p.width;
        y = Math.sin(angle) * r * p.height;
      } while (inHole(x, y, 1));
      put(x, y, 0.8 + 0.4 * rng.next());
    }
  });

  // hair filaments: thin curved strands from the outline outward; the first few end in a node
  const step = Math.max(1, Math.round(p.filaments / Math.max(1, p.nodes)));
  const filaments = Array.from({ length: p.filaments }, (_, k) => {
    const angle = ((k + rng.next()) / p.filaments) * 2 * Math.PI;
    const r = outline(angle);
    const start = [Math.cos(angle) * r * p.width, Math.sin(angle) * r * p.height];
    const out = unit([Math.cos(angle) * p.width, Math.sin(angle) * p.height, 0]);
    const length = p.reach * (0.3 + 0.7 * rng.next()) * Math.max(p.width, p.height);
    const bend = (rng.next() - 0.5) * 0.9 * length;
    const end = [start[0] + out[0] * length - out[1] * bend, start[1] + out[1] * length + out[0] * bend];
    const mid = [start[0] + out[0] * length * 0.5 - out[1] * bend * 0.1, start[1] + out[1] * length * 0.5 + out[0] * bend * 0.1];
    return { start, mid, end, node: k % step === 0 };
  });
  const hairCounts = apportion(hairN, filaments.map((f) => Math.hypot(f.end[0] - f.start[0], f.end[1] - f.start[1])));
  filaments.forEach((f, k) => {
    for (let i = 0; i < hairCounts[k]; i += 1) {
      const u = rng.next();
      const m = 1 - u;
      put(
        m * m * f.start[0] + 2 * m * u * f.mid[0] + u * u * f.end[0] + rng.trunc() * p.hair,
        m * m * f.start[1] + 2 * m * u * f.mid[1] + u * u * f.end[1] + rng.trunc() * p.hair,
        0.5 + 0.3 * rng.next(),
      );
    }
  });
  const ending = filaments.filter((f) => f.node);
  const nodeCounts = apportion(nodeN, ending.map(() => 1));
  ending.forEach((f, k) => {
    for (let i = 0; i < nodeCounts[k]; i += 1) put(f.end[0] + rng.gauss() * p.nodeRadius, f.end[1] + rng.gauss() * p.nodeRadius, 1.45 + 0.05 * rng.next());
  });
  // nothing may remain unfilled when there are no filaments or nodes to take the shares
  while (cloud.i < n) {
    const x = (rng.next() * 2 - 1) * p.width;
    const y = (rng.next() * 2 - 1) * p.height;
    if (inBody(x, y) && !inHole(x, y, 1)) put(x, y, 0.6 + 0.4 * rng.next());
  }

  let farthest = 0;
  for (let i = 0; i < n; i += 1) farthest = Math.max(farthest, Math.hypot(cloud.x[i], cloud.y[i]));
  for (let i = 0; i < n; i += 1) cloud.t[i] = farthest > 0 ? Math.hypot(cloud.x[i], cloud.y[i]) / farthest : 0;
  return cloud;
}
membrane.describe = 'a lobed membrane (face-on): a hex lattice taller than wide, four empty holes, two nested denser rings, hair filaments with a few nodes';
membrane.defaults = {
  width: 0.78, height: 0.9, lobeA: 0.12, lobeB: 0.07, phaseA: 1.5, phaseB: 2.7, jitter: 0.3, depth: 0.06,
  holes: 4, holeRadius: 0.58, holeSize: 0.15, rings: [0.22, 0.36], ringBand: 0.012,
  filaments: 56, nodes: 10, reach: 0.25, hair: 0.004, nodeRadius: 0.02,
  bodyShare: 0.78, ringShare: 0.1, filamentShare: 0.09, nodeShare: 0.03,
};

/**
 * A cosmic web in 3D inside a flattened ball (z about half of x and y): cluster centers kept apart, each a Gaussian
 * blob (a few large, most small), thin filaments with a slight sag along the edges of a sparse graph that joins every
 * cluster to its nearest neighbors (densest near both ends), and a faint dust through the volume.
 * t is the distance from the nearest cluster center, 0 in a core, 1 far from every core.
 */
function web(n, rng, p) {
  const cloud = new Cloud(n);
  const inBall = () => {
    for (;;) {
      const v = [rng.next() * 2 - 1, rng.next() * 2 - 1, rng.next() * 2 - 1];
      if (v[0] * v[0] + v[1] * v[1] + v[2] * v[2] <= 1) return [v[0], v[1], v[2] * p.flatten];
    }
  };
  // cluster centers with a minimum distance (best candidate; the distance relaxes when the ball is full)
  const centers = [];
  let minDist = p.minDistance;
  while (centers.length < p.clusters) {
    let placed = false;
    for (let attempt = 0; attempt < 80 && !placed; attempt += 1) {
      const candidate = inBall().map((v, k) => v * (k === 2 ? 0.85 : 0.85));
      if (centers.every((c) => Math.hypot(c.at[0] - candidate[0], c.at[1] - candidate[1], (c.at[2] - candidate[2]) * 2) >= minDist)) {
        centers.push({ at: candidate, weight: centers.length < p.large ? 3 + 1.5 * rng.next() : 0.5 + rng.next() });
        placed = true;
      }
    }
    if (!placed) minDist *= 0.9;
  }
  const [clusterN, filamentN, dustN] = apportion(n, [p.clusterShare, p.filamentShare, p.dustShare]);
  const perCluster = apportion(clusterN, centers.map((c) => c.weight));
  centers.forEach((c, k) => {
    const sigma = p.coreSigma * Math.sqrt(c.weight);
    for (let i = 0; i < perCluster[k]; i += 1) {
      cloud.push(c.at[0] + rng.trunc(3) * sigma, c.at[1] + rng.trunc(3) * sigma, c.at[2] + rng.trunc(3) * sigma * p.flatten, undefined, 1.3 + 0.2 * rng.next());
    }
  });

  // edges: each cluster to its two or three nearest neighbors
  const edges = new Map();
  centers.forEach((c, i) => {
    const near = centers
      .map((o, j) => ({ j, d: Math.hypot(c.at[0] - o.at[0], c.at[1] - o.at[1], c.at[2] - o.at[2]) }))
      .filter((o) => o.j !== i)
      .sort((a, b) => a.d - b.d)
      .slice(0, rng.next() < p.extraEdge ? 3 : 2);
    for (const o of near) edges.set(i < o.j ? `${i}-${o.j}` : `${o.j}-${i}`, i < o.j ? [i, o.j, o.d] : [o.j, i, o.d]);
  });
  const list = [...edges.values()].map(([a, b, d]) => {
    const side = unit(cross(sub(centers[b].at, centers[a].at), [rng.next() - 0.5, rng.next() - 0.5, rng.next() - 0.5]));
    return { a: centers[a].at, b: centers[b].at, side, sag: (rng.next() - 0.5) * 2 * p.sag * d, d };
  });
  const perEdge = apportion(filamentN, list.map((e) => e.d));
  list.forEach((e, k) => {
    for (let i = 0; i < perEdge[k]; i += 1) {
      const u = 0.5 - 0.5 * Math.cos(Math.PI * rng.next()); // densest near both ends
      const lift = 4 * u * (1 - u) * e.sag;
      cloud.push(
        e.a[0] + (e.b[0] - e.a[0]) * u + e.side[0] * lift + rng.trunc() * p.thread,
        e.a[1] + (e.b[1] - e.a[1]) * u + e.side[1] * lift + rng.trunc() * p.thread,
        e.a[2] + (e.b[2] - e.a[2]) * u + e.side[2] * lift + rng.trunc() * p.thread,
        undefined,
        0.75 + 0.1 * rng.next(),
      );
    }
  });
  for (let i = 0; i < dustN; i += 1) {
    const v = inBall();
    cloud.push(v[0], v[1], v[2], undefined, 0.5 + 0.2 * rng.next());
  }
  for (let i = 0; i < n; i += 1) {
    let nearest = Infinity;
    for (const c of centers) nearest = Math.min(nearest, Math.hypot(cloud.x[i] - c.at[0], cloud.y[i] - c.at[1], cloud.z[i] - c.at[2]));
    cloud.t[i] = clamp(nearest / p.far, 0, 1);
  }
  return cloud;
}
web.describe = 'a cosmic web in a flattened ball: Gaussian clusters (a few large), thin sagging filaments joining nearest neighbors, a faint dust';
web.defaults = { clusters: 18, large: 3, minDistance: 0.38, flatten: 0.5, coreSigma: 0.04, extraEdge: 0.4, sag: 0.12, thread: 0.007, far: 0.4, clusterShare: 0.45, filamentShare: 0.45, dustShare: 0.1 };

/** Points evenly along a line of `m` with a jitter along the line only: positions in 0..1. */
function along(rng, m, jitter) {
  return Array.from({ length: m }, (_, k) => clamp((k + 0.5 + (rng.next() - 0.5) * jitter) / m, 0, 1));
}

/**
 * A wireframe summit: lines of points along both directions of a grid in the xz plane (none between the lines), lifted
 * by one broad peak, a lower shoulder peak, and low noise. t is the height. The camera or the object's tilt shows it.
 */
function summit(n, rng, p) {
  const cloud = new Cloud(n);
  const noise = makeNoise(rng.seed);
  const gauss = (x, z, cx, cz, sigma) => Math.exp(-((x - cx) ** 2 + (z - cz) ** 2) / (2 * sigma * sigma));
  const height = (x, z) => p.width * p.peakHeight * gauss(x, z, p.peakX, p.peakZ, p.peakSigma)
    + p.width * p.shoulderHeight * gauss(x, z, p.shoulderX, p.shoulderZ, p.shoulderSigma)
    + p.noise * noise(x * 3.1, 0, z * 3.1);
  const [alongX, alongZ] = apportion(n, [1, 1]);
  for (const [direction, total] of [['x', alongX], ['z', alongZ]]) {
    const counts = apportion(total, Array.from({ length: p.lines }, () => 1));
    counts.forEach((m, line) => {
      const fixed = (line / Math.max(1, p.lines - 1) - 0.5) * (direction === 'x' ? p.depth : p.width);
      along(rng, m, 0.8).forEach((u) => {
        const free = (u - 0.5) * (direction === 'x' ? p.width : p.depth);
        const [x, z] = direction === 'x' ? [free, fixed] : [fixed, free];
        cloud.push(x, height(x, z), z, undefined, 0.7 + 0.4 * rng.next());
      });
    });
  }
  return cloud;
}
summit.describe = 'a wireframe summit in the xz plane (tilt it to see the height): lines of points along both directions, one broad peak, a lower shoulder';
summit.previewPitch = 30;
summit.defaults = { lines: 36, width: 2, depth: 2, peakHeight: 0.55, peakX: 0.12, peakZ: -0.1, peakSigma: 0.38, shoulderHeight: 0.22, shoulderX: -0.5, shoulderZ: 0.35, shoulderSigma: 0.3, noise: 0.02 };

/**
 * A ribbed valley: parallel ribs of points along x at evenly spaced z positions (nothing between the ribs), over a
 * landscape low in the middle and rising to both sides, with noise that differs from rib to rib.
 * t is the rib (0 at the first, 1 at the last), so light can travel from rib to rib.
 */
function valley(n, rng, p) {
  const cloud = new Cloud(n);
  const noise = makeNoise(rng.seed);
  const counts = apportion(n, Array.from({ length: p.ribs }, () => 1));
  counts.forEach((m, rib) => {
    const t = rib / Math.max(1, p.ribs - 1);
    const z = (t - 0.5) * p.depth;
    along(rng, m, 0.8).forEach((u) => {
      const x = (u - 0.5) * p.width;
      const side = Math.abs(x) / (p.width / 2);
      const y = p.width * p.rise * smoothstep(0.08, 1, side) + p.noise * noise(x * p.scale, 0, z * p.scale * 2.5) * (0.4 + side);
      cloud.push(x, y, z, t, 0.7 + 0.4 * rng.next());
    });
  });
  return cloud;
}
valley.describe = 'a ribbed valley in the xz plane (tilt it to see the profile): parallel ribs of points, low in the middle and rising to both sides';
valley.previewPitch = 50;
valley.defaults = { ribs: 48, width: 2, depth: 1.2, rise: 0.35, noise: 0.07, scale: 2.2 };

export const FORMS = { sphere, ring, helix, funnel, hourglass, 'torus-knot': torusKnot, tree, hills, membrane, web, summit, valley };

/** Make one preset form: { positions, attrs }, Float32Arrays of count * 3 values each, in the common order of the seed. */
export function generate(form, options = {}) {
  const { cloud, rng } = rawForm(form, options);
  return finish(cloud, rng, options.seed ?? 1);
}

/** The preset's points before fitting, in the generator's own units (for tests and for tools that place things by the layout). */
export function generateRaw(form, options = {}) {
  const { cloud } = rawForm(form, options);
  const take = (array) => Float64Array.from(array);
  return { count: cloud.n, x: take(cloud.x), y: take(cloud.y), z: take(cloud.z), t: take(cloud.t), s: take(cloud.s) };
}

function rawForm(form, { count, seed = 1, ...params } = {}) {
  const make = FORMS[form];
  if (!make) throw new InputError(`unknown form "${form}"; the presets are: ${Object.keys(FORMS).join(', ')}`);
  assertCount(count);
  assertSeed(seed);
  const rng = makeRng((seed ^ hashString(form)) >>> 0);
  return { cloud: make(count, rng, { ...make.defaults, ...params }), rng };
}

// ---------------------------------------------------------------------------------------------------------------
// Samplers: a PNG, an SVG, a GLB become the same kind of cloud, fitted and ordered like a preset

/** Pick an index from cumulative weights. */
function pickIndex(cumulative, value) {
  let lo = 0;
  let hi = cumulative.length - 1;
  while (lo < hi) {
    const mid = (lo + hi) >> 1;
    if (cumulative[mid] < value) lo = mid + 1;
    else hi = mid;
  }
  return lo;
}

/**
 * Decode a PNG (8-bit, color types 0, 2, 4, 6, not interlaced) to { width, height, rgba }.
 * Anything else throws an InputError that names what is supported.
 */
export function decodePng(buffer) {
  const supported = 'supported PNGs are 8-bit, color type 0 (gray), 2 (RGB), 4 (gray with alpha), or 6 (RGBA), not interlaced';
  if (buffer.length < 33 || buffer.readUInt32BE(0) !== 0x89504e47 || buffer.readUInt32BE(4) !== 0x0d0a1a0a) throw new InputError('not a PNG file');
  let offset = 8;
  let header = null;
  const data = [];
  while (offset + 8 <= buffer.length) {
    const length = buffer.readUInt32BE(offset);
    const type = buffer.toString('latin1', offset + 4, offset + 8);
    const body = buffer.subarray(offset + 8, offset + 8 + length);
    if (type === 'IHDR') header = { width: body.readUInt32BE(0), height: body.readUInt32BE(4), depth: body[8], color: body[9], interlace: body[12] };
    else if (type === 'IDAT') data.push(body);
    else if (type === 'IEND') break;
    offset += 12 + length;
  }
  if (!header || data.length === 0) throw new InputError('the PNG has no image data');
  if (header.depth !== 8 || ![0, 2, 4, 6].includes(header.color) || header.interlace !== 0) {
    throw new InputError(`the PNG is ${header.depth}-bit, color type ${header.color}, ${header.interlace ? 'interlaced' : 'not interlaced'}; ${supported}`);
  }
  const channels = { 0: 1, 2: 3, 4: 2, 6: 4 }[header.color];
  const { width, height } = header;
  if (width < 1 || height < 1 || width * height > 64_000_000) throw new InputError('the PNG has no usable size');
  let raw;
  try {
    raw = inflateSync(Buffer.concat(data));
  } catch {
    throw new InputError('the PNG image data cannot be decompressed');
  }
  const stride = width * channels;
  if (raw.length < (stride + 1) * height) throw new InputError('the PNG image data is truncated');
  const rows = new Uint8Array(stride * height);
  for (let y = 0; y < height; y += 1) {
    const filter = raw[y * (stride + 1)];
    const source = y * (stride + 1) + 1;
    const target = y * stride;
    for (let x = 0; x < stride; x += 1) {
      const left = x >= channels ? rows[target + x - channels] : 0;
      const up = y > 0 ? rows[target - stride + x] : 0;
      const upLeft = y > 0 && x >= channels ? rows[target - stride + x - channels] : 0;
      let predictor = 0;
      if (filter === 1) predictor = left;
      else if (filter === 2) predictor = up;
      else if (filter === 3) predictor = (left + up) >> 1;
      else if (filter === 4) {
        const estimate = left + up - upLeft;
        const dl = Math.abs(estimate - left);
        const du = Math.abs(estimate - up);
        const dul = Math.abs(estimate - upLeft);
        predictor = dl <= du && dl <= dul ? left : du <= dul ? up : upLeft;
      } else if (filter !== 0) throw new InputError(`the PNG uses an unknown row filter (${filter})`);
      rows[target + x] = (raw[source + x] + predictor) & 255;
    }
  }
  const rgba = new Uint8Array(width * height * 4);
  for (let i = 0; i < width * height; i += 1) {
    const s = i * channels;
    if (header.color === 0) rgba.set([rows[s], rows[s], rows[s], 255], i * 4);
    else if (header.color === 2) rgba.set([rows[s], rows[s + 1], rows[s + 2], 255], i * 4);
    else if (header.color === 4) rgba.set([rows[s], rows[s], rows[s], rows[s + 1]], i * 4);
    else rgba.set([rows[s], rows[s + 1], rows[s + 2], rows[s + 3]], i * 4);
  }
  return { width, height, rgba };
}

/**
 * Points inside a PNG's mask: by alpha when the image has any transparency, otherwise by darkness (dark on light).
 * Density follows the mask's value. The result lies in the z = 0 plane with a depth jitter of +/- `depth` (in the
 * fitted -1 to 1 units).
 */
export function sampleImage(buffer, { count, seed = 1, depth = 0.05, name = 'logo' } = {}) {
  assertCount(count);
  assertSeed(seed);
  const { width, height, rgba } = decodePng(buffer);
  let transparent = false;
  for (let i = 3; i < rgba.length; i += 4) {
    if (rgba[i] < 255) {
      transparent = true;
      break;
    }
  }
  const weights = new Float64Array(width * height);
  const cumulative = new Float64Array(width * height);
  let total = 0;
  for (let i = 0; i < width * height; i += 1) {
    const luminance = (0.2126 * rgba[i * 4] + 0.7152 * rgba[i * 4 + 1] + 0.0722 * rgba[i * 4 + 2]) / 255;
    let value = transparent ? rgba[i * 4 + 3] / 255 : 1 - luminance;
    if (value < 0.04) value = 0;
    weights[i] = value;
    total += value;
    cumulative[i] = total;
  }
  if (total <= 0) throw new InputError(transparent ? 'the image is fully transparent: there is no mask to sample' : 'the image has no dark pixels: there is no mask to sample');
  const rng = makeRng((seed ^ hashString(name)) >>> 0);
  const cloud = new Cloud(count);
  const scale = 1 / Math.max(width, height);
  for (let i = 0; i < count; i += 1) {
    const pixel = pickIndex(cumulative, rng.next() * total);
    const px = pixel % width;
    const py = (pixel - px) / width;
    cloud.push((px + rng.next()) * scale, -(py + rng.next()) * scale, 0, undefined, 0.6 + 0.8 * weights[pixel] * rng.next() + 0.2 * rng.next());
  }
  // the image frame, not the bounding box of the points, is fitted: a mask that fills only the left half stays on the left
  return finish(cloud, rng, seed, depth, { lo: [0, -height * scale, 0], hi: [width * scale, 0, 0] });
}

const SVG_ARGUMENTS = { m: 2, l: 2, h: 1, v: 1, c: 6, s: 4, q: 4, t: 2, z: 0 };

/** Flatten the `d` of one path to closed polylines: an array of arrays of [x, y]. */
function flattenPath(d) {
  const tokens = d.match(/[MmLlHhVvCcSsQqTtZzAa]|[-+]?(?:\d*\.\d+|\d+\.?)(?:[eE][-+]?\d+)?/g) ?? [];
  const polylines = [];
  let current = null;
  let x = 0;
  let y = 0;
  let startX = 0;
  let startY = 0;
  let control = null;
  let previous = '';
  let command = '';
  let i = 0;
  const open = (atX, atY) => {
    current = [[atX, atY]];
    polylines.push(current);
  };
  const lineTo = (atX, atY) => {
    if (!current) open(x, y);
    current.push([atX, atY]);
    x = atX;
    y = atY;
  };
  while (i < tokens.length) {
    if (/[A-Za-z]/.test(tokens[i])) {
      command = tokens[i];
      i += 1;
      if (/[Aa]/.test(command)) throw new InputError('the SVG uses arc commands (A); convert arcs to curves first (for example with Inkscape, Object to Path, or an optimizer with arc conversion off)');
      if (/[Zz]/.test(command)) {
        x = startX;
        y = startY;
        current = null;
        control = null;
        previous = 'z';
        continue;
      }
    } else if (command === '') throw new InputError('the SVG path data does not start with a command');
    const lower = command.toLowerCase();
    const relative = command === lower;
    const count = SVG_ARGUMENTS[lower];
    if (count === undefined) throw new InputError(`the SVG path has an unknown command "${command}"`);
    const args = tokens.slice(i, i + count).map(Number);
    if (args.length < count || args.some((value) => Number.isNaN(value))) throw new InputError('the SVG path data is malformed');
    i += count;
    const ox = relative ? x : 0;
    const oy = relative ? y : 0;
    if (lower === 'm') {
      x = ox + args[0];
      y = oy + args[1];
      startX = x;
      startY = y;
      open(x, y);
      command = relative ? 'l' : 'L';
      control = null;
    } else if (lower === 'l') {
      lineTo(ox + args[0], oy + args[1]);
      control = null;
    } else if (lower === 'h') {
      lineTo(ox + args[0], y);
      control = null;
    } else if (lower === 'v') {
      lineTo(x, oy + args[0]);
      control = null;
    } else if (lower === 'c' || lower === 's') {
      const [x0, y0] = [x, y];
      let c1;
      let rest;
      if (lower === 'c') {
        c1 = [ox + args[0], oy + args[1]];
        rest = args.slice(2);
      } else {
        c1 = control && /[CcSs]/.test(previous) ? [2 * x0 - control[0], 2 * y0 - control[1]] : [x0, y0];
        rest = args;
      }
      const c2 = [ox + rest[0], oy + rest[1]];
      const end = [ox + rest[2], oy + rest[3]];
      for (let step = 1; step <= 24; step += 1) {
        const t = step / 24;
        const m = 1 - t;
        lineTo(
          m * m * m * x0 + 3 * m * m * t * c1[0] + 3 * m * t * t * c2[0] + t * t * t * end[0],
          m * m * m * y0 + 3 * m * m * t * c1[1] + 3 * m * t * t * c2[1] + t * t * t * end[1],
        );
      }
      control = c2;
    } else {
      const [x0, y0] = [x, y];
      let c1;
      let end;
      if (lower === 'q') {
        c1 = [ox + args[0], oy + args[1]];
        end = [ox + args[2], oy + args[3]];
      } else {
        c1 = control && /[QqTt]/.test(previous) ? [2 * x0 - control[0], 2 * y0 - control[1]] : [x0, y0];
        end = [ox + args[0], oy + args[1]];
      }
      for (let step = 1; step <= 16; step += 1) {
        const t = step / 16;
        const m = 1 - t;
        lineTo(m * m * x0 + 2 * m * t * c1[0] + t * t * end[0], m * m * y0 + 2 * m * t * c1[1] + t * t * end[1]);
      }
      control = c1;
    }
    previous = lower;
  }
  return polylines.filter((line) => line.length >= 3);
}

function svgAttribute(tag, name) {
  const found = new RegExp(`(?:^|\\s)${name}\\s*=\\s*(?:"([^"]*)"|'([^']*)')`).exec(tag);
  return found ? (found[1] ?? found[2]) : null;
}

/** Every filled shape of an SVG as a set of closed polylines, one set per element (even-odd inside each). */
function svgShapes(text) {
  const shapes = [];
  for (const match of text.matchAll(/<(path|rect|circle|ellipse|polygon)\b([^>]*)>/gi)) {
    const kind = match[1].toLowerCase();
    const tag = ` ${match[2]}`;
    const number = (name, fallback = 0) => {
      const value = svgAttribute(tag, name);
      return value === null ? fallback : Number.parseFloat(value);
    };
    if (kind === 'path') {
      const d = svgAttribute(tag, 'd');
      if (d) shapes.push(flattenPath(d));
    } else if (kind === 'rect') {
      const [rx, ry, w, h] = [number('x'), number('y'), number('width'), number('height')];
      shapes.push([[[rx, ry], [rx + w, ry], [rx + w, ry + h], [rx, ry + h]]]);
    } else if (kind === 'circle' || kind === 'ellipse') {
      const radiusX = kind === 'circle' ? number('r') : number('rx');
      const radiusY = kind === 'circle' ? number('r') : number('ry');
      const [cx, cy] = [number('cx'), number('cy')];
      shapes.push([Array.from({ length: 64 }, (_, k) => [cx + radiusX * Math.cos((k / 64) * 2 * Math.PI), cy + radiusY * Math.sin((k / 64) * 2 * Math.PI)])]);
    } else {
      const values = (svgAttribute(tag, 'points') ?? '').match(/[-+]?(?:\d*\.\d+|\d+\.?)(?:[eE][-+]?\d+)?/g)?.map(Number) ?? [];
      const polygon = [];
      for (let k = 0; k + 1 < values.length; k += 2) polygon.push([values[k], values[k + 1]]);
      if (polygon.length >= 3) shapes.push([polygon]);
    }
  }
  return shapes.filter((polylines) => polylines.length > 0);
}

/** Points uniformly inside the filled paths of an SVG (even-odd rule); basic shapes work too, transforms are ignored. */
export function sampleSvg(text, { count, seed = 1, name = 'mark' } = {}) {
  assertCount(count);
  assertSeed(seed);
  const shapes = svgShapes(text);
  if (shapes.length === 0) throw new InputError('the SVG has no path, rect, circle, ellipse, or polygon to fill');
  const edges = shapes.map((polylines) => {
    const list = [];
    for (const line of polylines) for (let k = 0; k < line.length; k += 1) list.push([line[k][0], line[k][1], line[(k + 1) % line.length][0], line[(k + 1) % line.length][1]]);
    return Float64Array.from(list.flat());
  });
  let [minX, minY, maxX, maxY] = [Infinity, Infinity, -Infinity, -Infinity];
  for (const list of edges) {
    for (let k = 0; k < list.length; k += 2) {
      minX = Math.min(minX, list[k]);
      maxX = Math.max(maxX, list[k]);
      minY = Math.min(minY, list[k + 1]);
      maxY = Math.max(maxY, list[k + 1]);
    }
  }
  if (!(maxX > minX && maxY > minY)) throw new InputError('the SVG shapes have no area');
  const inside = (list, px, py) => {
    let odd = false;
    for (let k = 0; k < list.length; k += 4) {
      const y1 = list[k + 1];
      const y2 = list[k + 3];
      if (y1 > py !== y2 > py && px < ((list[k + 2] - list[k]) * (py - y1)) / (y2 - y1) + list[k]) odd = !odd;
    }
    return odd;
  };
  const rng = makeRng((seed ^ hashString(name)) >>> 0);
  const cloud = new Cloud(count);
  let attempts = 0;
  const limit = count * 4000 + 200000;
  while (cloud.i < count) {
    attempts += 1;
    if (attempts > limit) throw new InputError('the SVG shapes have too little area to sample (open paths are not filled)');
    const px = minX + rng.next() * (maxX - minX);
    const py = minY + rng.next() * (maxY - minY);
    if (edges.some((list) => inside(list, px, py))) cloud.push(px, -py, 0, undefined, 0.6 + 0.8 * rng.next());
  }
  return finish(cloud, rng, seed);
}

/** Read the triangles of every triangle-mode primitive of a GLB: a Float64Array of 9 values per triangle. */
function glbTriangles(buffer) {
  if (buffer.length < 20 || buffer.toString('latin1', 0, 4) !== 'glTF') throw new InputError('not a GLB file (a binary glTF 2.0 starts with "glTF")');
  if (buffer.readUInt32LE(4) !== 2) throw new InputError('only glTF 2.0 binary files are supported');
  let json = null;
  let bin = null;
  let offset = 12;
  while (offset + 8 <= buffer.length) {
    const length = buffer.readUInt32LE(offset);
    const type = buffer.readUInt32LE(offset + 4);
    const body = buffer.subarray(offset + 8, offset + 8 + length);
    if (type === 0x4e4f534a) json = body;
    else if (type === 0x004e4942 && bin === null) bin = body;
    offset += 8 + length;
  }
  if (!json) throw new InputError('the GLB has no JSON chunk');
  let doc;
  try {
    doc = JSON.parse(json.toString('utf8'));
  } catch {
    throw new InputError('the GLB JSON chunk cannot be read');
  }
  const compressed = [...(doc.extensionsRequired ?? []), ...(doc.extensionsUsed ?? [])].filter((name) => /draco|meshopt|quantization/i.test(name));
  if (compressed.length > 0) throw new InputError(`the GLB uses ${compressed.join(', ')}; compressed or quantized meshes are not supported (export or decode to plain float positions first, for example with gltf-transform)`);
  if (!bin) throw new InputError('the GLB has no binary chunk (external buffers are not supported)');
  const sizes = { 5121: 1, 5123: 2, 5125: 4, 5126: 4 };
  const read = (index, type) => {
    const accessor = doc.accessors?.[index];
    if (!accessor) throw new InputError('the GLB refers to a missing accessor');
    if (accessor.sparse) throw new InputError('the GLB uses sparse accessors, which are not supported');
    if (accessor.type !== type) throw new InputError(`the GLB accessor ${index} is ${accessor.type}, expected ${type}`);
    const view = doc.bufferViews?.[accessor.bufferView];
    if (!view) throw new InputError('the GLB accessor has no buffer view');
    if (view.extensions && Object.keys(view.extensions).length > 0) throw new InputError('the GLB buffer views use an extension (compression); not supported');
    const width = sizes[accessor.componentType];
    if (!width) throw new InputError(`the GLB accessor ${index} has component type ${accessor.componentType}, which is not supported`);
    const parts = type === 'VEC3' ? 3 : 1;
    const stride = view.byteStride || width * parts;
    const base = (view.byteOffset ?? 0) + (accessor.byteOffset ?? 0);
    if (base + (accessor.count - 1) * stride + width * parts > bin.length) throw new InputError('the GLB accessor reaches past its binary chunk');
    const values = new Float64Array(accessor.count * parts);
    for (let k = 0; k < accessor.count; k += 1) {
      for (let c = 0; c < parts; c += 1) {
        const at = base + k * stride + c * width;
        values[k * parts + c] = accessor.componentType === 5126 ? bin.readFloatLE(at) : accessor.componentType === 5125 ? bin.readUInt32LE(at) : accessor.componentType === 5123 ? bin.readUInt16LE(at) : bin[at];
      }
    }
    return { values, componentType: accessor.componentType };
  };
  const triangles = [];
  for (const mesh of doc.meshes ?? []) {
    for (const primitive of mesh.primitives ?? []) {
      if ((primitive.mode ?? 4) !== 4) continue;
      if (primitive.extensions && Object.keys(primitive.extensions).length > 0 && /draco|meshopt/i.test(Object.keys(primitive.extensions).join(','))) throw new InputError('the GLB primitive is compressed (Draco); decode it first');
      if (primitive.attributes?.POSITION === undefined) continue;
      const position = read(primitive.attributes.POSITION, 'VEC3');
      if (position.componentType !== 5126) throw new InputError('the GLB positions are not 32-bit floats (quantized); not supported');
      const indices = primitive.indices === undefined ? null : read(primitive.indices, 'SCALAR').values;
      const vertices = position.values.length / 3;
      const total = indices ? indices.length : vertices;
      for (let k = 0; k + 2 < total; k += 3) {
        for (let corner = 0; corner < 3; corner += 1) {
          const v = indices ? indices[k + corner] : k + corner;
          if (v >= vertices) throw new InputError('the GLB indices point past the vertices');
          triangles.push(position.values[v * 3], position.values[v * 3 + 1], position.values[v * 3 + 2]);
        }
      }
    }
  }
  if (triangles.length === 0) throw new InputError('the GLB has no triangle-mode mesh primitive with float positions');
  return Float64Array.from(triangles);
}

/** Points on the surface of a GLB, uniform by triangle area. Node transforms are ignored. */
export function sampleGlb(buffer, { count, seed = 1, name = 'object' } = {}) {
  assertCount(count);
  assertSeed(seed);
  const tri = glbTriangles(buffer);
  const faces = tri.length / 9;
  const cumulative = new Float64Array(faces);
  let total = 0;
  for (let f = 0; f < faces; f += 1) {
    const o = f * 9;
    const area = 0.5 * Math.hypot(...cross([tri[o + 3] - tri[o], tri[o + 4] - tri[o + 1], tri[o + 5] - tri[o + 2]], [tri[o + 6] - tri[o], tri[o + 7] - tri[o + 1], tri[o + 8] - tri[o + 2]]));
    total += area;
    cumulative[f] = total;
  }
  if (!(total > 0)) throw new InputError('the GLB mesh has no surface area');
  const rng = makeRng((seed ^ hashString(name)) >>> 0);
  const cloud = new Cloud(count);
  for (let i = 0; i < count; i += 1) {
    const o = pickIndex(cumulative, rng.next() * total) * 9;
    const root = Math.sqrt(rng.next());
    const b = rng.next();
    const [wa, wb, wc] = [1 - root, root * (1 - b), root * b];
    cloud.push(
      wa * tri[o] + wb * tri[o + 3] + wc * tri[o + 6],
      wa * tri[o + 1] + wb * tri[o + 4] + wc * tri[o + 7],
      wa * tri[o + 2] + wb * tri[o + 5] + wc * tri[o + 8],
      undefined,
      0.6 + 0.8 * rng.next(),
    );
  }
  return finish(cloud, rng, seed);
}

// ---------------------------------------------------------------------------------------------------------------
// Files: buffers, manifest, preview

const bytesOf = (array) => Buffer.from(array.buffer, array.byteOffset, array.byteLength);

function boundsOf(positions) {
  const min = [Infinity, Infinity, Infinity];
  const max = [-Infinity, -Infinity, -Infinity];
  for (let i = 0; i < positions.length; i += 3) {
    for (let c = 0; c < 3; c += 1) {
      const v = positions[i + c];
      if (v < min[c]) min[c] = v;
      if (v > max[c]) max[c] = v;
    }
  }
  const round = (list) => list.map((v) => Math.round(v * 1e6) / 1e6);
  return { min: round(min), max: round(max) };
}

const PREVIEW_PY = `
import sys
import numpy as np
from PIL import Image, ImageFilter
pos = np.fromfile(sys.argv[1], dtype='<f4').reshape(-1, 3).astype(np.float64)
attr = np.fromfile(sys.argv[2], dtype='<f4').reshape(-1, 3).astype(np.float64)
size, pitch = int(sys.argv[4]), np.radians(float(sys.argv[5]))
x = pos[:, 0]
y = pos[:, 1] * np.cos(pitch) - pos[:, 2] * np.sin(pitch)
pad = size * 0.06
px = (x + 1) / 2 * (size - 1 - 2 * pad) + pad
py = (1 - (y + 1) / 2) * (size - 1 - 2 * pad) + pad
img = np.zeros((size, size))
ix, iy = np.floor(px).astype(int), np.floor(py).astype(int)
fx, fy = px - ix, py - iy
w = attr[:, 1]
for dx, dy, k in ((0, 0, (1 - fx) * (1 - fy)), (1, 0, fx * (1 - fy)), (0, 1, (1 - fx) * fy), (1, 1, fx * fy)):
    np.add.at(img, (np.clip(iy + dy, 0, size - 1), np.clip(ix + dx, 0, size - 1)), k * w)
img = 1 - np.exp(-img * 1.6)
base = Image.fromarray((img * 255).astype(np.uint8)).filter(ImageFilter.GaussianBlur(0.6))
v = np.asarray(base).astype(np.float64) / 255
rgb = np.stack([v * 215 + 8, v * 228 + 10, v * 255 + 16], axis=-1)
Image.fromarray(np.clip(rgb, 0, 255).astype(np.uint8), 'RGB').save(sys.argv[3])
`;

/** Draw the points light on dark (orthographic front view, tilted forward by the form's preview pitch when the form lies flat) into `target`; false when the tools are missing. */
function writePreview(positionsFile, attrFile, target, { size = 512, pitch = 0 } = {}) {
  const tools = findImageTools?.();
  if (!tools || !existsSync(tools.python)) return false;
  const run = spawnSync(tools.python, ['-I', '-c', PREVIEW_PY, positionsFile, attrFile, target, String(size), String(pitch)], {
    encoding: 'utf8',
    env: { ...process.env, PYTHONDONTWRITEBYTECODE: '1' },
  });
  return run.status === 0 && existsSync(target);
}

/** Write every form of one call; returns the manifest entries and any notes. */
export function writeForms(out, forms, { count, seed, preview = false, pitch = null }) {
  mkdirSync(out, { recursive: true });
  const entries = [];
  const notes = [];
  for (const form of forms) {
    const { positions, attrs } = form.data;
    const files = { positions: `${form.name}.bin`, attrs: `${form.name}.attr.bin` };
    writeFileSync(join(out, files.positions), bytesOf(positions));
    writeFileSync(join(out, files.attrs), bytesOf(attrs));
    const entry = {
      name: form.name,
      kind: form.kind,
      ...(form.source ? { source: form.source } : {}),
      count,
      seed,
      files,
      bytes: { positions: positions.byteLength, attrs: attrs.byteLength },
      bounds: boundsOf(positions),
      params: form.params,
    };
    if (preview) {
      const target = join(out, `${form.name}.preview.png`);
      if (writePreview(join(out, files.positions), join(out, files.attrs), target, { pitch: pitch ?? form.pitch ?? 0 })) entry.files.preview = `${form.name}.preview.png`;
      else notes.push(`preview skipped for ${form.name}: the Python of the image tools is missing (node <workbench>/scripts/setup-image-tools.mjs, with Ferdi's OK)`);
    }
    entries.push(entry);
  }
  const manifestFile = join(out, 'manifest.json');
  let existing = [];
  if (existsSync(manifestFile)) {
    try {
      const parsed = JSON.parse(readFileSync(manifestFile, 'utf8'));
      if (Array.isArray(parsed.forms)) existing = parsed.forms;
    } catch {
      notes.push('the existing manifest.json could not be read and was replaced');
    }
  }
  const names = new Set(entries.map((entry) => entry.name));
  const manifest = { kit: `particle-forms@${VERSION}`, forms: [...existing.filter((entry) => !names.has(entry.name)), ...entries] };
  writeFileSync(manifestFile, `${JSON.stringify(manifest, null, 2)}\n`);
  return { entries, notes, manifest };
}

// ---------------------------------------------------------------------------------------------------------------
// Command line

const NAME = /^[A-Za-z0-9][A-Za-z0-9._-]*$/;
const SOURCE_FLAGS = { '--from-image': { kind: 'image', name: 'logo' }, '--from-svg': { kind: 'svg', name: 'mark' }, '--from-glb': { kind: 'glb', name: 'object' } };

export function parseArgs(argv) {
  const args = { forms: [], sources: [], count: null, out: null, seed: 1, preview: false, depth: 0.05, list: false, pitch: null };
  const need = (i, flag) => {
    if (i + 1 >= argv.length || argv[i + 1].startsWith('--')) throw new InputError(`${flag} needs a value`);
    return argv[i + 1];
  };
  const number = (text, flag) => {
    const value = Number(text);
    if (text.trim() === '' || !Number.isFinite(value)) throw new InputError(`${flag} needs a number`);
    return value;
  };
  for (let i = 0; i < argv.length; i += 1) {
    const token = argv[i];
    if (token === '--list') args.list = true;
    else if (token === '--preview') args.preview = true;
    else if (token === '--count') { args.count = number(need(i, token), token); i += 1; }
    else if (token === '--seed') { args.seed = number(need(i, token), token); i += 1; }
    else if (token === '--depth') { args.depth = number(need(i, token), token); i += 1; }
    else if (token === '--pitch') { args.pitch = number(need(i, token), token); i += 1; }
    else if (token === '--out') { args.out = need(i, token); i += 1; }
    else if (SOURCE_FLAGS[token]) { args.sources.push({ ...SOURCE_FLAGS[token], file: need(i, token) }); i += 1; }
    else if (token === '--name') {
      if (args.sources.length === 0) throw new InputError('--name follows the --from-image, --from-svg, or --from-glb it names');
      args.sources[args.sources.length - 1].name = need(i, token);
      i += 1;
    } else if (token.startsWith('--')) throw new InputError(`unknown flag ${token}`);
    else args.forms.push(token);
  }
  return args;
}

function plan(args) {
  const items = [];
  for (const form of args.forms) {
    if (!FORMS[form]) throw new InputError(`unknown form "${form}"; the presets are: ${Object.keys(FORMS).join(', ')}`);
    items.push({ name: form, kind: 'preset', form });
  }
  for (const source of args.sources) {
    if (!existsSync(source.file) || !statSync(source.file).isFile()) throw new InputError(`cannot read ${source.file}`);
    items.push({ name: source.name, kind: 'sampled', sourceKind: source.kind, file: source.file });
  }
  if (items.length === 0) throw new InputError('name at least one form or a --from-image, --from-svg, or --from-glb source');
  const seen = new Set();
  for (const item of items) {
    if (!NAME.test(item.name)) throw new InputError(`"${item.name}" is not a usable file name`);
    if (seen.has(item.name)) throw new InputError(`two forms are named "${item.name}"; give a sampled source another --name`);
    seen.add(item.name);
  }
  return items;
}

export function run(argv, { log = console.log, error = console.error } = {}) {
  try {
    const args = parseArgs(argv);
    if (args.list) {
      for (const [name, make] of Object.entries(FORMS)) log(`${name.padEnd(12)} ${make.describe}`);
      log('sampled: --from-image <png> (alpha or darkness), --from-svg <svg> (filled paths), --from-glb <glb> (mesh surface)');
      return 0;
    }
    assertCount(args.count);
    assertSeed(args.seed);
    if (!args.out) throw new InputError('--out <dir> is required');
    const items = plan(args);
    const forms = items.map((item) => {
      if (item.kind === 'preset') return { name: item.name, kind: 'preset', params: { ...FORMS[item.form].defaults }, pitch: FORMS[item.form].previewPitch, data: generate(item.form, { count: args.count, seed: args.seed }) };
      const options = { count: args.count, seed: args.seed, name: item.name, depth: args.depth };
      const buffer = readFileSync(item.file);
      const sample = { image: sampleImage, svg: (b, o) => sampleSvg(b.toString('utf8'), o), glb: sampleGlb }[item.sourceKind];
      return { name: item.name, kind: 'sampled', source: basename(item.file), params: item.sourceKind === 'image' ? { depth: args.depth } : {}, data: sample(buffer, options) };
    });
    const { entries, notes } = writeForms(resolve(args.out), forms, { count: args.count, seed: args.seed, preview: args.preview, pitch: args.pitch });
    for (const entry of entries) log(`made: ${join(args.out, entry.files.positions)} (${entry.name}, ${entry.kind}, ${entry.count} points, ${entry.bytes.positions + entry.bytes.attrs} bytes)`);
    for (const note of notes) log(`note: ${note}`);
    return 0;
  } catch (problem) {
    if (problem instanceof InputError) {
      error(`${problem.message}\n${USAGE}`);
      return 2;
    }
    throw problem;
  }
}

if (process.argv[1] && resolve(process.argv[1]) === fileURLToPath(import.meta.url)) process.exitCode = run(process.argv.slice(2));
