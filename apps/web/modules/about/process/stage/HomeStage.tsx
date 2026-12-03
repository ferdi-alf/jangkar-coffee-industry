"use client";

import { Environment, Lightformer, useGLTF, useTexture } from "@react-three/drei";
import { Canvas, createPortal, useFrame, useThree, type RootState } from "@react-three/fiber";
import {
  Suspense,
  useEffect,
  useMemo,
  useRef,
  useState,
  type MutableRefObject,
  type RefObject,
} from "react";
import * as THREE from "three";

import { LABEL_POINTS } from "@/modules/machine/scene";
import { BAKE, floorGeometry, floorMaterial, SHADOW_SRC } from "./studio-floor";
import { labelAlpha, poseAt } from "./timeline";

/**
 * Panggung 3D arah A "Lantai sangrai", milik arah A sendiri (arah B tetap memakai MachineStage bersama).
 *
 * Ruang (Ferdi, 2026-12-01): bukan ruangan sungguhan. Tidak ada dinding, lantai bertekstur, atau jendela; ruang
 * kosong yang hanya bermain cahaya dan bayangan, dalam warna situs. Revisi gate F-05 (2026-12-03, "kedalaman ruangan
 * ... bayangan rill"): lantai studio yang melengkung naik jadi latar, sewarna ruang, dengan bayangan mesin dipanggang
 * Cycles (studio-floor.ts). Tepinya memudar ke transparan, jadi latar CSS (.aa-stage3d dan .aa-glow) tetap tampil di
 * tepi panggung tanpa garis batas.
 *
 * Gerak: mesin tidak diurai. Kamera dari timeline.ts, ditambah api di drum dan pengaduk berputar di bak. Kanvas
 * hanya menggambar saat ada yang berubah (frameloop demand).
 *
 * Bayangan: dipanggang Cycles ke tekstur lantai (tools/blender/roaster_floor.py), cahaya matahari lunak searah lampu
 * kunci. Bayangan lampu sorot waktu nyata tetap dicabut (Ferdi, 2026-12-01: "bayangan yang di mesin roaster itu
 * aneh"): dari kamera rendah ia memanjang jadi garis gelap tipis dan bertepi keras di ponsel. Tanpa peta bayangan.
 *
 * Siap sebelum tampil: shader dikompilasi lebih dulu, tekstur lantai termuat, beberapa frame digambar, baru kanvas
 * ditampilkan. Poster diambil dari render ini sendiri (mode poster), jadi peralihannya tak terlihat.
 */

export type StageJourney = {
  k: number;
  px: number;
  py: number;
  phone: boolean;
  visible: boolean;
  invalidate: (() => void) | null;
  frameAt: number;
  glOk: boolean;
  /** mode poster: kamera pembuka tanpa geser dan dengan zoom tetap, untuk diambil sebagai gambar */
  poster: null | { zoom: number };
};

export const FOV = THREE.MathUtils.radToDeg(2 * Math.atan(18 / 70));
const ROASTER = "/arah/roaster.glb";
export const DRACO = "/arah/draco/";

type Overlay = { labels: RefObject<HTMLDivElement | null> | null; glow: RefObject<HTMLDivElement | null> | null };

type Rig = {
  root: THREE.Object3D;
  center: THREE.Vector3;
  pivot: THREE.Group;
  glass: THREE.MeshStandardMaterial | null;
};

/** Skala pantulan lingkungan untuk material mesin, dikalikan ke nilai per material di bawah. */
const MACHINE_ENV = 0.9;

/**
 * Three r170 memakai scene.environmentIntensity dan MENGABAIKAN envMapIntensity milik material yang tidak punya
 * envMap sendiri. Supaya tiap material mesin bisa disetel terpisah, peta lingkungan dipasang ke setiap material
 * sekali, begitu Environment selesai dibuat.
 */
function bindEnvironment(scene: THREE.Scene) {
  const env = scene.environment;
  if (!env) return false;
  scene.traverse((o) => {
    const mesh = o as THREE.Mesh;
    if (!mesh.isMesh) return;
    for (const mat of Array.isArray(mesh.material) ? mesh.material : [mesh.material]) {
      const m = mat as THREE.MeshStandardMaterial;
      if (m.isMeshStandardMaterial && !m.envMap) {
        m.envMap = env;
        m.needsUpdate = true;
      }
    }
  });
  return true;
}

