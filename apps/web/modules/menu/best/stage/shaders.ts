/**
 * Shader panggung best seller (docs/design/panggung-best-seller.md §5.1). Semua keluaran premultiplied
 * (kanvas premultipliedAlpha, NormalBlending dengan premultipliedAlpha: true).
 */
import { parallaxGlsl, planeVertex } from "@/modules/home/lib/depth-parallax";

export { planeVertex };

/**
 * Gelas dan cipratannya: paralaks kedalaman, aliran dua fase sepanjang cipratan (pola pembuka cangkir:
 * gambar diam yang "seolah" mengalir), kilau yang berjalan dari gelas ke ujung, blur arah tangensial 12
 * sampel saat transisi, dan kilat menyapu. `uData`: R, G = arah aliran, B = jarak dari gelas, A = bobot.
 */
export const cupFragment = /* glsl */ `
precision highp float;
uniform sampler2D uColor;
uniform sampler2D uDepth;
uniform sampler2D uData;
uniform vec2 uOffset;
uniform float uFlowT;
uniform float uPeriod;
uniform float uShift;
uniform float uWobble;
uniform float uBlur;
uniform float uFlash;
uniform float uSweep;
uniform float uGlint;
varying vec2 vUv;
${parallaxGlsl}
float luma(vec3 c) { return dot(c, vec3(0.2126, 0.7152, 0.0722)); }
vec4 flowed(vec2 uv) {
  vec4 d = texture2D(uData, uv);
  vec2 flow = vec2(d.r * 2.0 - 1.0, -(d.g * 2.0 - 1.0));
  float liq = d.a;
  float p0 = fract(uFlowT / uPeriod);
  float p1 = fract(uFlowT / uPeriod + 0.5);
  float w = abs(p0 - 0.5) * 2.0;
  vec2 S = flow * uShift * liq;
  vec2 wob = vec2(sin(uv.y * 40.0 + uFlowT * 1.1), cos(uv.x * 36.0 + uFlowT * 0.9)) * uWobble * liq;
  vec4 col = mix(texture2D(uColor, uv - S * p0 + wob), texture2D(uColor, uv - S * p1 + wob), w);
  // Kilau berjalan dari gelas ke ujung cipratan, hanya di bagian cairan yang terang.
  float g = fract(d.b * 2.5 - uFlowT * 0.22);
  float band = smoothstep(0.0, 0.04, g) * smoothstep(0.10, 0.04, g);
  vec3 straight = col.rgb / max(col.a, 1e-4);
  col.rgb += band * smoothstep(0.5, 0.85, luma(straight)) * uGlint * liq * col.a;
  return col;
}
void main() {
  vec2 uv = parallaxUv(uDepth, vUv, uOffset, 3.0);
  vec4 c;
  if (uBlur < 0.0005) {
    c = flowed(uv);
  } else {
    c = vec4(0.0);
    float tot = 0.0;
    for (int i = 0; i < 12; i++) {
      float f = float(i) / 11.0 - 0.5;
      float w = exp(-f * f * 7.0);
      c += texture2D(uColor, uv + vec2(f * uBlur, f * uBlur * 0.12)) * w;
      tot += w;
    }
    c /= tot;
  }
  float band = exp(-pow((vUv.x * 0.75 + (1.0 - vUv.y) * 0.55 - uSweep) / 0.09, 2.0));
  c.rgb += vec3(1.0, 0.97, 0.9) * band * uFlash * 0.6 * c.a;
  c.rgb = min(c.rgb, vec3(c.a));
  gl_FragColor = c;
}
`;

/**
 * Tetes dari ujung cipratan (pola pembuka cangkir). Ruang lokal bidang gelas: -0,5..0,5, y ke atas.
 * `uTips[i]` = x, y (0..1, y ke bawah) dan arah aliran (dx, dy, y ke bawah) dari best.json.
 */
export const dropVertex = /* glsl */ `
uniform vec4 uTips[32];
uniform float uTime;
uniform float uPx;
uniform float uOn;
uniform vec2 uPlane;
attribute vec4 aSeed;
varying float vLife;
varying float vSeed;
float hash(float x) { return fract(sin(x * 12.9898) * 43758.5453); }
void main() {
  float len = 1.5 + aSeed.x * 1.3;
  float t = uTime + aSeed.y * len;
  float cyc = floor(t / len);
  float ph = fract(t / len);
  int k = int(min(31.0, floor(hash(aSeed.z + cyc) * 32.0)));
  vec4 tip = uTips[0];
  for (int i = 0; i < 32; i++) {
    if (i == k) tip = uTips[i];
  }
  vec2 p0 = vec2(tip.x - 0.5, 0.5 - tip.y);
  vec2 dir = normalize(vec2(tip.z, -tip.w) + vec2(1e-4));
  // Jarak dalam satuan tinggi bidang, dikoreksi aspek supaya tetes tidak memipih bersama bidang.
  vec2 k2 = vec2(uPlane.y / uPlane.x, 1.0);
  float e = 1.0 - (1.0 - ph) * (1.0 - ph) * (1.0 - ph);
  vec2 pos = p0 + (dir * (0.04 + 0.07 * aSeed.w) * e + vec2(0.0, -0.045 * ph * ph)) * k2;
  vLife = smoothstep(0.0, 0.12, ph) * (1.0 - smoothstep(0.65, 1.0, ph)) * uOn;
  vSeed = aSeed.w;
  gl_Position = projectionMatrix * modelViewMatrix * vec4(pos, 0.0, 1.0);
  gl_PointSize = mix(1.0, 0.45, ph) * (4.0 + 7.0 * aSeed.w) * uPx;
}
`;

