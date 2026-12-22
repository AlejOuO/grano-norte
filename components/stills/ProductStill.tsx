"use client";

import { Suspense, useEffect, useMemo } from "react";
import { Canvas, useFrame } from "@react-three/fiber";
import { Environment, PerspectiveCamera } from "@react-three/drei";
import { Bloom, DepthOfField, EffectComposer, Noise, ToneMapping, Vignette } from "@react-three/postprocessing";
import { ToneMappingMode } from "postprocessing";
import * as THREE from "three";
import {
  applyBeanLayout,
  createBeanGeometry,
  createBeanMaterials,
  createClusterLayout,
} from "@/components/hero-3d/bean-system";
import { HDRI_URL } from "@/lib/three/pbr";

interface StillConfig {
  roast: number;
  tint: string;
  seed: number;
  count: number;
  angle: number;
}

/** Cada café con su punto de tueste: el honey más claro, el natural rojizo, la edición limitada brillante. */
const STILLS: Record<string, StillConfig> = {
  "lavado-casanare": { roast: 0.84, tint: "#FFFFFF", seed: 11, count: 13, angle: 0.4 },
  "honey-del-meta": { roast: 0.72, tint: "#FFF0D8", seed: 23, count: 12, angle: -0.5 },
  "natural-villavicencio": { roast: 0.9, tint: "#FFD8CC", seed: 37, count: 13, angle: 1.1 },
  "piedemonte-especial": { roast: 1, tint: "#FFFFFF", seed: 51, count: 15, angle: -1.2 },
};

function BeanCluster({ config }: { config: StillConfig }) {
  const { geometry, material, depthMaterial } = useMemo(() => {
    const geo = createBeanGeometry(36, 24);
    applyBeanLayout(geo, createClusterLayout(config.count, config.seed));
    const materials = createBeanMaterials();
    const u = materials.uniforms;
    u.uFloat.value = 0;
    u.uProgress.value = config.roast;
    u.uTint.value = new THREE.Color(config.tint);
    u.uPointerStrength.value = 0;
    return { geometry: geo, material: materials.material, depthMaterial: materials.depthMaterial };
  }, [config]);

  useEffect(
    () => () => {
      geometry.dispose();
      material.dispose();
      depthMaterial.dispose();
    },
    [geometry, material, depthMaterial],
  );

  return (
    <instancedMesh
      args={[geometry, material, config.count]}
      customDepthMaterial={depthMaterial}
      castShadow
      receiveShadow
      frustumCulled={false}
      rotation={[0, config.angle, 0]}
    />
  );
}

function LookAtCluster() {
  useFrame((state) => state.camera.lookAt(0, 0.0, 0));
  return null;
}

export default function ProductStill({ id }: { id: string }) {
  const config = STILLS[id];
  if (!config) return null;

  return (
    <Canvas
      shadows={{ type: THREE.PCFShadowMap }}
      dpr={1.5}
      gl={{ antialias: true, toneMapping: THREE.ACESFilmicToneMapping, outputColorSpace: THREE.SRGBColorSpace }}
    >
      <color attach="background" args={["#141009"]} />
      <PerspectiveCamera makeDefault fov={35} position={[0.48, 0.56, 1.32]} near={0.05} far={20} />
      <LookAtCluster />
      <directionalLight
        position={[1.5, 3, 1.2]}
        intensity={0.7}
        color="#FFE4B8"
        castShadow
        shadow-mapSize-width={2048}
        shadow-mapSize-height={2048}
        shadow-bias={-0.0001}
        shadow-normalBias={0.01}
      />
      <spotLight position={[-1.6, 1, -1.8]} intensity={6} color="#C99A5F" angle={0.6} penumbra={1} />
      <Suspense fallback={null}>
        <Environment files={HDRI_URL} environmentIntensity={0.85} environmentRotation={[0, Math.PI * 0.65, 0]} />
        <group position={[0, 0.02, 0]}>
          <BeanCluster config={config} />
        </group>
        {/* Superficie invisible que solo recibe la sombra: ancla el racimo. */}
        <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, -0.26, 0]} receiveShadow>
          <planeGeometry args={[6, 6]} />
          <shadowMaterial opacity={0.55} />
        </mesh>
      </Suspense>
      <EffectComposer multisampling={8}>
        <Bloom intensity={0.25} luminanceThreshold={0.9} luminanceSmoothing={0.025} mipmapBlur />
        <DepthOfField target={[0, 0.02, 0]} focusRange={0.3} bokehScale={3} />
        <ToneMapping mode={ToneMappingMode.ACES_FILMIC} />
        <Vignette offset={0.25} darkness={0.6} />
        <Noise opacity={0.02} premultiply />
      </EffectComposer>
    </Canvas>
  );
}
