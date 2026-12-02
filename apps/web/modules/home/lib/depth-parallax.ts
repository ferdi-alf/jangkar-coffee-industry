/**
 * Paralaks peta kedalaman bersama (pembuka cangkir dan mesin 2.5D peta jalur). Tanpa impor three:
 * hanya potongan GLSL, supaya modul ini boleh diimpor dari mana saja tanpa menarik chunk three.
 *
 * Peta kedalaman: putih = dekat. Kamera ke kanan menggeser isi dekat ke kiri di layar, jadi sampel diambil
 * dari kanan. `offset` = arah kamera ternormalkan x besar paralaks (uv); `iter` 1..4 iterasi penyempurnaan.
 */
export const parallaxGlsl = /* glsl */ `
vec2 parallaxUv(sampler2D depthMap, vec2 uv0, vec2 offset, float iter) {
  vec2 uv = uv0;
  for (int i = 0; i < 4; i++) {
    if (float(i) >= iter) break;
    float h = texture2D(depthMap, uv).r;
    uv = uv0 + offset * (h - 0.5);
  }
  return uv;
}
`;

/** Vertex bidang tunggal dengan uv, dipakai keduanya. */
export const planeVertex = /* glsl */ `
varying vec2 vUv;
void main() {
  vUv = uv;
  gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
}
`;
