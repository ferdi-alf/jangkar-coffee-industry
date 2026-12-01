"use client";

import { ContactShadows, Environment, useGLTF } from "@react-three/drei";
import { Canvas, useFrame } from "@react-three/fiber";
import {
  Suspense,
  useEffect,
  useRef,
  useState,
  type MutableRefObject,
  type RefObject,
} from "react";
import * as THREE from "three";

import {
  CHAPTERS,
  GRINDER_SPOT,
  GROUP_OFFSET,
  LABEL_POINTS,
  SHOW_GRINDER,
  type Variant,
} from "./scene";

/**
 * Panggung 3D bersama kedua arah: mesin sangrai dan grinder Jangkar, keduanya dimodelkan di Blender dari
 * foto asli (tools/blender/roaster.py dan grinder.py).
 *
 * - Bidikan pembuka MEREPLIKASI kamera Blender untuk poster arah itu (azimuth, elevasi, lensa 70 mm pada
 *   sensor 36 mm, jarak = radius / sin(fov/2) * 1.18), jadi poster dan kanvas berimpit dan peralihannya
 *   hanya memudar. Zoom lewat fov, geser lewat setViewOffset: setara skala dan translasi gambar 2D.
 * - Gulir hanya menulis `journey.current.k`. Kamera, uraian bagian (exploded view), dan label mengejar
 *   nilai itu dengan peredam per frame, jadi temponya sama secepat apa pun pengunjung menggulir (S-42).
 * - Tidak pernah memutar 360 derajat (S-22): goyang tipis mengikuti pointer hanya di pembuka.
 * - Label HTML (arah A) diproyeksikan dari titik 3D tiap frame dan ditulis langsung ke DOM lewat ref.
 */

export type Journey = {
  k: number;
  px: number;
  py: number;
  phone: boolean;
  frameAt: number;
  glOk: boolean;
};

const FOV = THREE.MathUtils.radToDeg(2 * Math.atan(18 / 70));
const ROASTER = "/arah/roaster.glb";
const GRINDER = "/arah/grinder.glb";
/* Decoder Draco disajikan dari situs sendiri (disalin dari three/examples/jsm/libs/draco/gltf), bukan CDN. */
const DRACO = "/arah/draco/";

type Shot = {
  pos: THREE.Vector3;
  target: THREE.Vector3;
  zoom: number;
  sx: number;
  sy: number;
  explode: number;
};
type Rig = {
  center: THREE.Vector3;
  radius: number;
  groups: Record<string, THREE.Object3D>;
  base: Record<string, THREE.Vector3>;
  pivot: THREE.Group;
  glass: THREE.MeshStandardMaterial | null;
  grinder: THREE.Vector3;
};

const v3 = (a: readonly number[]) => new THREE.Vector3(a[0], a[1], a[2]);

function dir(azimuthDeg: number, elevationDeg: number) {
  const a = THREE.MathUtils.degToRad(azimuthDeg);
  const e = THREE.MathUtils.degToRad(elevationDeg);
  return new THREE.Vector3(
    Math.sin(a) * Math.cos(e),
    Math.sin(e),
    Math.cos(a) * Math.cos(e),
  );
}

/** Bidikan per babak dari daftar babak varian (scene.ts). Babak 0 selalu bidikan poster. */
function shotsFor(variant: Variant, rig: Rig, phone: boolean): Shot[] {
  const list = CHAPTERS[variant];
  const d = (rig.radius / Math.sin(THREE.MathUtils.degToRad(FOV / 2))) * 1.18;
  return list.map((c, i) => {
    const frame = phone ? c.phone : c.desktop;
    if (i === 0) {
      return {
        pos: rig.center
          .clone()
          .add(dir(c.azimuth, c.elevation).multiplyScalar(d)),
        target: rig.center.clone(),
        zoom: frame.zoom,
        sx: frame.sx,
        sy: frame.sy,
        explode: c.explode,
      };
    }
    // Grinder berdiri di atas alas: titik bidiknya di tengah badan grinder, bukan di lantai.
    const target =
      c.target === "grinder"
        ? rig.grinder
            .clone()
            .add(new THREE.Vector3(0, GRINDER_SPOT.plinth + 0.36, 0))
        : v3(c.target);
    const dist = c.distance * (phone ? 1.25 : 1);
    return {
      pos: target.clone().add(dir(c.azimuth, c.elevation).multiplyScalar(dist)),
      target,
      zoom: frame.zoom,
      sx: frame.sx,
      sy: frame.sy,
      explode: c.explode,
    };
  });
}

