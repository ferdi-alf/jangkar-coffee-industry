"use client";

import { useEffect, useImperativeHandle, useRef, type Ref, type RefObject } from "react";
import {
  LinearFilter,
  LinearMipmapLinearFilter,
  LinearSRGBColorSpace,
  Mesh,
  NoColorSpace,
  NormalBlending,
  OrthographicCamera,
  PlaneGeometry,
  Scene,
  ShaderMaterial,
  TextureLoader,
  WebGLRenderer,
  type Texture,
} from "three";

import { parallaxGlsl, planeVertex } from "@/modules/home/lib/depth-parallax";

import { settled, stepCam, sway, uvOffset, type Cam } from "./motion";

/** Masukan dari HubMachine, dibaca setiap bingkai. */
export interface MachineInput {
  /** Target pointer desktop; null = kembali ke tengah. */
  pointer: Cam | null;
  /** Tanpa pointer halus: ayunan pelan. */
  sway: boolean;
  /** Dari useAmbient: dekat layar, tab terlihat, gerak tidak dikurangi. */
  playing: boolean;
}

export interface MachineHandle {
  /** Menyalakan lagi loop bingkai sesudah masukan berubah. */
  wake: () => void;
}

const fragment = /* glsl */ `
precision highp float;
uniform sampler2D uColor;
uniform sampler2D uDepth;
uniform vec2 uOffset;
varying vec2 vUv;
${parallaxGlsl}
void main() {
  // Tekstur warna premultiplied, jadi keluaran juga premultiplied (kanvas premultipliedAlpha).
  gl_FragColor = texture2D(uColor, parallaxUv(uDepth, vUv, uOffset, 4.0));
}
`;

function prepare(tex: Texture, renderer: WebGLRenderer, color: boolean) {
  tex.colorSpace = NoColorSpace;
  tex.premultiplyAlpha = color;
  tex.generateMipmaps = color;
  tex.minFilter = color ? LinearMipmapLinearFilter : LinearFilter;
  tex.magFilter = LinearFilter;
  if (color) tex.anisotropy = renderer.capabilities.getMaxAnisotropy();
  tex.needsUpdate = true;
  return tex;
}

/**
 * Panggung mesin 2.5D (E2c tahap 4): satu bidang yang memenuhi kanvas, shader paralaks peta kedalaman
 * yang sama dengan pembuka cangkir. three polos tanpa R3F: satu bidang tidak butuh rekonsiliasi React.
 * Menggambar hanya saat kamera masih bergerak; loop berhenti saat diam atau `playing` mati.
 */