/**
 * Menyetel material GLB untuk render waktu nyata.
 *
 * Putaran "plastik" (Ferdi, 2026-12-01): cat hitam yang kasar (0,58) tanpa lapisan bening hanya memantulkan kabut
 * rata, jadi silinder terbaca hitam datar seperti plastik cetak. Cat mesin sungguhan adalah cat bakar di atas baja:
 * dasar agak kasar, lapisan bening tipis yang memantulkan kotak cahaya sebagai garis tajam. Stainless yang
 * kekasarannya dari peta dikalikan faktor di bawah 1, supaya terbaca baja sikat, bukan putih doff.
 */
function tune(mat: THREE.Material) {
  const m = mat as THREE.MeshPhysicalMaterial;
  const name = (mat.name || "").split(".")[0];
  const set = (roughness: number | null, env: number, clearcoat = 0, coatRoughness = 0.1) => {
    if (roughness !== null) m.roughness = roughness;
    m.envMapIntensity = env * MACHINE_ENV;
    if ("clearcoat" in m) {
      m.clearcoat = clearcoat;
      m.clearcoatRoughness = coatRoughness;
    }
  };
  switch (name) {
    case "cat-hitam":
      set(0.46, 1.0, 0.55, 0.14);
      if (m.normalScale) m.normalScale.setScalar(1.4);
      break;
    case "hitam-satin":
      set(0.4, 1.0, 0.35, 0.18);
      break;
    case "corong-hitam":
      set(0.36, 1.0, 0.6, 0.1);
      break;
    case "stainless":
      // Faktor dikalikan peta kekasaran. 1 dengan lingkungan terang membuat sisi drum putih doff; 0,5 dengan
      // lingkungan gelap membuatnya cermin gelap. 0,8 meratakan pantulan jadi perak sikat dengan gradasi lembut.
      set(m.roughnessMap ? 0.8 : null, 1.6);
      break;
    case "stainless-terang":
      set(0.14, 1.35);
      break;
    case "stainless-cermin":
      set(null, 1.45);
      break;
    case "logam-panas":
      set(null, 1.15);
      break;
    case "kuningan":
      set(0.24, 1.35, 0.3, 0.08);
      break;
    case "motor-biru":
      set(0.32, 1.0, 0.4, 0.1);
      break;
    case "aluminium":
    case "lantai-berlubang":
      set(null, 1.2);
      break;
    case "muka-panel":
    case "plastik-abu":
    case "tinta-label":
      set(0.5, 0.8);
      break;
    default:
      m.envMapIntensity = MACHINE_ENV;
  }
  mat.needsUpdate = true;
}

/** Menyiapkan salinan model khusus arah A: material sendiri, poros pengaduk, bayangan, dan titik biji. */
function buildRig(source: THREE.Object3D): Rig {
  const root = source.clone(true);
  root.traverse((o) => {
    const mesh = o as THREE.Mesh;
    if (!mesh.isMesh) return;
    mesh.material = Array.isArray(mesh.material)
      ? mesh.material.map((m) => m.clone())
      : mesh.material.clone();
    // AO verteks (F-05 T12): bagian besar membawa COLOR_0, warna dasar dikalikan dengannya. GLTFLoader biasanya
    // sudah menyalakannya; dinyatakan di sini supaya salinan material tidak pernah kehilangan AO-nya.
    const hasAo = !!mesh.geometry.getAttribute("color");
    (Array.isArray(mesh.material) ? mesh.material : [mesh.material]).forEach((m) => {
      tune(m);
      if (hasAo && !(m as THREE.MeshStandardMaterial).vertexColors) {
        (m as THREE.MeshStandardMaterial).vertexColors = true;
        m.needsUpdate = true;
      }
    });
  });
  root.updateMatrixWorld(true);
  const box = new THREE.Box3().setFromObject(root);
  const center = box.getCenter(new THREE.Vector3());

  const groups: Partial<Record<string, THREE.Object3D>> = {};
  root.traverse((o) => {
    const m = /^grup-(\w+)/.exec(o.name);
    if (m) groups[m[1]] = o;
  });

  // Lengan pengaduk berputar mengelilingi pusat bak pendingin.
  const pivot = new THREE.Group();
  pivot.position.set(0, 0, 0.76);
  const movers: THREE.Object3D[] = [];
  root.traverse((o) => {
    if (/^(lengan-pengaduk|sirip-pengaduk|poros-pengaduk)/.test(o.name)) movers.push(o);
  });
  for (const o of movers) {
    o.position.sub(pivot.position);
    pivot.add(o);
  }
  (groups.bak ?? root).add(pivot);

  let glass: THREE.MeshStandardMaterial | null = null;
  root.traverse((o) => {
    const mesh = o as THREE.Mesh;
    if (mesh.isMesh && /^kaca-intip/.test(mesh.name)) {
      glass = mesh.material as THREE.MeshStandardMaterial;
      glass.emissive = new THREE.Color("#ff6a1a");
      glass.emissiveIntensity = 0;
    }
  });

  return {
    root,
    center,
    pivot,
    glass,
  };
}