const smooth = (t: number) => t * t * (3 - 2 * t);
const EXPLODE_ORDER = ["corong", "pelat", "panel", "bak", "siklon"];

/** Uraian bergiliran: grup ke-n mulai bergerak sedikit setelah grup sebelumnya. */
function staggered(explode: number, index: number) {
  const n = Math.max(0, index);
  return smooth(THREE.MathUtils.clamp((explode * 1.6 - n * 0.15) / 1, 0, 1));
}

type Key = { tx: number; ty: number; tz: number; r: number; phi: number; theta: number; zoom: number; sx: number; sy: number; explode: number };

/** Titik kunci kurva dari bidikan: titik bidik, posisi kamera dalam koordinat sferis (theta dibuka supaya tidak
 *  berputar balik lewat jalur panjang), zoom, geser, dan uraian. */
function keysFor(shots: Shot[]): Key[] {
  let prev = 0;
  return shots.map((sh, i) => {
    const sph = new THREE.Spherical().setFromVector3(sh.pos.clone().sub(sh.target));
    let theta = sph.theta;
    if (i > 0) {
      while (theta - prev > Math.PI) theta -= Math.PI * 2;
      while (theta - prev < -Math.PI) theta += Math.PI * 2;
    }
    prev = theta;
    return { tx: sh.target.x, ty: sh.target.y, tz: sh.target.z, r: sph.radius, phi: sph.phi, theta, zoom: sh.zoom, sx: sh.sx, sy: sh.sy, explode: sh.explode };
  });
}

const catmull = (p0: number, p1: number, p2: number, p3: number, t: number) =>
  0.5 * (2 * p1 + (-p0 + p2) * t + (2 * p0 - 5 * p1 + 4 * p2 - p3) * t * t + (-p0 + 3 * p1 - 3 * p2 + p3) * t * t * t);

/** Nilai kurva pada posisi k (0 = pembuka). */
function sampleTrack(keys: Key[], k: number) {
  const n = keys.length;
  const i = Math.min(Math.max(Math.floor(k), 0), n - 2);
  const t = THREE.MathUtils.clamp(k - i, 0, 1);
  const g = (x: number) => keys[Math.min(Math.max(x, 0), n - 1)];
  const [a, b, c, d] = [g(i - 1), g(i), g(i + 1), g(i + 2)];
  const f = (key: keyof Key) => catmull(a[key], b[key], c[key], d[key], t);
  const target = new THREE.Vector3(f("tx"), f("ty"), f("tz"));
  const sph = new THREE.Spherical(Math.max(0.5, f("r")), THREE.MathUtils.clamp(f("phi"), 0.05, Math.PI - 0.05), f("theta"));
  return {
    target,
    pos: target.clone().add(new THREE.Vector3().setFromSpherical(sph)),
    zoom: Math.max(0.3, f("zoom")),
    sx: f("sx"),
    sy: f("sy"),
    explode: THREE.MathUtils.clamp(f("explode"), 0, 1),
  };
}
const bump = (k: number, at: number, width = 0.7) =>
  Math.max(0, 1 - Math.abs(k - at) / width);

