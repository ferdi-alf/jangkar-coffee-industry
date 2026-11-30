#!/usr/bin/env node
/**
 * Checks a GLB before it goes on a page (references/frontend/asset-tools.md, Visual inspection): a mesh with
 * normals, real materials of the class they claim (metal reflects, glass transmits, paint and plastic are not
 * metal), UVs under every texture, the size limits, the loading strategy of a heavy file, compression, and a visual
 * inspection recorded in its
 * provenance file. A GLB that loads is not yet an asset that looks right (Ferdi, 2026-11-10).
 *
 *   node .workbench/skills/creative-mode/scripts/check-glb.mjs public/models/can.glb [--provenance <file.json>]
 *        [--expect name=metal,name=paint] [--max-kb 5120] [--max-triangles 500000] [--json]
 *
 * Material classes come from the provenance file (`materials`, written by the Blender templates) or from
 * --expect. No dependencies: the GLB's JSON chunk and image headers are read directly.
 * Exit codes: 0 passed (warnings allowed), 1 failed, 2 invalid input.
 */
import { existsSync, readFileSync, statSync } from 'node:fs';
import { basename } from 'node:path';

export const CHECKS = {
  'glb-mesh': 'Ada mesh dengan posisi',
  'glb-normals': 'Setiap mesh punya normal',
  'glb-materials': 'Setiap mesh punya material dengan nilai PBR',
  'glb-material-class': 'Nilai material sesuai kelasnya',
  'glb-uv': 'Setiap tekstur punya UV di mesh-nya',
  'glb-budget': 'Ukuran file, segitiga, dan tekstur dalam batas',
  'glb-heavy': 'Model berat dimuat dengan strategi, still lebih dulu',
  'glb-compressed': 'Model besar dikompres',
  'glb-inspected': 'Inspeksi visual tercatat dengan verdict lolos',
};

/** Every material class and the factor ranges it must stay in. */
export const CLASSES = {
  metal: { metallic: [0.9, 1], roughness: [0.03, 0.55] },
  glass: { transmission: [0.9, 1] },
  paint: { metallic: [0, 0.1] },
  coated: { metallic: [0, 0.1] },
  plastic: { metallic: [0, 0.1] },
  ceramic: { metallic: [0, 0.1] },
  paper: { metallic: [0, 0.1] },
};

export function parseGlb(buffer) {
  if (buffer.length < 20 || buffer.readUInt32LE(0) !== 0x46546c67) throw new Error('not a GLB file (magic glTF missing)');
  if (buffer.readUInt32LE(4) !== 2) throw new Error(`GLB version ${buffer.readUInt32LE(4)}, expected 2`);
  let offset = 12;
  let json = null;
  let bin = null;
  while (offset + 8 <= buffer.length) {
    const length = buffer.readUInt32LE(offset);
    const type = buffer.readUInt32LE(offset + 4);
    const chunk = buffer.subarray(offset + 8, offset + 8 + length);
    if (type === 0x4e4f534a) json = JSON.parse(chunk.toString('utf8'));
    else if (type === 0x004e4942) bin = chunk;
    offset += 8 + length;
  }
  if (!json) throw new Error('GLB has no JSON chunk');
  return { json, bin };
}

/** Width and height of a PNG, JPEG, or WebP held in a buffer; null when the format is not known. */
export function imageSize(bytes) {
  if (bytes.length > 24 && bytes.readUInt32BE(0) === 0x89504e47) return { width: bytes.readUInt32BE(16), height: bytes.readUInt32BE(20) };
  if (bytes.length > 4 && bytes[0] === 0xff && bytes[1] === 0xd8) {
    let i = 2;
    while (i + 9 < bytes.length) {
      if (bytes[i] !== 0xff) { i++; continue; }
      const marker = bytes[i + 1];
      if (marker >= 0xc0 && marker <= 0xcf && ![0xc4, 0xc8, 0xcc].includes(marker)) return { width: bytes.readUInt16BE(i + 7), height: bytes.readUInt16BE(i + 5) };
      i += 2 + bytes.readUInt16BE(i + 2);
    }
    return null;
  }
  if (bytes.length > 30 && bytes.toString('ascii', 0, 4) === 'RIFF' && bytes.toString('ascii', 8, 12) === 'WEBP') {
    const kind = bytes.toString('ascii', 12, 16);
    if (kind === 'VP8 ') return { width: bytes.readUInt16LE(26) & 0x3fff, height: bytes.readUInt16LE(28) & 0x3fff };
    if (kind === 'VP8L') {
      const b = bytes.readUInt32LE(21);
      return { width: (b & 0x3fff) + 1, height: ((b >> 14) & 0x3fff) + 1 };
    }
    if (kind === 'VP8X') return { width: 1 + bytes.readUIntLE(24, 3), height: 1 + bytes.readUIntLE(27, 3) };
  }
  return null;
}

