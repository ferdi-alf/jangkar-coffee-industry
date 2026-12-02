"use client";

import { Canvas, useFrame, useThree, type RootState } from "@react-three/fiber";
import { Suspense, useEffect, useImperativeHandle, useMemo, useRef, useState, type Ref, type RefObject } from "react";
import {
  BufferAttribute,
  Group,
  InstancedBufferAttribute,
  InstancedBufferGeometry,
  Mesh,
  NormalBlending,
  PlaneGeometry,
  Points,
  BufferGeometry,
  ShaderMaterial,
  Vector3,
  Vector4,
  type PerspectiveCamera,
} from "three";

import { loadCupAssets, type CupAssets } from "./assets";
import { beanFloat, cameraOffset, cupFloat, entrance, pointerPush, ramp, smoothFactor } from "./motion";
import { BEANS_DESKTOP, BEANS_PHONE, CAMERA, ENTRANCE, FLOW, PUSH, TIER, type Bean, type BeanGroup } from "./scene";
import { beanFragment, beanVertex, cupFragment, dropFragment, dropVertex, planeVertex } from "./shaders";

/**
 * Panggung cangkir 2.5D (docs/design/pembuka-cangkir.md §5.2). Kanvas transparan; tanah, cahaya, dan
 * kaustik milik CSS. Satuan dunia: 1 = tinggi kotak subjek. Kamera off-axis dengan bidang fokus
 * terkunci di z = 0: cangkir tidak bergeser oleh pointer atau gulir, biji di depan dan di belakangnya
 * bergeser menurut kedalaman.
 */

/** Kotak subjek dalam piksel CSS relatif ke kanvas, ditulis HomeOpening dari tata letak DOM. */
export interface CupFrame {
  cx: number;
  cy: number;
  /** Tinggi kotak subjek. */
  h: number;
  phone: boolean;
}

export type CupMode = "live" | "rest" | "poster" | "poster-phone";

export interface CupHandle {
  /** Pointer ternormalkan -1..1 terhadap pusat cangkir, plus posisinya di kanvas; null = lepas. */
  setPointer: (p: { nx: number; ny: number; x: number; y: number } | null) => void;
  setScroll: (s: number) => void;
  setActive: (on: boolean) => void;
  startEntrance: () => void;
}

interface Live {
  pointer: { nx: number; ny: number; x: number; y: number } | null;
  scroll: number;
  active: boolean;
  t0: number | null;
}

const TAN = Math.tan(((CAMERA.fov / 2) * Math.PI) / 180);
const ORDER: Record<BeanGroup, number> = { far: 1, mid: 4, near: 6 };
const GROUPS: BeanGroup[] = ["far", "mid", "near"];

function beanMesh(beans: Bean[], group: BeanGroup, atlas: CupAssets["beans"]) {
  const plane = new PlaneGeometry(1, 1);
  const geo = new InstancedBufferGeometry();
  geo.index = plane.index;
  geo.setAttribute("position", plane.getAttribute("position"));
  geo.setAttribute("uv", plane.getAttribute("uv"));
  const list = beans.filter((b) => b.group === group);
  geo.instanceCount = list.length;
  geo.setAttribute("aState", new InstancedBufferAttribute(new Float32Array(list.length * 4), 4));
  geo.setAttribute("aLook", new InstancedBufferAttribute(new Float32Array(list.length * 4), 4));
  const mat = new ShaderMaterial({
    vertexShader: beanVertex,
    fragmentShader: beanFragment,
    transparent: true,
    premultipliedAlpha: true,
    blending: NormalBlending,
    depthWrite: false,
    depthTest: false,
    uniforms: { uAtlas: { value: atlas }, uFar: { value: group === "far" ? 1 : 0 } },
  });
  const mesh = new Mesh(geo, mat);
  mesh.frustumCulled = false;
  mesh.renderOrder = ORDER[group];
  return { mesh, list };
}

