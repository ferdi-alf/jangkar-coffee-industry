import { useEffect } from "react";
import { useThree } from "@react-three/fiber";
import * as THREE from "three";

/**
 * Writes data-object-box="left top width height" (fractions 0-1 of the holder)
 * on the element that carries data-check="hero-subject", from the projected Box3
 * of the object. Runs when the camera rests (no change for `settleMs`) and on resize.
 */
export function useObjectBox(target: React.RefObject<THREE.Object3D | null>, settleMs = 250) {
  const camera = useThree((s) => s.camera);
  const gl = useThree((s) => s.gl);
  const size = useThree((s) => s.size);
  const controls = useThree((s) => s.controls) as unknown as { addEventListener: (t: string, f: () => void) => void; removeEventListener: (t: string, f: () => void) => void } | null;

  useEffect(() => {
    const holder = gl.domElement.closest<HTMLElement>('[data-check="hero-subject"]');
    if (!holder) return;
    let timer: number | undefined;
    const corner = new THREE.Vector3();
    const box = new THREE.Box3();

    const write = () => {
      const obj = target.current;
      if (!obj) return;
      obj.updateWorldMatrix(true, true);
      camera.updateMatrixWorld();
      box.setFromObject(obj);
      let minX = 1, minY = 1, maxX = 0, maxY = 0;
      for (let i = 0; i < 8; i++) {
        corner.set(i & 1 ? box.max.x : box.min.x, i & 2 ? box.max.y : box.min.y, i & 4 ? box.max.z : box.min.z);
        corner.project(camera);
        const x = (corner.x + 1) / 2;
        const y = (1 - corner.y) / 2;
        minX = Math.min(minX, x); maxX = Math.max(maxX, x);
        minY = Math.min(minY, y); maxY = Math.max(maxY, y);
      }
      // Never clamp: a value under 0 or over 1 is a crop, and check-layout must see it (subject-position).
      const l = minX, t = minY, w = maxX - minX, h = maxY - minY;
      holder.dataset.objectBox = [l, t, w, h].map((n) => n.toFixed(4)).join(" ");
    };
    const schedule = () => {
      window.clearTimeout(timer);
      timer = window.setTimeout(write, settleMs);
    };

    schedule();
    controls?.addEventListener("change", schedule);
    return () => {
      window.clearTimeout(timer);
      controls?.removeEventListener("change", schedule);
    };
  }, [camera, gl, size.width, size.height, controls, target, settleMs]);
}