const TRAY = 300;

function rand(seed: number) {
  let s = seed;
  return () => {
    s = (s * 16807) % 2147483647;
    return (s - 1) / 2147483646;
  };
}

/** Biji: elipsoid kecil dengan alur, satu draw call per kelompok (InstancedMesh). */
function beanGeometry() {
  const g = new THREE.SphereGeometry(1, 12, 8);
  const p = g.attributes.position;
  for (let i = 0; i < p.count; i++) {
    const x = p.getX(i);
    const y = p.getY(i);
    const z = p.getZ(i);
    const crease = Math.exp(-(x * x) / 0.02) * Math.max(0, y) * 0.35;
    p.setXYZ(i, x * 1.0, y * 0.62 - crease, z * 0.78);
  }
  g.computeVertexNormals();
  return g;
}

type TickContext = {
  journey: MutableRefObject<StageJourney>;
  rig: Rig;
  s: MutableRefObject<{ k: number; px: number; py: number; t: number; first: boolean; env: boolean; gx: number; gy: number }>;
  tmp: { m: THREE.Matrix4; q: THREE.Quaternion; e: THREE.Euler; v: THREE.Vector3; sc: THREE.Vector3; p: THREE.Vector3 };
  ember: RefObject<THREE.PointLight | null>;
  tray: RefObject<THREE.InstancedMesh | null>;
  trayBeans: { x: number; z: number; y: number; rx: number; ry: number; delay: number }[];
  overlay: Overlay;
  onFirstFrame: () => void;
};