function dropPoints(count: number, seedBase: number, order: number) {
  const geo = new BufferGeometry();
  const seeds = new Float32Array(count * 4);
  let s = seedBase;
  const rnd = () => {
    s = (s * 16807) % 2147483647;
    return s / 2147483647;
  };
  for (let i = 0; i < count * 4; i++) seeds[i] = rnd();
  geo.setAttribute("position", new BufferAttribute(new Float32Array(count * 3), 3));
  geo.setAttribute("aSeed", new BufferAttribute(seeds, 4));
  const mat = new ShaderMaterial({
    vertexShader: dropVertex,
    fragmentShader: dropFragment,
    transparent: true,
    premultipliedAlpha: true,
    blending: NormalBlending,
    depthWrite: false,
    depthTest: false,
    uniforms: {
      uTips: { value: Array.from({ length: 64 }, () => new Vector4()) },
      uTipZ: { value: new Array(64).fill(0.5) },
      uTime: { value: 0 },
      uPx: { value: 1 },
      uOn: { value: 0 },
    },
  });
  const pts = new Points(geo, mat);
  pts.frustumCulled = false;
  pts.renderOrder = order;
  return pts;
}

type Built = {
  cup: Mesh<PlaneGeometry, ShaderMaterial>;
  back: Points<BufferGeometry, ShaderMaterial>;
  front: Points<BufferGeometry, ShaderMaterial>;
  groups: { mesh: Mesh<InstancedBufferGeometry, ShaderMaterial>; list: Bean[] }[];
};

interface TickContext {
  built: Built;
  frame: RefObject<CupFrame>;
  live: RefObject<Live>;
  m: RefObject<{ nx: number; ny: number; push: { x: number; y: number }[]; frames: number; dtSum: number; tier: number; ready: boolean }>;
  mode: CupMode;
  phone: boolean;
  beans: Bean[];
  root: RefObject<Group | null>;
  inner: RefObject<Group | null>;
  probe: Vector3;
  onReady: () => void;
}

