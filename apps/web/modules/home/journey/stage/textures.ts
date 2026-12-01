import * as THREE from "three";

/**
 * Tekstur panggung dibuat di peramban, tanpa unduhan. Ruangnya ruang kosong tanpa dinding (Ferdi, 2026-12-01):
 * hanya cahaya dan bayangan, jadi yang dibutuhkan hanya satu gradien lingkar, tidak ada pola acak yang bisa
 * melompat saat kanvas menggantikan poster. Bayangan kontak dibuat ContactShadows di HomeStage.
 */

function radial(size: number, stops: [number, string][]) {
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d")!;
  const g = ctx.createRadialGradient(size / 2, size / 2, 0, size / 2, size / 2, size / 2);
  for (const [at, color] of stops) g.addColorStop(at, color);
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, size, size);
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.needsUpdate = true;
  return tex;
}

/** Kolam cahaya di lantai: putih hangat di bawah lampu sorot, memudar habis sebelum tepi, jadi tidak ada garis lantai. */
export function lightPool(size = 256) {
  return radial(size, [
    [0, "rgba(255,253,249,0.62)"],
    [0.35, "rgba(255,251,245,0.36)"],
    [0.7, "rgba(255,250,243,0.1)"],
    [1, "rgba(255,250,243,0)"],
  ]);
}