/** Satu frame panggung: kamera dari linimasa, api, biji, label, kolam cahaya latar, dan keputusan menggambar lagi. */
function tick(state: RootState, delta: number, c: TickContext) {
  const { journey, rig, s, tmp, ember, tray, trayBeans, overlay, onFirstFrame } = c;
  const j = journey.current;
  const st = s.current;
  if (!st.env) st.env = bindEnvironment(state.scene);
  const dt = Math.min(delta, 1 / 30);
  st.t += dt;
  if (j.poster) {
    st.k = 0;
    st.px = st.py = 0;
  } else if (st.first || Math.abs(j.k - st.k) > 2.5) {
    st.k = j.k;
  } else {
    // Peredam tipis di atas pemutar babak: hanya meratakan frame, temponya tetap milik pemutar.
    st.k = THREE.MathUtils.damp(st.k, j.k, 7, dt);
  }
  st.first = false;
  const settledK = Math.abs(j.k - st.k) < 0.0004;
  if (!j.poster) {
    st.px = THREE.MathUtils.damp(st.px, j.px, 2.4, dt);
    st.py = THREE.MathUtils.damp(st.py, j.py, 2.4, dt);
  }
  const pose = poseAt(st.k, j.phone, { center: rig.center.toArray() });

  // Kamera: posisi sferis di sekitar titik bidik, goyang tipis mengikuti pointer hanya di pembuka (desktop).
  const cam = state.camera as THREE.PerspectiveCamera;
  const target = tmp.v.set(pose.target[0], pose.target[1], pose.target[2]);
  const az = THREE.MathUtils.degToRad(pose.azimuth);
  const el = THREE.MathUtils.degToRad(pose.elevation);
  const pos = tmp.p
    .set(Math.sin(az) * Math.cos(el), Math.sin(el), Math.cos(az) * Math.cos(el))
    .multiplyScalar(pose.distance)
    .add(target);
  const sway = j.phone || j.poster ? 0 : Math.max(0, 1 - st.k * 1.5);
  if (sway > 0) {
    const right = tmp.sc.set(Math.cos(az), 0, -Math.sin(az));
    pos.addScaledVector(right, st.px * 0.035 * pose.distance * sway);
    pos.y += st.py * 0.016 * pose.distance * sway;
  }
  cam.position.copy(pos);
  cam.up.set(0, 1, 0);
  cam.lookAt(target);
  if (pose.roll) cam.rotateZ(THREE.MathUtils.degToRad(pose.roll));
  const zoom = j.poster ? j.poster.zoom : pose.zoom;
  const sx = j.poster ? 0 : pose.sx;
  const sy = j.poster ? 0 : pose.sy;
  cam.fov = THREE.MathUtils.radToDeg(2 * Math.atan(Math.tan(THREE.MathUtils.degToRad(FOV / 2)) / zoom));
  const { width, height } = state.size;
  cam.setViewOffset(width, height, -sx * width, -sy * height, width, height);
  cam.updateProjectionMatrix();
  cam.updateMatrixWorld();

  // Kolam cahaya latar (CSS) mengikuti titik bidik di layar, sedikit di atasnya: cahaya selalu di belakang mesin.
  const glow = overlay.glow?.current;
  if (glow) {
    const g = tmp.sc.set(pose.target[0], pose.target[1] + 0.25, pose.target[2]).project(cam);
    const gx = ((g.x + 1) / 2) * width;
    const gy = ((1 - g.y) / 2) * height;
    if (Math.abs(gx - st.gx) > 0.5 || Math.abs(gy - st.gy) > 0.5) {
      st.gx = gx;
      st.gy = gy;
      glow.style.transform = `translate3d(${gx.toFixed(1)}px, ${gy.toFixed(1)}px, 0)`;
    }
  }

  // Api di drum: kaca intip menyala hangat, bergetar pelan seperti nyala.
  const heat = pose.heat;
  const flicker = 1 + 0.18 * Math.sin(st.t * 13) + 0.1 * Math.sin(st.t * 7.3 + 1.2);
  if (rig.glass) rig.glass.emissiveIntensity = heat * 2.2 * flicker;
  if (ember.current) ember.current.intensity = heat * 3.2 * flicker;

  // Biji sangrai turun ke bak dari pintu drum, lalu diaduk lengan yang berputar.
  if (tray.current) {
    const pour = pose.tray;
    tray.current.count = pour > 0.01 ? TRAY : 0;
    if (tray.current.count) {
      trayBeans.forEach((b, i) => {
        const q = Math.min(1, Math.max(0, (pour * 1.7 - b.delay) / 0.6));
        const land = 1 - (1 - q) ** 3;
        tmp.e.set(b.rx, b.ry, 0);
        tmp.q.setFromEuler(tmp.e);
        tmp.sc.setScalar(q > 0 ? 0.0115 : 0);
        tmp.m.compose(tmp.v.set(b.x, b.y + (1 - land) * 0.35, b.z), tmp.q, tmp.sc);
        tray.current!.setMatrixAt(i, tmp.m);
      });
      tray.current.instanceMatrix.needsUpdate = true;
      rig.pivot.rotation.y -= dt * 1.1 * pour;
    }
  }

  // Label HTML (desktop) ditulis langsung ke DOM dari titik 3D.
  const root = overlay.labels?.current;
  if (root) {
    for (const el of root.children as HTMLCollectionOf<HTMLElement>) {
      const id = el.dataset.label!;
      const def = LABEL_POINTS[id];
      if (!def) continue;
      const p = tmp.p.set(def.point[0], def.point[1], def.point[2]).project(cam);
      const x = ((p.x + 1) / 2) * width;
      const y = ((1 - p.y) / 2) * height;
      const alpha = j.poster || p.z >= 1 ? 0 : labelAlpha(id, st.k, j.phone);
      const side = x > width * 0.58 ? "left" : "right";
      if (el.dataset.side !== side) el.dataset.side = side;
      const on = alpha > 0.5 ? "true" : "false";
      if (el.dataset.on !== on) el.dataset.on = on;
      el.style.transform = `translate3d(${x.toFixed(1)}px, ${y.toFixed(1)}px, 0)`;
      el.style.opacity = alpha.toFixed(2);
    }
  }

  j.frameAt = performance.now();
  j.glOk = !state.gl.getContext().isContextLost();
  onFirstFrame();

  // Terus menggambar hanya selama ada yang bergerak dan panggung terlihat.
  const pointerMoving = sway > 0 && (Math.abs(st.px - j.px) > 0.001 || Math.abs(st.py - j.py) > 0.001);
  const animating = heat > 0.01 || pose.tray > 0.01;
  if (j.visible && !j.poster && (!settledK || pointerMoving || animating)) state.invalidate();
}