/** Satu bingkai panggung (di luar komponen: objek three diubah di tempat setiap bingkai). */
function tick(state: RootState, delta: number, c: TickContext) {
  const { built, frame, live, m, mode, phone, beans, root, inner, probe, onReady } = c;
  const { camera, size, setDpr } = state;
  const f = frame.current;
  const l = live.current;
  const mm = m.current;
  const h = Math.max(40, f.h);
  const cam = camera as PerspectiveCamera;
  const d = size.height / (h * 2 * TAN);
  const posterMode = mode === "poster" || mode === "poster-phone";
  const rest = mode === "rest";
  const now = performance.now();
  const te = posterMode ? 10 : rest || l.t0 === null ? 0 : (now - l.t0) / 1000;
  const time = posterMode ? 2.0 : rest ? 0 : state.clock.elapsedTime;
  const flowOn = posterMode || rest ? 0 : ramp(te, ENTRANCE.flowMs);
  const dropsOn = rest ? 0 : posterMode ? 1 : ramp(te - ENTRANCE.dropsDelayMs / 1000, 400);
  const floatAmp = posterMode || rest ? 0 : ramp(te, ENTRANCE.floatMs);

  // Kamera: pointer dihaluskan, ponsel ambient, gulir menaikkan kamera; fokus terkunci di z = 0.
  const k = smoothFactor(Math.min(0.1, delta));
  const p = l.pointer;
  mm.nx += ((p && !phone ? p.nx : 0) - mm.nx) * k;
  mm.ny += ((p && !phone ? p.ny : 0) - mm.ny) * k;
  const off =
    posterMode || rest
      ? { tx: 0, ty: 0 }
      : cameraOffset({ nx: mm.nx, ny: mm.ny, scroll: l.scroll, phone, time: state.clock.elapsedTime });
  if (phone && !posterMode && !rest) {
    // Ambient ponsel ikut naik bersama masuk; gulir tetap penuh.
    const amb = cameraOffset({ nx: 0, ny: 0, scroll: 0, phone: true, time: state.clock.elapsedTime });
    off.tx = amb.tx * floatAmp;
    off.ty = amb.ty * floatAmp - Math.min(1, Math.max(0, l.scroll)) * CAMERA.scrollY;
  }
  cam.position.set(off.tx, off.ty, d);
  cam.near = 0.05;
  cam.far = d + 10;
  cam.updateProjectionMatrix();
  const P = cam.projectionMatrix;
  P.elements[8] = (-P.elements[0] * off.tx) / d;
  P.elements[9] = (-P.elements[5] * off.ty) / d;
  cam.projectionMatrixInverse.copy(P).invert();

  const g = root.current!;
  g.position.set((f.cx - size.width / 2) / h, -(f.cy - size.height / 2) / h, 0);
  const fl = cupFloat(time, floatAmp);
  inner.current!.position.set(0, fl.y, 0);
  inner.current!.rotation.set(0, 0, fl.rot + ((posterMode ? 0 : l.scroll) * CAMERA.scrollRotDeg * Math.PI) / 180);

  const cu = (built.cup.material as ShaderMaterial).uniforms;
  cu.uTime.value = time;
  cu.uFlowOn.value = flowOn;
  cu.uCam.value = [off.tx / CAMERA.pointerX, off.ty / CAMERA.pointerX];

  for (const pts of [built.back, built.front]) {
    const u = pts.material.uniforms;
    u.uTime.value = time;
    u.uOn.value = dropsOn;
    u.uPx.value = state.gl.getPixelRatio() * (h / 700);
  }

  // Biji: masuk, melayang, dorongan pointer (tengah saja), di CPU ke atribut.
  const pw = p && !phone && !posterMode ? { x: (p.x - f.cx) / h, y: -(p.y - f.cy) / h } : null;
  for (const grp of built.groups) {
    const st = grp.mesh.geometry.getAttribute("aState") as InstancedBufferAttribute;
    const lk = grp.mesh.geometry.getAttribute("aLook") as InstancedBufferAttribute;
    grp.list.forEach((b, j) => {
      const i = beans.indexOf(b);
      const e = entrance(te, b, i, beans);
      const fb = beanFloat(b, time, floatAmp);
      const push = mm.push[i];
      const target = pw && b.group === "mid" ? pointerPush(b.x, b.y, pw.x, pw.y) : { x: 0, y: 0 };
      push.x += (target.x - push.x) * PUSH.damping;
      push.y += (target.y - push.y) * PUSH.damping;
      st.setXYZW(j, b.x + fb.x + push.x, b.y + fb.y + push.y, Math.min(d - 0.3, b.z + e.dz), (b.rot * Math.PI) / 180 + fb.rot);
      const alpha = rest ? 0 : Math.min(1, e.k * 1.6);
      lk.setXYZW(j, b.size, b.pose, b.blur, alpha);
    });
    st.needsUpdate = true;
    lk.needsUpdate = true;
  }

  if (process.env.NODE_ENV !== "production") {
    const toPx = (v: Vector3) => {
      v.project(cam);
      return [((v.x + 1) / 2) * size.width, ((1 - v.y) / 2) * size.height];
    };
    g.updateMatrixWorld();
    const cupPx = toPx(probe.set(0, 0, 0).applyMatrix4(g.matrixWorld));
    const near = beans.find((b) => b.group === "near")!;
    const nearPx = toPx(probe.set(near.x, near.y, near.z).applyMatrix4(g.matrixWorld));
    (window as unknown as { __cup?: object }).__cup = { tx: off.tx, ty: off.ty, cupPx, nearPx, d };
  }

  // Tier: rata-rata 60 bingkai pertama sesudah masuk.
  if (!posterMode && !rest && l.t0 !== null && mm.frames < TIER.frames) {
    mm.frames += 1;
    mm.dtSum += delta * 1000;
    if (mm.frames === TIER.frames) {
      const avg = mm.dtSum / TIER.frames;
      const nav = navigator as Navigator & { deviceMemory?: number };
      const weak = mm.tier === 0 && ((nav.deviceMemory ?? 8) <= 4 || (navigator.hardwareConcurrency ?? 8) <= 4);
      const slow = avg > (phone ? TIER.phoneMs : TIER.desktopMs);
      const dprBefore = state.gl.getPixelRatio();
      (window as unknown as { __cupFrameMs?: number }).__cupFrameMs = avg;
      let note = "";
      if ((slow || weak) && mm.tier < 2) {
        // Tingkat 1: DPR 1,5, paralaks 2 iterasi, tetes separuh. Tingkat 2: DPR 1. Lalu ukur ulang.
        mm.tier += 1;
        if (mm.tier === 1) {
          setDpr(Math.min(1.5, window.devicePixelRatio));
          cu.uIter.value = TIER.iterations.low;
          for (const pts of [built.back, built.front]) pts.geometry.setDrawRange(0, Math.ceil(pts.geometry.getAttribute("aSeed").count / 2));
        } else {
          setDpr(1);
        }
        note = `, tier turun ke ${mm.tier} (${slow ? "lambat" : "perangkat lemah"})`;
        mm.frames = 0;
        mm.dtSum = 0;
      }
      console.info(`[cangkir] rata-rata 60 bingkai ${avg.toFixed(1)} ms, DPR ${dprBefore}${note}`);
    }
  }

  if (!mm.ready) {
    mm.ready = true;
    requestAnimationFrame(() => onReady());
  }
}

