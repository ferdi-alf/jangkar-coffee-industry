import { ContactShadows, Environment, Lightformer, MeshReflectorMaterial, OrbitControls } from "@react-three/drei";
import { useThree } from "@react-three/fiber";
import { useEffect, useMemo } from "react";
import * as THREE from "three";

export const VOID = "#050506";

export type FloorTier = "full" | "cheap";

/** Camera directions around the object. Polar is measured from the up axis; 1.5708 would be floor level. */
export const MAX_POLAR = 1.42;
export const CAMERAS = {
  rest: { azimuth: 0.72, polar: 1.18 }, // three-quarter view
  low: { azimuth: 0.2, polar: 1.38 }, // the lowest allowed angle, looking down at the floor near the object
};

/** Margin around the object's bounding sphere when fitting the camera (1.12 = 12% air). */
export const FIT_MARGIN = 1.12;

type Props = {
  tier?: FloorTier;
  cam?: "rest" | "low";
  /** The group that holds every part of the object. The camera is fitted to its bounding sphere. */
  subject: React.RefObject<THREE.Object3D | null>;
};

type Controls = {
  target: THREE.Vector3;
  update: () => void;
  minDistance: number;
  maxDistance: number;
};

/**
 * Studio stage: void background and fog of one color, a reflective floor that fades
 * radially, a pool of light under the object, contact shadows, and a Lightformer
 * environment. The object stands on y = 0 at the origin.
 */
export function StudioFloor({ tier = "full", cam = "rest", subject }: Props) {
  const cheap = tier === "cheap";
  const camera = useThree((s) => s.camera) as THREE.PerspectiveCamera;
  const size = useThree((s) => s.size);
  const controls = useThree((s) => s.controls) as unknown as Controls | null;

  // Fit rule: distance from the bounding sphere so the sphere fits the narrower of the
  // vertical and horizontal field of view, with a margin. Runs on every resize.
  useEffect(() => {
    const obj = subject.current;
    if (!obj || !controls) return;
    const box = new THREE.Box3().setFromObject(obj);
    const sphere = box.getBoundingSphere(new THREE.Sphere());
    const vfov = THREE.MathUtils.degToRad(camera.fov);
    const hfov = 2 * Math.atan(Math.tan(vfov / 2) * (size.width / size.height));
    const dist = (sphere.radius * FIT_MARGIN) / Math.sin(Math.min(vfov, hfov) / 2);
    const dir = new THREE.Vector3().subVectors(camera.position, controls.target);
    const preset = (CAMERAS[cam]);
    // The preset sets the direction; later resizes keep the visitor's current direction.
    if (!(camera.userData.poseCam === cam)) {
      dir.setFromSphericalCoords(1, preset.polar, preset.azimuth);
      camera.userData.poseCam = cam;
    } else dir.normalize();
    controls.target.copy(sphere.center);
    camera.position.copy(sphere.center).addScaledVector(dir, dist);
    controls.minDistance = dist * 0.55;
    controls.maxDistance = dist * 1.6;
    camera.near = 0.1;
    camera.far = dist * 12;
    camera.updateProjectionMatrix();
    controls.update();
  }, [cam, camera, controls, size.width, size.height, subject]);

  return (
    <>
      <color attach="background" args={[VOID]} />
      <fog attach="fog" args={[VOID, 11, 30]} />

      {/* Studio light from lightformers only: no HDR download. Include panels on the camera side so chrome and paint show highlights. */}
      <Environment resolution={256} frames={1} background={false}>
        <Lightformer form="rect" intensity={5} position={[0, 5, -3]} scale={[10, 2.5, 1]} rotation-x={Math.PI / 2} />
        <Lightformer form="rect" intensity={4} position={[-6, 2, 1]} scale={[1.2, 5, 1]} rotation-y={Math.PI / 2} />
        <Lightformer form="rect" intensity={3.5} position={[6, 1.5, -1]} scale={[1, 4, 1]} rotation-y={-Math.PI / 2} />
        <Lightformer form="rect" intensity={3} position={[3, 6, 5]} scale={[6, 1.5, 1]} rotation-x={Math.PI / 2} />
        <Lightformer form="rect" intensity={6} position={[-3, 3, 9]} scale={[8, 4, 1]} rotation-y={Math.PI} />
        <Lightformer form="rect" intensity={4} position={[5, 1.2, 8]} scale={[5, 1.2, 1]} rotation-y={Math.PI} />
        <Lightformer form="rect" intensity={3} position={[-7, 1, 6]} scale={[1.5, 3, 1]} rotation-y={Math.PI / 2} />
      </Environment>

      {/* Pool of light: a neutral wide-penumbra spot straight above. */}
      <spotLight position={[0, 7, 0.5]} angle={0.38} penumbra={1} intensity={380} decay={2} color="#ffffff" />
      <ambientLight intensity={0.04} />

      {/* Floor: a large circle (no corners) inside the fog. The reflection is a dim, heavily blurred
          smear: mirror 0 and a low mixStrength keep it faint, depthScale makes it fade quickly. */}
      <mesh rotation-x={-Math.PI / 2}>
        <circleGeometry args={[40, 96]} />
        <MeshReflectorMaterial
          color="#131416"
          resolution={cheap ? 512 : 1024}
          blur={cheap ? [500, 200] : [1600, 700]}
          mixBlur={14}
          mixStrength={cheap ? 0.8 : 1}
          mixContrast={1}
          depthScale={8}
          depthToBlurRatioBias={3}
          minDepthThreshold={0.05}
          maxDepthThreshold={0.5}
          roughness={1}
          metalness={0.5}
          mirror={0}
        />
      </mesh>

      {/* Soft radial light disc: the visible pool. Neutral grey, small, quadratic falloff to nothing. */}
      <mesh rotation-x={-Math.PI / 2} position={[0, 0.003, 0]} renderOrder={2}>
        <circleGeometry args={[4.2, 64]} />
        <PoolMaterial />
      </mesh>

      {/* Every part grounds. Frozen on the cheap tier (static object). */}
      <ContactShadows
        position={[0, 0.006, 0]}
        opacity={0.9}
        scale={14}
        blur={2.2}
        far={2.4}
        resolution={cheap ? 512 : 1024}
        frames={cheap ? 1 : Infinity}
        color="#000000"
      />

      <OrbitControls makeDefault enablePan={false} enableDamping minPolarAngle={0.35} maxPolarAngle={MAX_POLAR} />
    </>
  );
}

function PoolMaterial() {
  const uniforms = useMemo(() => ({ uColor: { value: new THREE.Color("#d6dade") }, uStrength: { value: 0.28 } }), []);
  return (
    <shaderMaterial
      transparent
      depthWrite={false}
      blending={THREE.AdditiveBlending}
      uniforms={uniforms}
      vertexShader={`varying vec2 vUv; void main(){ vUv = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position,1.0); }`}
      fragmentShader={`
        varying vec2 vUv; uniform vec3 uColor; uniform float uStrength;
        void main(){
          float d = distance(vUv, vec2(0.5)) * 2.0;
          float a = pow(1.0 - smoothstep(0.0, 1.0, d), 2.6) * uStrength;
          gl_FragColor = vec4(uColor * a, a);
        }`}
    />
  );
}