export default function MachineDepthStage({
  colorUrl,
  depthUrl,
  input,
  onReady,
  onError,
  ref,
}: {
  colorUrl: string;
  depthUrl: string;
  input: RefObject<MachineInput>;
  onReady: () => void;
  onError: (e: unknown) => void;
  ref?: Ref<MachineHandle>;
}) {
  const hostRef = useRef<HTMLDivElement>(null);
  const wakeRef = useRef<() => void>(() => undefined);
  const readyRef = useRef(onReady);
  const errorRef = useRef(onError);
  useEffect(() => {
    readyRef.current = onReady;
    errorRef.current = onError;
  });

  useImperativeHandle(ref, () => ({ wake: () => wakeRef.current() }), []);

  useEffect(() => {
    // Kanvas dibuat baru setiap kali effect jalan: konteks kanvas yang sudah dilepas (forceContextLoss) tidak
    // bisa dipakai lagi, dan StrictMode menjalankan effect dua kali di dev.
    const canvas = document.createElement("canvas");
    canvas.className = "aa-hub-machine-canvas";
    canvas.setAttribute("aria-hidden", "true");
    hostRef.current!.appendChild(canvas);
    let renderer: WebGLRenderer;
    try {
      renderer = new WebGLRenderer({ canvas, alpha: true, antialias: false, premultipliedAlpha: true, powerPreference: "low-power" });
    } catch (e) {
      canvas.remove();
      errorRef.current(e);
      return;
    }
    // Nilai piksel apa adanya (tanpa konversi ruang warna), supaya kanvas diam sama dengan poster.
    renderer.outputColorSpace = LinearSRGBColorSpace;
    // Latar transparan eksplisit: clear bawaan yang tidak transparan tampil sebagai kotak di atas plester.
    renderer.setClearColor(0x000000, 0);
    renderer.setPixelRatio(Math.min(2, window.devicePixelRatio || 1));

    const scene = new Scene();
    const camera = new OrthographicCamera(-0.5, 0.5, 0.5, -0.5, 0, 2);
    camera.position.z = 1;
    const material = new ShaderMaterial({
      vertexShader: planeVertex,
      fragmentShader: fragment,
      transparent: true,
      premultipliedAlpha: true,
      blending: NormalBlending,
      depthTest: false,
      depthWrite: false,
      uniforms: { uColor: { value: null }, uDepth: { value: null }, uOffset: { value: [0, 0] } },
    });
    const plane = new Mesh(new PlaneGeometry(1, 1), material);
    scene.add(plane);

    let disposed = false;
    let raf = 0;
    let last = 0;
    let t0 = performance.now();
    let cam: Cam = { x: 0, y: 0 };
    let loaded = false;
    let first = true;

    const resize = () => {
      const w = canvas.clientWidth;
      const h = canvas.clientHeight;
      if (w && h) renderer.setSize(w, h, false);
      if (loaded) draw();
    };
    const draw = () => {
      material.uniforms.uOffset.value = uvOffset(cam);
      renderer.render(scene, camera);
      if (process.env.NODE_ENV !== "production") {
        (window as unknown as { __hubMachine?: Cam }).__hubMachine = { ...cam };
      }
    };
    const frame = (now: number) => {
      raf = 0;
      if (disposed || !loaded) return;
      const inp = input.current;
      const dt = last ? (now - last) / 1000 : 1 / 60;
      last = now;
      const target = inp.sway ? sway((now - t0) / 1000) : (inp.pointer ?? { x: 0, y: 0 });
      const moving = first || !settled(cam, target);
      if (moving) {
        cam = stepCam(cam, target, dt);
        draw();
      }
      if (first) {
        first = false;
        requestAnimationFrame(() => readyRef.current());
      }
      // Ayunan berjalan terus selama terlihat; pointer berhenti saat kamera tiba.
      if (inp.playing && (inp.sway || !settled(cam, target))) raf = requestAnimationFrame(frame);
      else last = 0;
    };
    wakeRef.current = () => {
      if (!raf && !disposed && loaded) raf = requestAnimationFrame(frame);
    };

    const loader = new TextureLoader();
    Promise.all([loader.loadAsync(colorUrl), loader.loadAsync(depthUrl)])
      .then(([color, depth]) => {
        if (disposed) {
          color.dispose();
          depth.dispose();
          return;
        }
        material.uniforms.uColor.value = prepare(color, renderer, true);
        material.uniforms.uDepth.value = prepare(depth, renderer, false);
        loaded = true;
        t0 = performance.now();
        resize();
        raf = requestAnimationFrame(frame);
      })
      .catch((e) => !disposed && errorRef.current(e));

    const ro = new ResizeObserver(resize);
    ro.observe(canvas);
    const onLost = (e: Event) => {
      e.preventDefault();
      errorRef.current(new Error("konteks WebGL hilang"));
    };
    canvas.addEventListener("webglcontextlost", onLost);

    return () => {
      disposed = true;
      wakeRef.current = () => undefined;
      if (raf) cancelAnimationFrame(raf);
      ro.disconnect();
      canvas.removeEventListener("webglcontextlost", onLost);
      (material.uniforms.uColor.value as Texture | null)?.dispose();
      (material.uniforms.uDepth.value as Texture | null)?.dispose();
      material.dispose();
      plane.geometry.dispose();
      renderer.dispose();
      // Lepas konteks segera: kanvas dibuat ulang setiap kali seksi mendekat lagi.
      renderer.forceContextLoss();
      canvas.remove();
    };
  }, [colorUrl, depthUrl, input]);

  return <div ref={hostRef} className="aa-hub-machine-host" />;
}