function Scene({
  mode,
  frame,
  live,
  colorUrl,
  onReady,
  onError,
}: {
  mode: CupMode;
  frame: RefObject<CupFrame>;
  live: RefObject<Live>;
  colorUrl: string;
  onReady: () => void;
  onError: (e: unknown) => void;
}) {
  const { gl, size, invalidate } = useThree();
  const [assets, setAssets] = useState<CupAssets | null>(null);
  const phone = mode === "poster-phone" || (mode !== "poster" && frame.current.phone);
  const beans = phone ? BEANS_PHONE : BEANS_DESKTOP;
  const m = useRef({ nx: 0, ny: 0, push: beans.map(() => ({ x: 0, y: 0 })), frames: 0, dtSum: 0, tier: 0, ready: false });

  useEffect(() => {
    let alive = true;
    loadCupAssets(colorUrl, gl)
      .then((a) => alive && setAssets(a))
      .catch((e) => alive && onError(e));
    return () => {
      alive = false;
    };
    // Dimuat sekali.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const built = useMemo<Built | null>(() => {
    if (!assets) return null;
    const { meta } = assets;
    const aspect = meta.aspect;
    const [w2, h2] = meta.sizes["2000"];
    const cupMat = new ShaderMaterial({
      vertexShader: planeVertex,
      fragmentShader: cupFragment,
      transparent: true,
      premultipliedAlpha: true,
      blending: NormalBlending,
      depthWrite: false,
      depthTest: false,
      uniforms: {
        uColor: { value: assets.color },
        uData: { value: assets.data },
        uDepth: { value: assets.depth },
        uTime: { value: 0 },
        uFlowOn: { value: 0 },
        uCam: { value: [0, 0] },
        uPar: { value: phone ? FLOW.parallaxPhone : FLOW.parallax },
        uIter: { value: TIER.iterations.full },
        uShift: { value: [(FLOW.shift * 2000) / w2, (FLOW.shift * 2000) / h2] },
        uHidden: { value: mode === "poster" || mode === "poster-phone" ? 1 : 0 },
      },
    });
    const cup = new Mesh(new PlaneGeometry(aspect, 1), cupMat);
    cup.renderOrder = 3;
    cup.frustumCulled = false;

    const dropCount = phone ? TIER.drops.phone : TIER.drops.desktop;
    const back = dropPoints(dropCount / 2, 11, 2);
    const front = dropPoints(dropCount / 2, 29, 5);
    const tips = meta.tips.slice(0, 64);
    while (tips.length < 64) tips.push(tips[tips.length % Math.max(1, meta.tips.length)]);
    for (const p of [back, front]) {
      const u = p.material.uniforms;
      u.uTips.value = tips.map((t) => {
        const n = Math.hypot(t.dx, t.dy) || 1;
        return new Vector4((t.x - 0.5) * aspect, 0.5 - t.y, t.dx / n, -t.dy / n);
      });
      u.uTipZ.value = tips.map((t) => t.depth);
    }
    const groups = GROUPS.map((g) => beanMesh(beans, g, assets.beans));
    return { cup, back, front, groups };
  }, [assets, beans, mode, phone]);

  useEffect(
    () => () => {
      if (!built) return;
      for (const o of [built.cup, built.back, built.front, ...built.groups.map((g) => g.mesh)]) {
        o.geometry.dispose();
        (o.material as ShaderMaterial).dispose();
      }
    },
    [built],
  );

  const root = useRef<Group>(null);
  const inner = useRef<Group>(null);
  const probe = useMemo(() => new Vector3(), []);

  useFrame((state, delta) => {
    if (!built) return;
    tick(state, delta, { built, frame, live, m, mode, phone, beans, root, inner, probe, onReady });
  });

  useEffect(() => {
    invalidate();
  }, [invalidate, size, built]);

  if (!built) return null;
  return (
    <group ref={root}>
      {built.groups.map((grp) => (
        <primitive key={grp.mesh.uuid} object={grp.mesh} />
      ))}
      <primitive object={built.back} />
      <group ref={inner}>
        <primitive object={built.cup} />
      </group>
      <primitive object={built.front} />
    </group>
  );
}