/** Menyiapkan model sekali: pusat dan radius bidikan, grup untuk uraian, poros lengan pengaduk, kaca intip. */
function buildRig(roaster: THREE.Object3D): Rig {
  // Adegan GLB di-cache useGLTF dan efek bisa berjalan dua kali (StrictMode di dev): siapkan sekali saja.
  if (roaster.userData.rig) return roaster.userData.rig as Rig;
  const box = new THREE.Box3().setFromObject(roaster);
  const center = box.getCenter(new THREE.Vector3());
  const radius = box.getSize(new THREE.Vector3()).length() / 2;
  const groups: Record<string, THREE.Object3D> = {};
  const base: Record<string, THREE.Vector3> = {};
  roaster.traverse((o) => {
    const m = /^grup-(\w+)/.exec(o.name);
    if (m) {
      groups[m[1]] = o;
      base[m[1]] = o.position.clone();
    }
  });
  // Lengan pengaduk berputar mengelilingi pusat bak pendingin; porosnya ikut grup bak saat diurai.
  const pivot = new THREE.Group();
  pivot.position.set(0, 0, 0.76);
  const movers: THREE.Object3D[] = [];
  roaster.traverse((o) => {
    if (/^(lengan-pengaduk|sirip-pengaduk|poros-pengaduk)/.test(o.name))
      movers.push(o);
  });
  for (const o of movers) {
    o.position.sub(pivot.position);
    pivot.add(o);
  }
  (groups.bak ?? roaster).add(pivot);
  let glass: THREE.MeshStandardMaterial | null = null;
  roaster.traverse((o) => {
    const mesh = o as THREE.Mesh;
    if (mesh.isMesh && /^kaca-intip/.test(mesh.name)) {
      const mat = (mesh.material as THREE.MeshStandardMaterial).clone();
      mat.emissive = new THREE.Color("#ff6a1a");
      mesh.material = mat;
      glass = mat;
    }
  });
  const rig: Rig = {
    center,
    radius,
    groups,
    base,
    pivot,
    glass,
    grinder: v3(GRINDER_SPOT.position),
  };
  roaster.userData.rig = rig;
  return rig;
}

type Labels = {
  root: RefObject<HTMLDivElement | null>;
  alpha: (id: string, k: number, phone: boolean) => number;
} | null;

/** Satu frame: kamera mengejar babak, bagian terurai, kaca drum dan lengan pengaduk, lalu label. */
function step(
  view: {
    camera: THREE.Camera;
    size: { width: number; height: number };
    gl: THREE.WebGLRenderer;
  },
  dt: number,
  rig: Rig,
  keys: Key[],
  s: { k: number; px: number; py: number },
  j: Journey,
  ember: THREE.PointLight | null,
  labels: Labels,
  ember_on: boolean,
) {
  // Peredam pada posisi gulir: kamera mengejar dengan inersia, tidak pernah melompat. Hanya lompatan sangat
  // jauh (tombol Home, klik logo) yang langsung dipindah supaya kamera tidak menyapu seluruh perjalanan mundur.
  if (Math.abs(j.k - s.k) > 2.5) s.k = j.k;
  else s.k = THREE.MathUtils.damp(s.k, j.k, j.phone ? 4 : 3.2, dt);
  s.px = THREE.MathUtils.damp(s.px, j.px, 2.5, dt);
  s.py = THREE.MathUtils.damp(s.py, j.py, 2.5, dt);
  // Satu kurva kontinu melewati semua bidikan (Catmull-Rom): kecepatan tidak pernah nol di titik kunci, jadi
  // gerakan tidak terasa putus-sambung. Kamera berputar di sekitar titik bidik (sferis), tidak menembus mesin.
  const at = sampleTrack(keys, s.k);
  const target = at.target;
  const pos = at.pos;
  const sway = Math.max(0, 1 - s.k) * (j.phone ? 0 : 1);
  if (sway > 0) {
    const toCam = pos.clone().sub(target);
    const right = new THREE.Vector3()
      .crossVectors(toCam, new THREE.Vector3(0, 1, 0))
      .normalize();
    pos.addScaledVector(right, s.px * 0.045 * toCam.length() * sway);
    pos.y += s.py * 0.02 * toCam.length() * sway;
  }
  const cam = view.camera as THREE.PerspectiveCamera;
  const { width, height } = view.size;
  cam.position.copy(pos);
  cam.lookAt(target);
  const zoom = at.zoom;
  cam.fov = THREE.MathUtils.radToDeg(
    2 * Math.atan(Math.tan(THREE.MathUtils.degToRad(FOV / 2)) / zoom),
  );
  const { sx, sy } = at;
  cam.setViewOffset(width, height, -sx * width, -sy * height, width, height);
  cam.updateProjectionMatrix();

  // Uraian bagian: tiap grup bergeser menjauh dari badan mesin, bergiliran (corong dulu, siklon terakhir).
  const explode = at.explode;
  for (const [name, g] of Object.entries(rig.groups)) {
    const off = GROUP_OFFSET[name];
    if (!off) continue;
    const e = staggered(explode, EXPLODE_ORDER.indexOf(name));
    g.position.set(
      rig.base[name].x + off[0] * e,
      rig.base[name].y + off[1] * e,
      rig.base[name].z + off[2] * e,
    );
  }

  if (ember_on) {
    const heat = bump(s.k, 2);
    if (rig.glass) rig.glass.emissiveIntensity = 0.2 + heat * 1.8;
    if (ember) ember.intensity = 0.12 + heat * 1.4;
    rig.pivot.rotation.y -= dt * 1.4 * bump(s.k, 3, 0.9);
  } else {
    // A: lengan pengaduk hanya berputar di babak bak pendingin (babak 4), selain itu diam.
    rig.pivot.rotation.y -= dt * 1.2 * bump(s.k, 4, 0.9);
  }

  if (labels?.root.current) {
    const p = new THREE.Vector3();
    for (const el of labels.root.current.querySelectorAll<HTMLElement>(
      "[data-label]",
    )) {
      const id = el.dataset.label!;
      const def = LABEL_POINTS[id];
      if (!def) continue;
      p.set(def.point[0], def.point[1], def.point[2]);
      const off = def.group ? GROUP_OFFSET[def.group] : null;
      if (off)
        p.add(
          new THREE.Vector3(off[0], off[1], off[2]).multiplyScalar(explode),
        );
      p.project(cam);
      const x = ((p.x + 1) / 2) * width;
      const y = ((1 - p.y) / 2) * height;
      const alpha = p.z < 1 ? labels.alpha(id, s.k, j.phone) : 0;
      // Chip pindah sisi bila akan terpotong tepi layar.
      el.dataset.side = x > width * 0.58 ? "left" : "right";
      el.style.transform = `translate3d(${x.toFixed(1)}px, ${y.toFixed(1)}px, 0)`;
      el.style.opacity = alpha.toFixed(2);
      el.dataset.on = alpha > 0.5 ? "true" : "false";
    }
  }

  j.frameAt = performance.now();
  j.glOk = !view.gl.getContext().isContextLost();
}