function Machine({
  journey,
  overlay,
  onFirstFrame,
}: {
  journey: MutableRefObject<StageJourney>;
  overlay: Overlay;
  onFirstFrame: () => void;
}) {
  const { scene: source } = useGLTF(ROASTER, DRACO);
  const rig = useMemo(() => buildRig(source), [source]);
  const ember = useRef<THREE.PointLight>(null);
  const tray = useRef<THREE.InstancedMesh>(null);
  const bean = useMemo(() => beanGeometry(), []);
  const s = useRef({ k: journey.current.k, px: 0, py: 0, t: 0, first: true, env: false, gx: -1, gy: -1 });
  const tmp = useMemo(
    () => ({ m: new THREE.Matrix4(), q: new THREE.Quaternion(), e: new THREE.Euler(), v: new THREE.Vector3(), sc: new THREE.Vector3(), p: new THREE.Vector3() }),
    [],
  );

  // Biji sangrai di bak: tersebar di cincin antara poros dan dinding bak, anak dari poros pengaduk.
  const trayBeans = useMemo(() => {
    const r = rand(7);
    return Array.from({ length: TRAY }, () => {
      const radius = Math.sqrt(r() * (0.38 ** 2 - 0.07 ** 2) + 0.07 ** 2);
      const a = r() * Math.PI * 2;
      return {
        x: Math.cos(a) * radius,
        z: Math.sin(a) * radius,
        y: 0.597 + r() * 0.014,
        rx: r() * 6.28,
        ry: r() * 6.28,
        delay: r() * 0.55,
      };
    });
  }, []);
  const camera = useThree((st) => st.camera);
  const size = useThree((st) => st.size);
  useEffect(() => {
    if (process.env.NODE_ENV === "production") return;
    // Probe dev untuk verifikasi sekali jalan: kotak layar mesin, dibandingkan dengan teks dan tepi layar.
    const w = window as Window & { __aaProbe?: () => { x0: number; y0: number; x1: number; y1: number } };
    w.__aaProbe = () => {
      const box = new THREE.Box3();
      rig.root.traverse((o) => {
        const mesh = o as THREE.Mesh;
        if (mesh.isMesh) box.expandByObject(mesh);
      });
      const pts = [0, 1].flatMap((a) => [0, 1].flatMap((b) => [0, 1].map((c) => new THREE.Vector3(a ? box.max.x : box.min.x, b ? box.max.y : box.min.y, c ? box.max.z : box.min.z).project(camera))));
      const xs = pts.map((p) => ((p.x + 1) / 2) * size.width);
      const ys = pts.map((p) => ((1 - p.y) / 2) * size.height);
      return { x0: Math.min(...xs), y0: Math.min(...ys), x1: Math.max(...xs), y1: Math.max(...ys) };
    };
    return () => {
      delete w.__aaProbe;
    };
  }, [rig, camera, size]);

  useFrame((state, delta) =>
    tick(state, delta, { journey, rig, s, tmp, ember, tray, trayBeans, overlay, onFirstFrame }),
  );

  return (
    <>
      <primitive object={rig.root} />
      <Floor />
      <pointLight ref={ember} position={[0, 0.95, 0.36]} color="#ff7a2a" distance={1.4} decay={2} intensity={0} />
      {/* Biji di bak menumpang poros pengaduk, jadi ikut berputar bersama lengannya. */}
      {createPortal(
        <instancedMesh ref={tray} args={[bean, undefined, TRAY]} count={0} frustumCulled={false}>
          <meshStandardMaterial color="#3a2417" roughness={0.5} />
        </instancedMesh>,
        rig.pivot,
      )}
    </>
  );
}

/**
 * Lantai studio dengan bayangan panggang (F-05 T16): lengkungan cyclorama sewarna ruang
 * situs, bayangan dan AO mesin dari Cycles. Lihat studio-floor.ts. Menggantikan kolam cahaya dan bayangan kontak
 * (ContactShadows): bayangan panggang sudah memuat gelap kontak di kaki mesin, tanpa render ke tekstur saat siap.
 */
