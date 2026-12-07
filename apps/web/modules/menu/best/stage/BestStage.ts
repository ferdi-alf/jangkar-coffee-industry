import {
  BufferAttribute,
  BufferGeometry,
  Group,
  InstancedBufferAttribute,
  InstancedBufferGeometry,
  LinearFilter,
  LinearMipmapLinearFilter,
  LinearSRGBColorSpace,
  Mesh,
  NoColorSpace,
  NormalBlending,
  OrthographicCamera,
  PlaneGeometry,
  Points,
  Scene,
  ShaderMaterial,
  TextureLoader,
  Vector4,
  WebGLRenderer,
  type Texture,
} from "three";

import { settled, stepCam, uvOffset, type Cam } from "@/modules/home/sections/hub-machine/motion";

import { bestFiles, BEAN_ATLAS, BEST_META, ICE_ATLAS, type BestMeta } from "../files";
import type { BestAsset } from "../lib/best-sellers";
import { BEST_MOTION, cupFloat, easeOutBack, flowTime, REST, transition, type TransitionState } from "../motion";
import { FLOW, FRAME, LAYERS, PALETTE, pieces, type Layer } from "./scene";
import { cupFragment, dropFragment, dropVertex, pieceFragment, pieceVertex, planeVertex } from "./shaders";

/**
 * Panggung best seller (docs/design/panggung-best-seller.md §2.3, §3, §5.1). three polos, pola
 * MachineDepthStage: satu kanvas transparan, kamera ortografis dalam px CSS (asal di tengah, y ke atas),
 * semua material premultiplied tanpa uji kedalaman; urutan gambar = urutan lapisan §2.3. Cipratan adalah
 * bagian dari gambar gelas dan "mengalir" lewat peta aliran (revisi Ferdi 2026-12-07: diam tetapi seolah
 * bergerak, menggantikan pita prosedural).
 */

export interface StageInput {
  /** Kamera dari pointer (desktop) atau ayunan (ponsel), satuan -1..1. */
  cam: Cam;
  /** Idle loop berjalan (terlihat, tab aktif, tidak dijeda). */
  playing: boolean;
}

export interface StageOptions {
  host: HTMLElement;
  assets: readonly BestAsset[];
  start: number;
  phone: boolean;
  input: { current: StageInput };
  /** Mode tangkap still: tanpa waktu berjalan, bingkai diam yang sama dengan awal kanvas. */
  still?: boolean;
  onReady: () => void;
  onError: (e: unknown) => void;
}

export interface StageHandle {
  setDrink: (index: number, dir: 1 | -1) => void;
  wake: () => void;
  dispose: () => void;
}

type Uniforms = Record<string, { value: unknown }>;
const rad = (d: number) => (d * Math.PI) / 180;

function prep(tex: Texture, renderer: WebGLRenderer, color: boolean) {
  tex.colorSpace = NoColorSpace;
  tex.premultiplyAlpha = color;
  tex.generateMipmaps = color;
  tex.minFilter = color ? LinearMipmapLinearFilter : LinearFilter;
  tex.magFilter = LinearFilter;
  if (color) tex.anisotropy = Math.min(8, renderer.capabilities.getMaxAnisotropy());
  tex.needsUpdate = true;
  return tex;
}

const material = (vertexShader: string, fragmentShader: string, uniforms: Uniforms) =>
  new ShaderMaterial({
    vertexShader,
    fragmentShader,
    uniforms,
    transparent: true,
    premultipliedAlpha: true,
    blending: NormalBlending,
    depthTest: false,
    depthWrite: false,
  });