function Machines({
  variant,
  journey,
  labels,
  onReady,
}: {
  variant: Variant;
  journey: MutableRefObject<Journey>;
  labels: Labels;
  onReady: () => void;
}) {
  const { scene: roaster } = useGLTF(ROASTER, DRACO);
  const { scene: grinder } = useGLTF(GRINDER, DRACO);
  const live = useRef<{
    rig: Rig | null;
    keys: Key[];
    width: number;
    s: { k: number; px: number; py: number };
    frames: number;
  }>({
    rig: null,
    keys: [],
    width: 0,
    s: { k: 0, px: 0, py: 0 },
    frames: 0,
  });
  const ember = useRef<THREE.PointLight>(null);
  const plinth = variant === "a" ? "#ece5d8" : "#160404";
  const rim = variant === "a" ? "#b08a16" : "#8a6c10";

  useEffect(() => {
    live.current.rig = buildRig(roaster);
    live.current.width = 0;
  }, [roaster]);

  useFrame((view, dt) => {
    const l = live.current;
    if (!l.rig) return;
    if (l.width !== view.size.width) {
      l.width = view.size.width;
      l.keys = keysFor(shotsFor(variant, l.rig, journey.current.phone));
    }
    step(view, dt, l.rig, l.keys,
      l.s,
      journey.current,
      ember.current,
      labels,
      variant === "b",
    );
    if (l.frames < 3 && ++l.frames === 2) onReady();
  });

  const [gx, , gz] = GRINDER_SPOT.position;
  return (
    <>
      <primitive object={roaster} />
      {/* Grinder di atas alas pamer setinggi meja bar, di samping bak pendingin, menghadap kamera. */}
      {SHOW_GRINDER[variant] ? (
        <>
          {/* Alas pamer silinder dengan bibir logam di puncaknya: tidak ada tepi kotak yang keras. */}
          <mesh position={[gx, GRINDER_SPOT.plinth / 2, gz]}>
            <cylinderGeometry args={[0.22, 0.25, GRINDER_SPOT.plinth, 64, 1]} />
            <meshStandardMaterial
              color={plinth}
              roughness={variant === "a" ? 0.7 : 0.92}
              metalness={0}
            />
          </mesh>
          <mesh
            position={[gx, GRINDER_SPOT.plinth - 0.004, gz]}
            rotation={[Math.PI / 2, 0, 0]}
          >
            <torusGeometry args={[0.222, 0.007, 12, 96]} />
            <meshStandardMaterial color={rim} roughness={0.45} metalness={1} />
          </mesh>
          <primitive
            object={grinder}
            position={[gx, GRINDER_SPOT.plinth, gz]}
            rotation={[0, GRINDER_SPOT.turn, 0]}
          />
        </>
      ) : null}
      <pointLight
        ref={ember}
        position={[0, 0.96, 0.42]}
        color="#ff7a2a"
        distance={0.8}
        decay={2}
        intensity={variant === "b" ? 0.12 : 0}
      />
    </>
  );
}