function Floor() {
  // Pengali abu, data bukan warna: tanpa konversi sRGB.
  const shadow = useTexture(SHADOW_SRC, (t) => {
    t.colorSpace = THREE.NoColorSpace;
    t.anisotropy = 4;
  });
  const geometry = useMemo(() => floorGeometry(), []);
  const material = useMemo(() => floorMaterial(shadow), [shadow]);
  useEffect(
    () => () => {
      geometry.dispose();
      material.dispose();
    },
    [geometry, material],
  );
  return <mesh geometry={geometry} material={material} position={[BAKE.cx, 0, BAKE.cz]} renderOrder={-1} />;
}

/**
 * Cahaya studio: lampu kunci dari depan atas sisi kamera pembuka, lampu tepi dari kiri belakang supaya siluet hitam
 * mesin lepas dari latar, dan pengisi hangat yang rendah. Tidak ada lampu yang memberi bayangan: bayangan hanya
 * bayangan panggang di lantai (Floor). Pengisi hemisfer diturunkan (0,5 ke 0,22) pada putaran "plastik": pengisi rata
 * menghapus beda terang sisi yang menghadap lampu dan yang membelakanginya.
 */
function Lights() {
  const spot = useRef<THREE.SpotLight>(null);
  const aim = useRef<THREE.Object3D>(null);
  useEffect(() => {
    if (spot.current && aim.current) spot.current.target = aim.current;
  }, []);
  return (
    <>
      <object3D ref={aim} position={[0, 0.9, 0.1]} />
      {/* Elevasi 58 derajat, searah matahari panggang lantai (tools/blender/roaster_floor.py), jadi terang mesin dan
          bayangan di lantai datang dari lampu yang sama (F-05 T16; sebelumnya 51 derajat dari [2.6, 6.4, 3.8]). */}
      <spotLight ref={spot} position={[2.16, 6.92, 3.18]} angle={0.55} penumbra={0.9} intensity={185} decay={2} color="#fff6ea" />
      <directionalLight position={[-3.5, 4, -4.5]} intensity={1.4} color="#fff1e2" />
      <hemisphereLight args={["#fbf6ef", "#b9ab98", 0.22]} />
    </>
  );
}

/**
 * Lingkungan pantulan: studio GELAP dengan kotak cahaya tajam. Latar terang lama (#cfc6bb) membuat logam memantulkan
 * bidang abu rata dan cat hitam memantulkan kabut, dua sebab utama kesan plastik. Dengan latar gelap, tiap kotak
 * cahaya jadi garis kilap yang jelas di silinder, dan stainless punya gelap terang seperti logam sungguhan.
 * Garis tegak di depan kanan sengaja berada di arah kamera pembuka, supaya silinder bak dan tabung terlihat melengkung.
 */
function Reflections() {
  return (
    <Environment resolution={512} frames={1} environmentIntensity={1}>
      <color attach="background" args={["#25201c"]} />
      <Lightformer form="rect" intensity={1.6} color="#fffaf3" position={[0, 6, 0]} rotation-x={Math.PI / 2} scale={[6, 6, 1]} />
      <Lightformer form="rect" intensity={6} color="#fff6ec" position={[4.5, 3.5, 4]} scale={[3, 4, 1]} target={[0, 1, 0]} />
      <Lightformer form="rect" intensity={5} color="#ffffff" position={[3.4, 1.4, 4.4]} scale={[0.5, 4, 1]} target={[0, 1, 0]} />
      {/* Dua panel lebar di arah PANTULAN kamera pembuka (azimut 40°, sekitar x 3,2 z 3,8): sisi drum stainless
          (normal +X) memantulkan kanan belakang, emblem kuningan (normal +Z) memantulkan kiri depan. Tanpa keduanya
          logam itu hanya memantulkan latar gelap dan drum yang khas mesin ini terbaca hitam. */}
      {/* Strip, bukan bidang: bidang selebar pantulan membuat sisi drum rata sewarna latar halaman, terbaca lubang. */}
      <Lightformer form="rect" intensity={1.6} color="#f4efe8" position={[5.4, 1.1, -3.4]} scale={[1.6, 5, 1]} target={[0, 1, 0]} />
      <Lightformer form="rect" intensity={1.4} color="#fbf4ea" position={[-3.6, 0.8, 4.6]} scale={[6, 4, 1]} target={[0, 1, 0]} />
      <Lightformer form="rect" intensity={3.4} color="#ffffff" position={[-5, 2.5, 1]} scale={[0.8, 5, 1]} target={[0, 1, 0]} />
      <Lightformer form="rect" intensity={3} color="#fff3e6" position={[-2, 3, -5]} scale={[5, 1.2, 1]} target={[0, 1, 0]} />
      <Lightformer form="rect" intensity={0.35} color="#e2d8cb" position={[0, -0.5, 0]} rotation-x={-Math.PI / 2} scale={[14, 14, 1]} />
    </Environment>
  );
}