export function createBestStage(o: StageOptions): StageHandle {
  const canvas = document.createElement("canvas");
  canvas.className = "bs-canvas";
  canvas.setAttribute("aria-hidden", "true");
  o.host.appendChild(canvas);

  let renderer: WebGLRenderer;
  try {
    renderer = new WebGLRenderer({ canvas, alpha: true, antialias: true, premultipliedAlpha: true, powerPreference: "default", preserveDrawingBuffer: !!o.still });
  } catch (e) {
    canvas.remove();
    o.onError(e);
    return { setDrink: () => undefined, wake: () => undefined, dispose: () => undefined };
  }
  renderer.outputColorSpace = LinearSRGBColorSpace;
  renderer.setClearColor(0x000000, 0);
  const tiers = [2, 1.5, 1].filter((d) => d <= Math.max(1, window.devicePixelRatio || 1));
  let tier = 0;
  renderer.setPixelRatio(tiers[0] ?? 1);

  const frame = o.phone ? FRAME.phone : FRAME.desktop;
  const scene = new Scene();
  const camera = new OrthographicCamera(-1, 1, 1, -1, -10, 10);

  // ---------------------------------------------------------------- objek
  const cupGroup = new Group();
  const pieceGroup = new Group();
  scene.add(pieceGroup, cupGroup);

  const cupMat = material(planeVertex, cupFragment, {
    uColor: { value: null },
    uDepth: { value: null },
    uData: { value: null },
    uOffset: { value: [0, 0] },
    uFlowT: { value: 0 },
    uPeriod: { value: BEST_MOTION.flowPeriodS },
    uShift: { value: FLOW.shift },
    uWobble: { value: FLOW.wobble },
    // Kilau berjalan; di still ia jadi garis diam, jadi dimatikan.
    uGlint: { value: o.still ? 0 : FLOW.glint },
    uBlur: { value: 0 },
    uFlash: { value: 0 },
    uSweep: { value: -1 },
  });
  const cup = new Mesh(new PlaneGeometry(1, 1), cupMat);
  cup.renderOrder = 3;

  // Tetes dari ujung cipratan: anak bidang gelas, jadi ikut pipih, miring, dan melayang.
  const DROPS = o.phone ? 7 : 11;
  const dropGeo = new BufferGeometry();
  const seeds = new Float32Array(DROPS * 4);
  let s = 9173;
  for (let i = 0; i < seeds.length; i++) {
    s = (s * 16807) % 2147483647;
    seeds[i] = s / 2147483647;
  }
  dropGeo.setAttribute("position", new BufferAttribute(new Float32Array(DROPS * 3), 3));
  dropGeo.setAttribute("aSeed", new BufferAttribute(seeds, 4));
  const dropMat = material(dropVertex, dropFragment, {
    uTips: { value: Array.from({ length: FLOW.tips }, () => new Vector4()) },
    uTime: { value: 0 },
    uPx: { value: 1 },
    uOn: { value: 1 },
    uPlane: { value: [1, 1] },
    uBase: { value: [0, 0, 0] },
    uInner: { value: [0, 0, 0] },
    uHi: { value: [0, 0, 0] },
  });
  const drops = new Points(dropGeo, dropMat);
  drops.renderOrder = 6;
  drops.frustumCulled = false;
  cup.add(drops);
  cupGroup.add(cup);

  // Bahan: satu mesh per minuman per lapis; hanya minuman aktif (dan yang keluar) yang tampil.
  type PieceSet = Record<Layer, Mesh<InstancedBufferGeometry, ShaderMaterial>>;
  const pieceSets: PieceSet[] = o.assets.map((asset) => {
    const all = pieces(asset, o.phone);
    const set = {} as PieceSet;
    for (const layer of Object.keys(LAYERS) as Layer[]) {
      const L = LAYERS[layer];
      const list = all.filter((p) => p.layer === layer);
      const plane = new PlaneGeometry(1, 1);
      const geo = new InstancedBufferGeometry();
      geo.index = plane.index;
      geo.setAttribute("position", plane.getAttribute("position"));
      geo.setAttribute("uv", plane.getAttribute("uv"));
      geo.instanceCount = list.length;
      geo.setAttribute("aPos", new InstancedBufferAttribute(new Float32Array(list.flatMap((p) => [p.x, p.y, L.shift, p.seed])), 4));
      geo.setAttribute("aLook", new InstancedBufferAttribute(new Float32Array(list.flatMap((p) => [p.size, p.rot, p.cell, p.kind])), 4));
      const mesh = new Mesh(
        geo,
        material(pieceVertex, pieceFragment, {
          uBeans: { value: null },
          uIce: { value: null },
          uBeanRow: { value: L.beanRow },
          uIceRow: { value: L.iceRow },
          uSoft: { value: L.soft },
          uAlpha: { value: 1 },
          uTime: { value: 0 },
          uScale: { value: 100 },
          uCam: { value: [0, 0] },
          uShiftPx: { value: 0 },
          uSpin: { value: 0 },
        }),
      );
      mesh.renderOrder = L.order;
      mesh.frustumCulled = false;
      mesh.visible = false;
      pieceGroup.add(mesh);
      set[layer] = mesh;
    }
    return set;
  });

  // ---------------------------------------------------------------- tekstur
  const loader = new TextureLoader();
  const textures: ({ color: Texture; depth: Texture; data: Texture } | null)[] = o.assets.map(() => null);
  const loading: (Promise<void> | null)[] = o.assets.map(() => null);
  let meta: BestMeta | null = null;
  let disposed = false;
  let W = 1;
  let H = 1;
  /** Ukuran bidang gelas dan pusat badan relatif pusat bidang, px CSS (dari layout). */
  const plane = { w: 1, h: 1, ox: 0, oy: 0 };

  const wantLarge = () => (o.phone ? false : (renderer.getPixelRatio() * H * frame.cupH) / (meta?.height ?? 0.6) > 1300);
  const loadDrink = (i: number) => {
    if (loading[i]) return loading[i]!;
    const f = bestFiles(o.assets[i]);
    loading[i] = Promise.all([loader.loadAsync(wantLarge() ? f.color2000 : f.color1200), loader.loadAsync(f.depth), loader.loadAsync(f.data)]).then(([c, d, fl]) => {
      if (disposed) {
        c.dispose();
        d.dispose();
        fl.dispose();
        return;
      }
      textures[i] = { color: prep(c, renderer, true), depth: prep(d, renderer, false), data: prep(fl, renderer, false) };
    }).catch((e: unknown) => {
      // Janji gagal tidak disimpan, supaya pilihan berikutnya bisa mencoba lagi.
      loading[i] = null;
      throw e;
    });
    return loading[i]!;
  };

  // ---------------------------------------------------------------- keadaan
  let current = o.start;
  let shown = o.start;
  let next: { index: number; dir: 1 | -1 } | null = null;
  /** Pilihan terakhir pengunjung yang belum dimainkan; satu saja, yang terbaru menang. */
  let wanted: { index: number; dir: 1 | -1 } | null = null;
  let t0 = 0;
  let tr: TransitionState = REST;
  let time = 0;
  let flowT = 0;
  let cam: Cam = { x: 0, y: 0 };
  let raf = 0;
  let last = 0;
  let ready = false;
  const times: number[] = [];

  const setDrops = (asset: BestAsset) => {
    const p = PALETTE[asset];
    dropMat.uniforms.uBase.value = p.base;
    dropMat.uniforms.uInner.value = p.inner;
    dropMat.uniforms.uHi.value = p.hi;
    const tips = meta?.tips?.[asset] ?? [];
    const u = dropMat.uniforms.uTips.value as Vector4[];
    for (let i = 0; i < u.length; i++) {
      const t = tips[i % Math.max(1, tips.length)];
      if (t) u[i].set(t[0], t[1], t[2], t[3]);
    }
    dropMat.uniforms.uOn.value = tips.length ? 1 : 0;
  };
  const showCup = (i: number) => {
    const t = textures[i];
    if (!t) return;
    cupMat.uniforms.uColor.value = t.color;
    cupMat.uniforms.uDepth.value = t.depth;
    cupMat.uniforms.uData.value = t.data;
    setDrops(o.assets[i]);
    shown = i;
    o.host.dataset.drink = String(i);
  };

  const layout = () => {
    W = Math.max(1, canvas.clientWidth);
    H = Math.max(1, canvas.clientHeight);
    renderer.setSize(W, H, false);
    camera.left = -W / 2;
    camera.right = W / 2;
    camera.top = H / 2;
    camera.bottom = -H / 2;
    camera.updateProjectionMatrix();
    if (!meta) return;
    const cupH = frame.cupH * H;
    const planeH = cupH / meta.height;
    const planeW = planeH * meta.aspect;
    const A = rad(meta.axisDeg);
    const len = meta.height;
    // Pusat badan gelas di bingkai gambar (0..1, y ke bawah) lalu ke px relatif pusat bidang.
    const bx = meta.rim.cx + (Math.cos(A) * len * 0.5) / meta.aspect;
    const by = meta.rim.cy + Math.sin(A) * len * 0.5;
    plane.w = planeW;
    plane.h = planeH;
    plane.ox = -(bx - 0.5) * planeW;
    plane.oy = (by - 0.5) * planeH;
    cupGroup.position.set((frame.cx - 0.5) * W, (0.5 - frame.cy) * H, 0);
    pieceGroup.position.copy(cupGroup.position);
    dropMat.uniforms.uPlane.value = [planeW, planeH];
    dropMat.uniforms.uPx.value = renderer.getPixelRatio() * Math.min(1.4, H / 700);
    for (const set of pieceSets) for (const m of Object.values(set)) m.material.uniforms.uScale.value = cupH;
  };

  const apply = () => {
    const playingTime = time;
    const fl = o.still ? { y: 0, rotDeg: 0 } : cupFloat(playingTime);
    const dir = next?.dir ?? 1;
    cupGroup.rotation.z = rad(fl.rotDeg + tr.tiltDeg * dir);
    cupGroup.position.y = (0.5 - frame.cy) * H - fl.y;
    // Pipih dan skala di sekitar pusat badan gelas (asal grup), bukan pusat bidang gambar.
    const sx = tr.squash * tr.scale;
    cup.scale.set(plane.w * sx, plane.h * tr.scale, 1);
    cup.position.set(plane.ox * sx, plane.oy * tr.scale, 0);
    cupMat.uniforms.uBlur.value = tr.blurPx / Math.max(1, plane.w * sx);
    cupMat.uniforms.uFlash.value = tr.flash;
    cupMat.uniforms.uSweep.value = next ? -0.3 + ((performance.now() - t0) / BEST_MOTION.transitionMs) * 2.0 : -1;
    cupMat.uniforms.uOffset.value = uvOffset(cam);
    cupMat.uniforms.uFlowT.value = flowT;
    dropMat.uniforms.uTime.value = flowT;
    // Tetes pudar saat kabur memuncak, supaya pergantian titik ujung tidak terlihat.
    dropMat.uniforms.uOn.value = (meta?.tips?.[o.assets[shown]]?.length ? 1 : 0) * (1 - Math.max(0, tr.amount));
    // Bahan: lama terlempar searah putaran, baru masuk dari sisi berlawanan.
    const p = next ? Math.min(1, (performance.now() - t0) / BEST_MOTION.transitionMs) : 1;
    pieceSets.forEach((set, i) => {
      let visible = false;
      let shift = 0;
      let alpha = 1;
      let spin = 0;
      if (!next && i === current) visible = true;
      else if (next && i === current && p < 0.62) {
        visible = true;
        const k = p / 0.62;
        shift = dir * W * 0.55 * k * k;
        alpha = 1 - k;
        spin = k * 2.2;
      } else if (next && i === next.index && p > 0.38) {
        visible = true;
        const k = (p - 0.38) / 0.62;
        shift = -dir * W * 0.5 * (1 - easeOutBack(k));
        alpha = Math.min(1, k * 1.6);
        spin = -(1 - k) * 2.2;
      }
      for (const m of Object.values(set)) {
        m.visible = visible;
        const u = m.material.uniforms;
        u.uTime.value = playingTime;
        u.uCam.value = [cam.x, cam.y];
        u.uShiftPx.value = shift;
        u.uAlpha.value = alpha;
        u.uSpin.value = spin;
      }
    });
  };

  const render = () => {
    apply();
    renderer.render(scene, camera);
  };

  const finish = () => {
    if (!next) return;
    current = next.index;
    next = null;
    tr = REST;
    o.host.dataset.phase = "idle";
    pump();
  };

  /**
   * Mainkan pilihan terakhir bila panggung diam. Dibandingkan dengan tempat panggung AKAN berakhir, bukan
   * `current` yang baru berubah di `finish`: kembali ke minuman semula di tengah transisi tetap dimainkan
   * sesudahnya, jadi kanvas tidak pernah berhenti di minuman lain dari namanya (review 2026-12-07).
   */
  const pump = () => {
    if (disposed || !ready || next || !wanted) return;
    const w = wanted;
    if (w.index === current) {
      wanted = null;
      return;
    }
    if (!textures[w.index]) {
      loadDrink(w.index).then(pump, (e: unknown) => !disposed && o.onError(e));
      return;
    }
    wanted = null;
    next = w;
    // Mode tangkap still: loop tidak berjalan, jadi transisi dituntaskan di bingkai berikutnya.
    t0 = performance.now() - (o.still ? BEST_MOTION.transitionMs * 2 : 0);
    o.host.dataset.phase = "out";
    wake();
  };

  const begin = (index: number, dir: 1 | -1) => {
    wanted = { index, dir };
    pump();
  };

  const loop = (now: number) => {
    raf = 0;
    if (disposed || !ready) return;
    const dt = last ? Math.min(0.1, (now - last) / 1000) : 1 / 60;
    last = now;
    const inp = o.input.current;
    if (next) {
      const p = (now - t0) / BEST_MOTION.transitionMs;
      tr = transition(p);
      if (tr.swapped && shown !== next.index) {
        showCup(next.index);
        o.host.dataset.phase = "in";
      }
      if (p >= 1) finish();
    }
    const running = !o.still && (inp.playing || !!next);
    if (running) {
      if (inp.playing) time += dt;
      flowT = flowTime(flowT, dt, next ? tr.flowBoost : 1);
    }
    const target = o.still ? { x: 0, y: 0 } : inp.cam;
    if (!settled(cam, target)) cam = stepCam(cam, target, dt);
    render();

    // Tier: rata-rata 60 bingkai di atas ambang turunkan DPR (pembuka-cangkir.md §5).
    if (running && inp.playing) {
      times.push(dt * 1000);
      if (times.length >= 60) {
        const avg = times.reduce((a, b) => a + b, 0) / times.length;
        times.length = 0;
        if (avg > (o.phone ? 24 : 22) && tier < tiers.length - 1) {
          tier++;
          renderer.setPixelRatio(tiers[tier]);
          layout();
          o.host.dataset.tier = String(tier);
        }
      }
    }
    if (running || !settled(cam, target)) raf = requestAnimationFrame(loop);
    else last = 0;
  };

  const wake = () => {
    if (!raf && !disposed && ready) raf = requestAnimationFrame(loop);
  };

  // ---------------------------------------------------------------- muat
  Promise.all([
    fetch(BEST_META).then((r) => {
      if (!r.ok) throw new Error(`best.json HTTP ${r.status}`);
      return r.json() as Promise<BestMeta>;
    }),
    loader.loadAsync(BEAN_ATLAS),
    loader.loadAsync(ICE_ATLAS),
  ])
    .then(async ([m, beans, ice]) => {
      if (disposed) return;
      meta = m;
      layout();
      prep(beans, renderer, true);
      prep(ice, renderer, true);
      for (const set of pieceSets) {
        for (const mesh of Object.values(set)) {
          mesh.material.uniforms.uBeans.value = beans;
          mesh.material.uniforms.uIce.value = ice;
        }
      }
      await loadDrink(current);
      if (disposed) return;
      // Pilihan yang dibuat sebelum siap: tampil langsung di minuman itu, jangan memudar masuk di minuman
      // lama lalu berganti (still pilihan tetap terlihat sampai kanvas siap).
      while (wanted && wanted.index !== current) {
        const w = wanted.index;
        await loadDrink(w);
        if (disposed) return;
        current = w;
      }
      wanted = null;
      showCup(current);
      o.host.dataset.phase = "idle";
      // Panaskan shader sebelum transisi pertama.
      renderer.compile(scene, camera);
      ready = true;
      render();
      requestAnimationFrame(() => !disposed && o.onReady());
      wake();
      // Pilihan yang dibuat sebelum kanvas siap (ponsel 4G: pemilih tepat di bawah panggung).
      pump();
      // Dua minuman lainnya saat senggang.
      const idle = (window as Window & { requestIdleCallback?: (cb: () => void) => number }).requestIdleCallback ?? ((cb: () => void) => window.setTimeout(cb, 300));
      idle(() => o.assets.forEach((_, i) => !disposed && void loadDrink(i)));
    })
    .catch((e) => !disposed && o.onError(e));

  const ro = new ResizeObserver(() => {
    layout();
    if (ready) render();
  });
  ro.observe(canvas);
  const onLost = (e: Event) => {
    e.preventDefault();
    o.onError(new Error("konteks WebGL hilang"));
  };
  canvas.addEventListener("webglcontextlost", onLost);

  if (process.env.NODE_ENV !== "production" || o.still) {
    (window as unknown as { __best?: unknown }).__best = { get phase() { return o.host.dataset.phase; }, get tier() { return tier; } };
  }

  return {
    setDrink: (index, dir) => begin(index, dir),
    wake,
    dispose: () => {
      disposed = true;
      if (raf) cancelAnimationFrame(raf);
      ro.disconnect();
      canvas.removeEventListener("webglcontextlost", onLost);
      for (const t of textures) {
        t?.color.dispose();
        t?.depth.dispose();
        t?.data.dispose();
      }
      for (const set of pieceSets) {
        for (const m of Object.values(set)) {
          m.geometry.dispose();
          m.material.dispose();
        }
      }
      (pieceSets[0]?.far.material.uniforms.uBeans.value as Texture | null)?.dispose();
      (pieceSets[0]?.far.material.uniforms.uIce.value as Texture | null)?.dispose();
      dropGeo.dispose();
      dropMat.dispose();
      cupMat.dispose();
      cup.geometry.dispose();
      renderer.dispose();
      renderer.forceContextLoss();
      canvas.remove();
    },
  };
}
