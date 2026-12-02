/**
 * Shader panggung cangkir (docs/design/pembuka-cangkir.md §5.3).
 *
 * SEMUA tekstur `NoColorSpace` dan tidak ada chunk ruang warna atau tone mapping, supaya nilai piksel
 * kanvas sama dengan komposit CSS poster. Tekstur warna diunggah premultiplied (filter mipmap benar di
 * tepi alfa), jadi keluaran fragment juga premultiplied (`premultipliedAlpha: true` di material).
 */

import { parallaxGlsl, planeVertex } from "@/modules/home/lib/depth-parallax";

export { planeVertex };

export const cupFragment = /* glsl */ `
precision highp float;
uniform sampler2D uColor;
uniform sampler2D uData;
uniform sampler2D uDepth;
uniform float uTime;
uniform float uFlowOn;
uniform vec2 uCam;
uniform float uPar;
uniform float uIter;
uniform vec2 uShift;
uniform float uHidden;
varying vec2 vUv;

float luma(vec3 c) { return dot(c, vec3(0.2126, 0.7152, 0.0722)); }
${parallaxGlsl}
void main() {
  if (uHidden > 0.5) discard;
  // Paralaks kedalaman internal (modul bersama), searah dengan biji dekat di bidang z > 0.
  vec2 uv = parallaxUv(uDepth, vUv, uCam * uPar, uIter);
  vec4 d = texture2D(uData, uv);
  vec2 flow = vec2(d.r * 2.0 - 1.0, -(d.g * 2.0 - 1.0));
  float liq = d.a * uFlowOn;
  float p0 = fract(uTime / 1.8);
  float p1 = fract(uTime / 1.8 + 0.5);
  float w = abs(p0 - 0.5) * 2.0;
  vec2 S = flow * uShift * liq;
  vec2 wob = vec2(sin(uv.y * 40.0 + uTime * 1.1), cos(uv.x * 36.0 + uTime * 0.9)) * 0.0006 * liq;
  vec4 col = mix(texture2D(uColor, uv - S * p0 + wob), texture2D(uColor, uv - S * p1 + wob), w);
  float g = fract(d.b * 2.5 - uTime * 0.22);
  float band = smoothstep(0.0, 0.04, g) * smoothstep(0.10, 0.04, g);
  vec3 straight = col.rgb / max(col.a, 1e-4);
  col.rgb += band * smoothstep(0.55, 0.85, luma(straight)) * 0.35 * liq * col.a;
  gl_FragColor = col;
}
`;

export const beanVertex = /* glsl */ `
attribute vec4 aState;  // x, y, z, rotasi
attribute vec4 aLook;   // ukuran, pose, kabur, alfa
varying vec2 vUv;
varying float vPose;
varying float vBlur;
varying float vAlpha;
void main() {
  float c = cos(aState.w);
  float s = sin(aState.w);
  vec2 p = position.xy * aLook.x;
  vec3 world = vec3(aState.x + c * p.x - s * p.y, aState.y + s * p.x + c * p.y, aState.z);
  vUv = uv;
  vPose = aLook.y;
  vBlur = aLook.z;
  vAlpha = aLook.w;
  gl_Position = projectionMatrix * modelViewMatrix * vec4(world, 1.0);
}
`;

export const beanFragment = /* glsl */ `
precision highp float;
uniform sampler2D uAtlas;
uniform float uFar;
varying vec2 vUv;
varying float vPose;
varying float vBlur;
varying float vAlpha;

vec4 cell(float pose, float row) {
  vec2 uv = vec2((pose + vUv.x) / 4.0, 1.0 - (row + 1.0 - vUv.y) / 3.0);
  return texture2D(uAtlas, uv);
}

void main() {
  float b = clamp(vBlur, 0.0, 2.0);
  vec4 c = mix(cell(vPose, floor(b)), cell(vPose, min(2.0, floor(b) + 1.0)), fract(b));
  // Kabut jauh ke warna tanah (premultiplied).
  c.rgb = mix(c.rgb, vec3(0.894, 0.859, 0.808) * c.a, 0.2 * uFar);
  c *= vAlpha;
  if (c.a < 0.01) discard;
  gl_FragColor = c;
}
`;

export const dropVertex = /* glsl */ `
uniform vec4 uTips[64];
uniform float uTipZ[64];
uniform float uTime;
uniform float uPx;
uniform float uOn;
attribute vec4 aSeed;
varying float vLife;
varying float vBlur;

float hash(float x) { return fract(sin(x * 12.9898) * 43758.5453); }

void main() {
  float len = 1.6 + aSeed.x * 1.4;
  float t = uTime + aSeed.y * len;
  float cyc = floor(t / len);
  float ph = fract(t / len);
  int k = int(min(63.0, floor(hash(aSeed.z + cyc) * 64.0)));
  vec4 tip = uTips[0];
  float tz = uTipZ[0];
  for (int i = 0; i < 64; i++) {
    if (i == k) { tip = uTips[i]; tz = uTipZ[i]; }
  }
  float e = 1.0 - (1.0 - ph) * (1.0 - ph) * (1.0 - ph);
  vec2 pos = tip.xy + tip.zw * (0.02 + 0.05 * aSeed.w) * e + vec2(0.0, -0.03 * ph * ph);
  float z = (tz - 0.5) * 0.3;
  vLife = smoothstep(0.0, 0.15, ph) * (1.0 - smoothstep(0.7, 1.0, ph)) * uOn;
  vBlur = abs(z) * 0.4;
  vec4 mv = modelViewMatrix * vec4(pos, z, 1.0);
  gl_Position = projectionMatrix * mv;
  gl_PointSize = mix(1.0, 0.35, ph) * (2.5 + 5.5 * aSeed.w) * uPx;
}
`;

export const dropFragment = /* glsl */ `
precision highp float;
varying float vLife;
varying float vBlur;
void main() {
  vec2 pc = gl_PointCoord - 0.5;
  float r = length(pc) * 2.0;
  float edge = 1.0 - smoothstep(1.0 - 0.08 - vBlur, 1.0, r);
  vec3 body = vec3(0.165, 0.078, 0.039);
  vec3 amber = vec3(0.604, 0.329, 0.125);
  float core = smoothstep(0.1, 0.9, dot(pc, vec2(0.7071)) + 0.5);
  vec3 col = mix(body, amber, core * 0.85);
  float hl = 1.0 - smoothstep(0.12, 0.18, length(gl_PointCoord - vec2(0.32, 0.30)));
  col = mix(col, vec3(1.0), hl * 0.9);
  float a = edge * vLife;
  if (a < 0.01) discard;
  gl_FragColor = vec4(col * a, a);
}
`;
