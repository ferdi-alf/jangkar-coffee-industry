import { Canvas } from "@react-three/fiber";
import { useRef } from "react";
import * as THREE from "three";
import { StudioFloor, type FloorTier, VOID } from "./StudioFloor";
import { useObjectBox } from "./useObjectBox";

const params = new URLSearchParams(window.location.search);
const cam = params.get("cam") === "low" ? "low" : "rest";
const tier: FloorTier = params.get("tier") === "cheap" ? "cheap" : "full";

/** Demo object: a stand of thin legs carrying separate metal and painted parts. A recipe demo, not a client asset. */
function Demo({ group }: { group: React.RefObject<THREE.Group | null> }) {
  useObjectBox(group);
  const legs: [number, number][] = [[-1.2, -0.45], [1.2, -0.45], [-1.2, 0.45], [1.2, 0.45]];
  const metal = <meshStandardMaterial color="#a4a9b0" metalness={1} roughness={0.25} />;
  return (
    <group ref={group}>
      {legs.map(([x, z]) => (
        <mesh key={`${x}${z}`} position={[x, 0.35, z]}>
          <cylinderGeometry args={[0.04, 0.05, 0.7, 20]} />
          <meshStandardMaterial color="#202226" metalness={0.9} roughness={0.35} />
        </mesh>
      ))}
      <mesh position={[0, 0.62, -0.45]} rotation-z={Math.PI / 2}>
        <cylinderGeometry args={[0.035, 0.035, 2.5, 16]} />
        <meshStandardMaterial color="#202226" metalness={0.9} roughness={0.35} />
      </mesh>
      <mesh position={[0, 0.62, 0.45]} rotation-z={Math.PI / 2}>
        <cylinderGeometry args={[0.035, 0.035, 2.5, 16]} />
        <meshStandardMaterial color="#202226" metalness={0.9} roughness={0.35} />
      </mesh>
      <mesh position={[0, 1.05, 0]} rotation-z={Math.PI / 2}>
        <capsuleGeometry args={[0.42, 2.0, 12, 32]} />
        {metal}
      </mesh>
      <mesh position={[-0.65, 1.62, 0]}>
        <cylinderGeometry args={[0.3, 0.3, 0.55, 48]} />
        <meshStandardMaterial color="#b3211d" metalness={0.35} roughness={0.3} />
      </mesh>
      <mesh position={[0.65, 1.62, 0]}>
        <cylinderGeometry args={[0.3, 0.3, 0.55, 48]} />
        <meshStandardMaterial color="#b3211d" metalness={0.35} roughness={0.3} />
      </mesh>
      <mesh position={[0, 2.0, 0]} rotation-z={Math.PI / 2}>
        <capsuleGeometry args={[0.2, 1.6, 10, 24]} />
        <meshStandardMaterial color="#17181b" metalness={0.9} roughness={0.35} />
      </mesh>
      <mesh position={[0, 1.18, 0.62]} rotation-z={Math.PI / 2}>
        <cylinderGeometry args={[0.08, 0.08, 2.4, 24]} />
        <meshStandardMaterial color="#e2e2e6" metalness={1} roughness={0.12} />
      </mesh>
    </group>
  );
}

export function Scene() {
  const group = useRef<THREE.Group>(null);
  return (
    <div data-check="hero-subject" style={{ position: "fixed", inset: 0, background: VOID }}>
      <Canvas
        dpr={[1, tier === "cheap" ? 1.25 : 2]}
        camera={{ fov: 32, near: 0.1, far: 80, position: [5.2, 2.6, 6.2] }}
        gl={{ antialias: true, toneMapping: THREE.ACESFilmicToneMapping }}
      >
        <StudioFloor tier={tier} cam={cam} subject={group} />
        <Demo group={group} />
      </Canvas>
    </div>
  );
}