/** Penggerak bingkai: selama aktif, satu `invalidate` per requestAnimationFrame. */
function Driver({ live }: { live: RefObject<Live> }) {
  const { invalidate } = useThree();
  useEffect(() => {
    let raf = 0;
    const tick = () => {
      if (live.current.active) invalidate();
      raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [invalidate, live]);
  return null;
}

export default function CupStage({
  mode,
  frame,
  colorUrl,
  onReady,
  onError,
  ref,
}: {
  mode: CupMode;
  frame: RefObject<CupFrame>;
  colorUrl: string;
  onReady: () => void;
  onError: (e: unknown) => void;
  ref?: Ref<CupHandle>;
}) {
  const live = useRef<Live>({ pointer: null, scroll: 0, active: true, t0: null });

  useImperativeHandle(
    ref,
    () => ({
      setPointer: (p) => {
        live.current.pointer = p;
      },
      setScroll: (s) => {
        live.current.scroll = s;
      },
      setActive: (on) => {
        live.current.active = on;
      },
      startEntrance: () => {
        if (live.current.t0 === null) live.current.t0 = performance.now();
      },
    }),
    [],
  );

  return (
    <Canvas
      className="aa-cup-canvas"
      frameloop="demand"
      flat
      linear
      // DPR 2 juga di ponsel (pembuka-cangkir.md §3 tier: 2 ke 1,5 ke 1). Dengan batas 1,5 kanvas diam berselisih
      // 3,4/255 dari poster di 390 px (resolusi, bukan posisi); dengan 2 selisihnya 0,96/255. Tier menurunkannya.
      dpr={[1, 2]}
      gl={{ alpha: true, antialias: false, powerPreference: "high-performance", premultipliedAlpha: true }}
      camera={{ fov: CAMERA.fov, near: 0.05, far: 100, position: [0, 0, 5] }}
      onCreated={({ gl }) => gl.setClearColor(0x000000, 0)}
      style={{ position: "absolute", inset: 0 }}
    >
      <Driver live={live} />
      <Suspense fallback={null}>
        <Scene mode={mode} frame={frame} live={live} colorUrl={colorUrl} onReady={onReady} onError={onError} />
      </Suspense>
    </Canvas>
  );
}