function attach(j: StageJourney, invalidate: (() => void) | null) {
  j.invalidate = invalidate;
}

function Bridge({ journey }: { journey: MutableRefObject<StageJourney> }) {
  const invalidate = useThree((s) => s.invalidate);
  useEffect(() => {
    const j = journey.current;
    attach(j, invalidate);
    invalidate();
    return () => attach(j, null);
  }, [invalidate, journey]);
  return null;
}

/** Menandai panggung siap: shader dikompilasi, lantai termuat, beberapa frame tergambar. */
function Ready({ onReady, first }: { onReady: () => void; first: MutableRefObject<boolean> }) {
  const { gl, scene, camera, invalidate } = useThree();
  useEffect(() => {
    let alive = true;
    let raf = 0;
    invalidate();
    const wait = () =>
      new Promise<void>((resolve) => {
        const check = () => (first.current ? resolve() : (raf = requestAnimationFrame(check)));
        check();
      });
    (async () => {
      await wait();
      try {
        await gl.compileAsync(scene, camera);
      } catch {
        /* peramban tanpa KHR_parallel_shader_compile: kompilasi terjadi saat frame digambar */
      }
      let frames = 0;
      const step = () => {
        if (!alive) return;
        invalidate();
        if (++frames < 4) raf = requestAnimationFrame(step);
        else raf = requestAnimationFrame(() => alive && onReady());
      };
      raf = requestAnimationFrame(step);
    })();
    return () => {
      alive = false;
      cancelAnimationFrame(raf);
    };
  }, [gl, scene, camera, invalidate, onReady, first]);
  return null;
}

export default function HomeStage({
  journey,
  labels = null,
  glow = null,
  onReady,
  onLost,
}: {
  journey: MutableRefObject<StageJourney>;
  labels?: RefObject<HTMLDivElement | null> | null;
  glow?: RefObject<HTMLDivElement | null> | null;
  onReady: () => void;
  onLost: () => void;
}) {
  // Kanvas dipasang satu tik SETELAH efek ganda StrictMode di dev selesai: hanya satu renderer per kanvas.
  const [mounted, setMounted] = useState(false);
  useEffect(() => {
    const t = window.setTimeout(() => setMounted(true), 0);
    return () => window.clearTimeout(t);
  }, []);
  const first = useRef(false);
  const phone = journey.current.phone;
  const poster = !!journey.current.poster;
  const overlay = useMemo(() => ({ labels, glow }), [labels, glow]);

  return (
    <div className="machine-canvas" aria-hidden="true">
      {mounted ? (
        <Canvas
          frameloop="demand"
          dpr={poster ? window.devicePixelRatio : [1, 2]}
          camera={{ fov: FOV, near: 0.1, far: 40 }}
          gl={{
            antialias: poster || !phone,
            alpha: true,
            premultipliedAlpha: true,
            powerPreference: "high-performance",
          }}
          onCreated={({ gl }) => {
            // Transparan eksplisit: latar dan kolam cahaya milik CSS, kanvas hanya mesin dan bayangannya.
            gl.setClearColor(0x000000, 0);
            gl.toneMapping = THREE.NeutralToneMapping;
            gl.toneMappingExposure = 1.0;
            gl.domElement.addEventListener("webglcontextlost", onLost, { once: true });
          }}
        >
          <Bridge journey={journey} />
          <Lights />
          <Suspense fallback={null}>
            <Reflections />
            <Machine journey={journey} overlay={overlay} onFirstFrame={() => (first.current = true)} />
            <Ready onReady={onReady} first={first} />
          </Suspense>
        </Canvas>
      ) : null}
    </div>
  );
}

useGLTF.preload(ROASTER, DRACO);
