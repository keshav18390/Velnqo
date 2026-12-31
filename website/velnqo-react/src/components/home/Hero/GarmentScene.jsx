import { Suspense, useMemo } from "react";
import { Canvas } from "@react-three/fiber";
import { OrbitControls, Sparkles } from "@react-three/drei";
import { EffectComposer, Bloom } from "@react-three/postprocessing";
import Garment from "./Garment";
import { createBackdropTexture } from "../../../three/backdropTexture";
import { usePrefersReducedMotion } from "../../../hooks/usePrefersReducedMotion";

function Backdrop() {
  const texture = useMemo(() => createBackdropTexture(), []);
  return <primitive attach="background" object={texture} />;
}

function Stage() {
  return (
    <group>
      <mesh position={[0, -2.16, -0.08]}>
        <cylinderGeometry args={[0.92, 1.02, 0.1, 64]} />
        <meshPhysicalMaterial color="#e7d8c2" metalness={0.18} roughness={0.38} />
      </mesh>
      <mesh position={[0, -2.1, -0.08]} rotation={[Math.PI / 2, 0, 0]}>
        <torusGeometry args={[0.94, 0.018, 8, 96]} />
        <meshStandardMaterial color="#b77b60" metalness={0.38} roughness={0.4} />
      </mesh>
    </group>
  );
}

export default function GarmentScene({ activeTile = 0 }) {
  const reducedMotion = usePrefersReducedMotion();

  return (
    <Canvas
      dpr={[1, 1.5]}
      camera={{ position: [0, 0.32, 7.6], fov: 36 }}
      gl={{ antialias: true, powerPreference: "low-power", alpha: false }}
    >
      <Backdrop />
      <ambientLight intensity={0.75} color="#cfe0d4" />
      <directionalLight position={[-3, 4, 6]} intensity={4.2} color="#fff1d9" />
      <pointLight position={[3.5, 0.2, 4]} intensity={26} distance={16} color="#a6b68b" />
      <pointLight position={[-3, 1.3, -2]} intensity={20} distance={12} color="#d98964" />

      <Suspense fallback={null}>
        <Garment tile={activeTile} />
      </Suspense>
      <Stage />

      {!reducedMotion && (
        <>
          <Sparkles count={55} scale={[5, 4.2, 3]} size={4} speed={0.25} color="#e8824b" opacity={0.6} />
          <Sparkles count={55} scale={[5, 4.2, 3]} size={4} speed={0.2} color="#2cc48d" opacity={0.55} />
        </>
      )}

      <OrbitControls
        makeDefault
        enablePan={false}
        enableZoom={false}
        enableDamping
        dampingFactor={0.08}
        rotateSpeed={0.45}
        // Clamped to the garment's safe frontal viewing cone: this model has
        // no modelled backside, so the control simply cannot be dragged past
        // the angle where that would be exposed.
        minAzimuthAngle={-0.45}
        maxAzimuthAngle={0.45}
        minPolarAngle={Math.PI / 2 - 0.3}
        maxPolarAngle={Math.PI / 2 + 0.18}
        target={[0, 0.05, 0]}
      />

      {!reducedMotion && (
        <EffectComposer>
          <Bloom luminanceThreshold={0.55} luminanceSmoothing={0.25} intensity={0.8} radius={0.6} mipmapBlur />
        </EffectComposer>
      )}
    </Canvas>
  );
}
