import * as THREE from "three";

/**
 * Lantai studio panggung proses (F-05 T16, revisi gate visual 1): "walau background di ruangan putih, ciptakan
 * kedalaman ruangan sehingga mesin tak terlihat mengambang dan juga memiliki bayangan rill" (Ferdi, 2026-12-03).
 *
 * Bukan ruangan (koreksi 2026-12-01 tetap berlaku: tanpa dinding, jendela, atau beton). Kedalamannya seperti studio
 * foto: lantai sewarna ruang situs yang melengkung naik jadi latar (cyclorama), jadi perspektif kamera memberi
 * cakrawala dan jarak di setiap bidikan, dan bayangan mesin di lantai.
 *
 * - Bayangan dan AO lantai dipanggang Cycles (tools/blender/roaster_floor.py) ke `lantai-bayangan.webp`: pengali abu
 *   1 = terang, dikalikan ke warna lantai. Mesin tidak bergerak, jadi bayangan panggang benar dari setiap bidikan,
 *   tanpa peta bayangan waktu nyata.
 * - Warna dihitung sendiri, tanpa lampu three: lantai jauh sedikit lebih gelap dari `--aa-void`, kolam terang di
 *   bawah lampu kunci, lengkungan naik ke warna latar, lalu memudar ke alfa 0. Tepi layar bawah dan samping juga
 *   memudar, jadi kanvas tetap transparan di tepi dan `--aa-void` CSS tampil tanpa garis potong.
 * - Dua varian dibawa ke Ferdi (A lengkungan penuh, B lantai datar dengan cakrawala gradien); Ferdi memilih A
 *   (2026-12-03).
 * - Satu jaring, satu tekstur 1024 px (sekitar 5 KB), satu draw call.
 */

/** Bidang panggang dari roaster_floor.py (keluaran `FLOOR {...}`): pusat (x, z) three dan sisi dalam meter. */
export const BAKE = { cx: -0.1222, cz: 0.2805, span: 6 } as const;
export const SHADOW_SRC = "/arah/lantai-bayangan.webp";

/** Profil lengkungan: lantai datar sampai FLAT meter dari mesin, busur jari-jari ARC, lalu naik tegak. */
const FLAT = 9;
const ARC = 3;
const WALL = 7;

/** Warna sRGB apa adanya: shader menulis keluarannya tanpa konversi ruang warna, sama dengan nilai CSS. */
const hex = (h: string) => {
  const n = parseInt(h.slice(1), 16);
  return new THREE.Vector3(((n >> 16) & 255) / 255, ((n >> 8) & 255) / 255, (n & 255) / 255);
};

/** Mangkuk berputar: kamera (paling jauh sekitar 8 m dari titik bidik) selalu berada di dalam lantai datarnya. */
export function floorGeometry() {
  const pts: THREE.Vector2[] = [new THREE.Vector2(0, 0), new THREE.Vector2(FLAT, 0)];
  for (let i = 1; i <= 16; i++) {
    const a = -Math.PI / 2 + (i / 16) * (Math.PI / 2);
    pts.push(new THREE.Vector2(FLAT + ARC * Math.cos(a), ARC + ARC * Math.sin(a)));
  }
  pts.push(new THREE.Vector2(FLAT + ARC, ARC + WALL));
  return new THREE.LatheGeometry(pts, 128);
}

export function floorMaterial(shadow: THREE.Texture) {
  return new THREE.ShaderMaterial({
    transparent: true,
    depthWrite: false,
    toneMapped: false,
    side: THREE.DoubleSide,
    uniforms: {
      uShadow: { value: shadow },
      uBake: { value: new THREE.Vector4(BAKE.cx, BAKE.cz, BAKE.span, 0.62) },
      // --aa-void, --aa-void-light, dan lantai jauh (void sedikit lebih gelap, membentuk cakrawala).
      uVoid: { value: hex("#e4dbce") },
      uLight: { value: hex("#fdfbf7") },
      uFloor: { value: hex("#d8cdbd") },
      // Kolam terang di bawah lampu kunci: pusat (x, z) dan jari-jari.
      uPool: { value: new THREE.Vector3(BAKE.cx + 0.35, BAKE.cz + 0.45, 2.6) },
      uWallTop: { value: ARC + WALL * 0.5 },
    },
    vertexShader: /* glsl */ `
      varying vec3 vW;
      varying vec4 vClip;
      void main() {
        vec4 w = modelMatrix * vec4(position, 1.0);
        vW = w.xyz;
        vClip = projectionMatrix * viewMatrix * w;
        gl_Position = vClip;
      }
    `,
    fragmentShader: /* glsl */ `
      uniform sampler2D uShadow;
      uniform vec4 uBake;
      uniform vec3 uVoid;
      uniform vec3 uLight;
      uniform vec3 uFloor;
      uniform vec3 uPool;
      uniform float uWallTop;
      varying vec3 vW;
      varying vec4 vClip;
      void main() {
        // Bayangan panggang: baris atas gambar = sisi -Z three (Blender +Y).
        vec2 uv = vec2((vW.x - uBake.x) / uBake.z + 0.5, 0.5 - (vW.z - uBake.y) / uBake.z);
        // Dicuplik selalu (turunan mip terdefinisi), lalu di luar bidang panggang dipaksa 1.
        float inBake = step(0.0, uv.x) * step(0.0, uv.y) * step(uv.x, 1.0) * step(uv.y, 1.0);
        float sh = mix(1.0, texture2D(uShadow, clamp(uv, 0.0, 1.0)).r, inBake);
        // Hasil bagi Cycles adalah rasio linear, sengaja dikalikan ke warna sRGB tanpa konversi: bayangan tampil
        // lebih lunak dari panggangnya, dan kekuatan 0,62 disetel di atas itu dari tangkapan V19.
        sh = mix(1.0, sh, uBake.w);

        float d = length(vW.xz - uPool.xy);
        float pool = exp(-(d * d) / (uPool.z * uPool.z));
        float h = clamp(vW.y / uWallTop, 0.0, 1.0);
        vec3 floorC = mix(uFloor, uLight, pool * 0.85);
        vec3 wallC = mix(uVoid, uLight, 0.3);
        vec3 c = mix(floorC, wallC, smoothstep(0.0, 0.3, h)) * sh;

        float a = 1.0 - smoothstep(0.15, 1.0, h);
        // Tepi layar: keempat sisi memudar, kanvas tetap transparan di tepinya. Atas juga, supaya lengkungan tidak
        // bertemu seksi di atasnya dengan garis potong (check-layout, sambungan antar seksi).
        vec2 ndc = vClip.xy / vClip.w;
        a *= smoothstep(-1.0, -0.7, ndc.y) * (1.0 - smoothstep(0.6, 1.0, ndc.y));
        a *= 1.0 - smoothstep(0.82, 1.0, abs(ndc.x));
        gl_FragColor = vec4(c, a);
      }
    `,
  });
}