export const dropFragment = /* glsl */ `
precision highp float;
uniform vec3 uBase;
uniform vec3 uInner;
uniform vec3 uHi;
varying float vLife;
varying float vSeed;
void main() {
  vec2 pc = gl_PointCoord - 0.5;
  float r = length(pc) * 2.0;
  float edge = 1.0 - smoothstep(0.86, 1.0, r);
  float core = smoothstep(0.1, 0.9, dot(pc, vec2(0.7071)) + 0.5);
  vec3 col = mix(uInner, uBase, core * 0.9);
  float hl = 1.0 - smoothstep(0.12, 0.2, length(gl_PointCoord - vec2(0.33, 0.3)));
  col = mix(col, uHi, hl * 0.85);
  float a = edge * vLife;
  if (a < 0.01) discard;
  gl_FragColor = vec4(col * a, a);
}
`;

/** Bahan: quad berinstans; biji dan es dari atlas, serpih emas dan tetes matcha prosedural. */
export const pieceVertex = /* glsl */ `
attribute vec4 aPos;
attribute vec4 aLook;
uniform float uScale;
uniform vec2 uCam;
uniform float uShiftPx;
uniform float uTime;
uniform float uSpin;
varying vec2 vUv;
varying float vKind;
varying float vCell;
varying float vSeed;
void main() {
  // aPos: x, y (satuan tinggi gelas), geser paralaks lapis (px), seed. aLook: ukuran, rotasi, sel, jenis.
  float seed = aPos.w;
  float drift = sin(uTime * (0.35 + seed * 0.3) + seed * 30.0);
  vec2 c = vec2(aPos.x, aPos.y + drift * 0.012) * uScale + uCam * aPos.z;
  c.x += uShiftPx * (0.6 + aPos.z / 60.0);
  float rot = aLook.y + uTime * (seed - 0.5) * 0.25 + uSpin * (0.5 + seed);
  float s = aLook.x * uScale;
  vec2 p = position.xy * s;
  // Serpih emas berjungkir: lebarnya berdenyut seperti lempeng tipis yang berputar.
  if (aLook.w > 1.5 && aLook.w < 2.5) p.x *= 0.2 + 0.8 * abs(cos(uTime * 1.4 + seed * 20.0));
  p = vec2(p.x * cos(rot) - p.y * sin(rot), p.x * sin(rot) + p.y * cos(rot));
  vUv = uv;
  vKind = aLook.w;
  vCell = aLook.z;
  vSeed = seed;
  gl_Position = projectionMatrix * modelViewMatrix * vec4(c + p, 0.0, 1.0);
}
`;

export const pieceFragment = /* glsl */ `
precision highp float;
uniform sampler2D uBeans;
uniform sampler2D uIce;
uniform float uBeanRow;
uniform float uIceRow;
uniform float uSoft;
uniform float uAlpha;
uniform float uTime;
varying vec2 vUv;
varying float vKind;
varying float vCell;
varying float vSeed;
float hash(vec2 p) { return fract(sin(dot(p, vec2(12.9898, 78.233))) * 43758.5453); }
float noise(vec2 p) {
  vec2 i = floor(p), f = fract(p);
  vec2 u = f * f * (3.0 - 2.0 * f);
  return mix(mix(hash(i), hash(i + vec2(1, 0)), u.x), mix(hash(i + vec2(0, 1)), hash(i + vec2(1, 1)), u.x), u.y);
}
void main() {
  vec4 c;
  if (vKind < 0.5) {
    vec2 uv = vec2((vCell + vUv.x) / 4.0, (uBeanRow + (1.0 - vUv.y)) / 3.0);
    c = texture2D(uBeans, vec2(uv.x, 1.0 - uv.y));
  } else if (vKind < 1.5) {
    vec2 uv = vec2((vCell + vUv.x) / 4.0, (uIceRow + (1.0 - vUv.y)) / 2.0);
    c = texture2D(uIce, vec2(uv.x, 1.0 - uv.y));
  } else if (vKind < 2.5) {
    // Serpih emas: lempeng tak beraturan dengan gradien logam dan kilau berkedip.
    vec2 q = (vUv - 0.5) * 2.0;
    float r = 0.62 + 0.3 * noise(vec2(atan(q.y, q.x) * 1.7 + vSeed * 9.0, vSeed * 4.0));
    float d = length(q * vec2(1.0, 1.35));
    float a = smoothstep(r, r - 0.08 - uSoft * 0.5, d);
    float g = 0.5 + 0.5 * (q.x * 0.6 - q.y * 0.8);
    vec3 col = mix(vec3(0.54, 0.42, 0.06), vec3(0.96, 0.86, 0.48), g);
    col += vec3(1.0, 0.95, 0.75) * pow(max(0.0, sin(uTime * 2.4 + vSeed * 20.0)), 12.0) * 0.6;
    c = vec4(col * a, a);
  } else {
    // Tetes matcha: bulat mengilap senada cipratan (gumpalan bubuk terbaca seperti jamur, 2026-12-07).
    vec2 q = (vUv - 0.5) * 2.0;
    float d = length(q);
    float a = smoothstep(1.0, 0.86 - uSoft * 0.5, d);
    float core = smoothstep(-0.9, 0.9, q.x * 0.6 - q.y * 0.8);
    vec3 col = mix(vec3(0.43, 0.56, 0.28), vec3(0.78, 0.86, 0.6), core);
    float hl = 1.0 - smoothstep(0.16, 0.3, length(q - vec2(-0.32, 0.34)));
    col = mix(col, vec3(0.97, 0.99, 0.92), hl * 0.85);
    c = vec4(col * a, a);
  }
  gl_FragColor = c * uAlpha;
}
`;