const factors = (m) => {
  const pbr = m.pbrMetallicRoughness ?? {};
  return {
    // With a metallicRoughnessTexture the factor only scales the map (Blender writes 1): the baked channels hold the value.
    metallic: pbr.metallicRoughnessTexture ? null : (pbr.metallicFactor ?? 1),
    roughness: pbr.metallicRoughnessTexture ? null : (pbr.roughnessFactor ?? 1),
    transmission: m.extensions?.KHR_materials_transmission?.transmissionFactor ?? 0,
    textured: Boolean(pbr.baseColorTexture || pbr.metallicRoughnessTexture || m.normalTexture || m.occlusionTexture || m.emissiveTexture),
    pbr: m.pbrMetallicRoughness !== undefined,
  };
};

const texCoords = (m) => {
  const pbr = m.pbrMetallicRoughness ?? {};
  return [pbr.baseColorTexture, pbr.metallicRoughnessTexture, m.normalTexture, m.occlusionTexture, m.emissiveTexture].filter(Boolean).map((t) => t.texCoord ?? 0);
};

export function checkGlb({ buffer, size = buffer.length, provenance = null, expect = {}, maxKb = 5120, maxTriangles = 500000, maxTexture = 4096, heavyKb = 2048 }) {
  const { json, bin } = parseGlb(buffer);
  const rows = [];
  const add = (id, result, detail) => rows.push({ id, label: CHECKS[id], result, detail });
  const meshes = json.meshes ?? [];
  const materials = json.materials ?? [];
  const accessors = json.accessors ?? [];
  const prims = meshes.flatMap((mesh, mi) => (mesh.primitives ?? []).map((p, pi) => ({ ...p, where: `${mesh.name ?? `mesh ${mi}`}${mesh.primitives.length > 1 ? `#${pi}` : ''}` })));

  const withPosition = prims.filter((p) => p.attributes?.POSITION !== undefined);
  add('glb-mesh', withPosition.length ? 'ok' : 'gagal', withPosition.length ? `${prims.length} primitive` : 'tidak ada mesh: file kosong atau ekspor tanpa tessellation');

  const noNormals = prims.filter((p) => p.attributes?.NORMAL === undefined).map((p) => p.where);
  add('glb-normals', noNormals.length ? 'gagal' : 'ok', noNormals.length ? `tanpa normal: ${noNormals.join(', ')}` : '-');

  const noMaterial = prims.filter((p) => p.material === undefined).map((p) => p.where);
  const bare = materials.map((m, i) => ({ m, i })).filter(({ m }) => !factors(m).pbr && !m.extensions).map(({ m, i }) => m.name ?? `material ${i}`);
  const matProblems = [...noMaterial.map((w) => `${w} tanpa material (abu-abu bawaan)`), ...bare.map((n) => `${n} tanpa nilai PBR`)];
  add('glb-materials', matProblems.length ? 'gagal' : 'ok', matProblems.length ? matProblems.join('; ') : `${materials.length} material`);

  const declared = { ...(provenance?.materials ?? {}), ...expect };
  const classProblems = [];
  const unknown = [];
  for (const [i, m] of materials.entries()) {
    const name = m.name ?? `material ${i}`;
    const cls = declared[name];
    if (!cls) { unknown.push(name); continue; }
    const range = CLASSES[cls];
    if (!range) { classProblems.push(`${name}: kelas "${cls}" tidak dikenal (${Object.keys(CLASSES).join(', ')})`); continue; }
    const f = factors(m);
    for (const [key, [lo, hi]] of Object.entries(range)) {
      if (f[key] === null) continue;
      if (f[key] < lo - 1e-6 || f[key] > hi + 1e-6) classProblems.push(`${name} (${cls}): ${key} ${f[key].toFixed(2)} di luar ${lo}-${hi}`);
    }
  }
  if (classProblems.length) add('glb-material-class', 'gagal', classProblems.join('; '));
  else if (unknown.length) add('glb-material-class', 'peringatan', `kelas tidak dicatat untuk ${unknown.join(', ')} (provenance "materials" atau --expect)`);
  else add('glb-material-class', 'ok', Object.entries(declared).map(([n, c]) => `${n}: ${c}`).join(', ') || '-');

  const uvProblems = prims.filter((p) => p.material !== undefined && materials[p.material]).flatMap((p) => texCoords(materials[p.material]).filter((n) => p.attributes?.[`TEXCOORD_${n}`] === undefined).map((n) => `${p.where} tanpa TEXCOORD_${n}`));
  add('glb-uv', uvProblems.length ? 'gagal' : 'ok', uvProblems.length ? [...new Set(uvProblems)].join(', ') : '-');

  let triangles = 0;
  for (const p of prims) {
    const count = p.indices !== undefined ? accessors[p.indices]?.count ?? 0 : accessors[p.attributes?.POSITION]?.count ?? 0;
    if ((p.mode ?? 4) === 4) triangles += Math.floor(count / 3);
  }
  const big = [];
  for (const [i, img] of (json.images ?? []).entries()) {
    if (img.bufferView === undefined || !bin) continue;
    const view = json.bufferViews[img.bufferView];
    const dims = imageSize(bin.subarray(view.byteOffset ?? 0, (view.byteOffset ?? 0) + view.byteLength));
    if (dims && Math.max(dims.width, dims.height) > maxTexture) big.push(`${img.name ?? `image ${i}`} ${dims.width}x${dims.height}`);
  }
  const kb = Math.round(size / 1024);
  const budget = [];
  if (kb > maxKb) budget.push(`${kb} KB > ${maxKb} KB`);
  if (triangles > maxTriangles) budget.push(`${triangles} segitiga > ${maxTriangles}`);
  if (big.length) budget.push(`tekstur di atas ${maxTexture} px: ${big.join(', ')}`);
  add('glb-budget', budget.length ? 'gagal' : 'ok', budget.length ? budget.join('; ') : `${kb} KB, ${triangles} segitiga`);
  // HD before small files (taste profile S-27): a heavy model is fine when it loads after the first paint or on demand.
  add('glb-heavy', kb > heavyKb ? 'peringatan' : 'ok', kb > heavyKb ? `${kb} KB: muat setelah first paint, saat terlihat, atau saat dibutuhkan, dengan still lebih dulu (visual-assets.md, Quality first)` : `${kb} KB`);

  const used = json.extensionsUsed ?? [];
  const compressed = used.some((e) => ['EXT_meshopt_compression', 'KHR_draco_mesh_compression', 'KHR_mesh_quantization'].includes(e));
  add('glb-compressed', compressed || kb <= 300 ? 'ok' : 'peringatan', compressed ? used.filter((e) => /meshopt|draco|quantization/.test(e)).join(', ') : kb <= 300 ? `${kb} KB, kecil` : `${kb} KB tanpa kompresi: gltf-transform optimize --compress meshopt`);

  const verdict = provenance?.inspection?.verdict;
  if (!provenance) add('glb-inspected', 'gagal', 'tidak ada file provenance (<file>.json atau --provenance)');
  else if (verdict === 'lolos') add('glb-inspected', 'ok', `oleh ${provenance.inspection.by ?? '-'}: ${provenance.inspection.notes ?? '-'}`);
  else add('glb-inspected', 'gagal', verdict ? `verdict "${verdict}": perbaiki, render ulang, lalu inspeksi lagi` : 'inspeksi belum diisi: lihat contact sheet, isi inspection.verdict, by, dan notes');

  return {
    rows,
    triangles,
    kb,
    failed: rows.filter((r) => r.result === 'gagal').length,
    warned: rows.filter((r) => r.result === 'peringatan').length,
  };
}

export function render(result, file) {
  return [
    `Cek GLB: ${file}`,
    '',
    '| Hasil | Id | Cek | Rincian |',
    '| --- | --- | --- | --- |',
    ...result.rows.map((r) => `| ${r.result} | \`${r.id}\` | ${r.label} | ${String(r.detail).replace(/\|/g, '/')} |`),
    '',
    result.failed ? `Hasil: belum lolos (${result.failed} gagal, ${result.warned} peringatan)` : `Hasil: lolos (${result.warned} peringatan)`,
  ].join('\n');
}

if (process.argv[1] && process.argv[1].endsWith('check-glb.mjs')) {
  const argv = process.argv.slice(2);
  const value = (flag) => (argv.includes(flag) ? argv[argv.indexOf(flag) + 1] : undefined);
  const file = argv[0];
  if (!file || file.startsWith('--') || !existsSync(file)) {
    console.error('usage: check-glb.mjs <file.glb> [--provenance <file.json>] [--expect name=metal,...] [--max-kb 1500] [--max-triangles 200000] [--json]');
    process.exit(2);
  }
  const provFile = value('--provenance') ?? `${file}.json`;
  const provenance = existsSync(provFile) ? JSON.parse(readFileSync(provFile, 'utf8')) : null;
  const expect = Object.fromEntries((value('--expect') ?? '').split(',').filter((s) => s.includes('=')).map((s) => s.split('=').map((x) => x.trim())));
  let result;
  try {
    const buffer = readFileSync(file);
    result = checkGlb({ buffer, size: statSync(file).size, provenance, expect, maxKb: Number(value('--max-kb') ?? 5120), maxTriangles: Number(value('--max-triangles') ?? 500000) });
  } catch (err) {
    console.error(`${basename(file)}: ${err.message}`);
    process.exit(2);
  }
  console.log(argv.includes('--json') ? JSON.stringify({ file, ...result }, null, 2) : render(result, file));
  process.exit(result.failed ? 1 : 0);
}