export default function MachineStage({
  variant,
  journey,
  labels = null,
  onReady,
  onLost,
}: {
  variant: Variant;
  journey: MutableRefObject<Journey>;
  labels?: Labels;
  onReady: () => void;
  onLost: () => void;
}) {
  const wrap = useRef<HTMLDivElement>(null);
  const frameloop = useFrameloopWhileVisible(wrap);
  // Kanvas dipasang satu tik SETELAH efek ganda StrictMode di dev selesai: hanya satu renderer per kanvas.
  const [mounted, setMounted] = useState(false);
  useEffect(() => {
    const t = window.setTimeout(() => setMounted(true), 0);
    return () => window.clearTimeout(t);
  }, []);
  const light = variant === "a";

  return (
    <div ref={wrap} className="machine-canvas" aria-hidden="true">
      {mounted ? (
        <Canvas
          frameloop={frameloop}
          dpr={[1, journey.current.phone ? 1.25 : 2]}
          camera={{ fov: FOV, near: 0.05, far: 60 }}
          gl={{
            antialias: !journey.current.phone,
            alpha: true,
            powerPreference: "high-performance",
          }}
          onCreated={({ gl }) => {
            // Bening hitam transparan, eksplisit: bening putih beralfa nol dikomposit peramban sebagai putih pekat.
            gl.setClearColor(0x000000, 0);
            gl.toneMapping = THREE.NeutralToneMapping;
            gl.toneMappingExposure = light ? 1.0 : 1.05;
            // Konteks WebGL hilang: pemanggil menyembunyikan kanvas dan memeriksa ulang (lihat Journey*).
            gl.domElement.addEventListener("webglcontextlost", onLost, {
              once: true,
            });
          }}
        >
          {/* Suspense DI DALAM kanvas: tanpa ini pemuatan GLB dan HDR menggantung batas di luar, kanvas dipasang
              ulang pada elemen yang sama, dan konteks WebGL-nya mati. */}
          <Suspense fallback={null}>
            <Environment
              files="/arah/studio_small_09_1k.hdr"
              environmentIntensity={light ? 1.0 : 1.25}
            />
            <Machines
              variant={variant}
              journey={journey}
              labels={labels}
              onReady={onReady}
            />
            {/* Di dalam Suspense: bayangan kontak baru diambil setelah model siap. A desktop memperbaruinya
                tiap frame karena bagian mesin bergeser saat diurai; selain itu cukup sekali. */}
            <ContactShadows
              position={[0, 0.002, 0]}
              scale={6}
              blur={2.6}
              far={2}
              opacity={light ? 0.45 : 0.6}
              resolution={journey.current.phone ? 256 : 512}
              frames={light && !journey.current.phone ? Infinity : 1}
              color={light ? "#3a2a20" : "#120000"}
            />
          </Suspense>
          <directionalLight
            position={[-3, 4, 4]}
            intensity={light ? 1.6 : 2.2}
            color={light ? "#fff6ea" : "#ffd9ad"}
          />
          <directionalLight
            position={[3.5, 2.5, -3]}
            intensity={light ? 0.8 : 0.8}
            color={light ? "#ffffff" : "#e8c244"}
          />
        </Canvas>
      ) : null}
    </div>
  );
}

/** Kanvas berhenti menggambar saat panggung keluar layar (loop latar, motion.md Ambient loops). */
function useFrameloopWhileVisible(ref: React.RefObject<HTMLDivElement | null>) {
  const loop = useRef<"always" | "never">("always");
  const [value, set] = useState<"always" | "never">("always");
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const io = new IntersectionObserver(([entry]) => {
      const next = entry.isIntersecting ? "always" : "never";
      if (loop.current !== next) {
        loop.current = next;
        set(next);
      }
    });
    io.observe(el);
    return () => io.disconnect();
  }, [ref]);
  return value;
}

useGLTF.preload(ROASTER, DRACO);
useGLTF.preload(GRINDER, DRACO);
