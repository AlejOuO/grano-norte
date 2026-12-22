"use client";

import { useEffect, useMemo, useRef } from "react";
import { useFrame } from "@react-three/fiber";
import * as THREE from "three";
import {
  liquidColorFragment,
  liquidEnvFragment,
  liquidFragmentPars,
  liquidNormalFragment,
  liquidVertexMain,
  liquidVertexPars,
} from "@/lib/shaders/liquid";
import { heroScene } from "@/lib/scene-state";

/** Altura del líquido dentro de la taza y radio de la pared interior a esa altura. */
export const LIQUID_Y = 0.36;
const LIQUID_RADIUS = 0.574;

interface LiquidUniforms {
  [name: string]: THREE.IUniform;
  uTime: THREE.IUniform<number>;
  uIntensity: THREE.IUniform<number>;
}

interface CoffeeSurfaceProps {
  /** La transmisión cuesta un pase extra de render: solo en escritorio. */
  transmission: boolean;
}

export default function CoffeeSurface({ transmission }: CoffeeSurfaceProps) {
  const meshRef = useRef<THREE.Mesh<THREE.CircleGeometry, THREE.MeshPhysicalMaterial>>(null);

  const { geometry, material } = useMemo(() => {
    const uniforms: LiquidUniforms = { uTime: { value: 0 }, uIntensity: { value: 0 } };
    const mat = new THREE.MeshPhysicalMaterial({
      color: "#1A0A05",
      roughness: 0.16,
      metalness: 0,
      transmission: transmission ? 0.6 : 0,
      thickness: 2,
      ior: 1.33,
      attenuationDistance: 0.5,
      attenuationColor: new THREE.Color("#0D0503"),
    });
    mat.onBeforeCompile = (shader) => {
      Object.assign(shader.uniforms, uniforms);
      shader.vertexShader = shader.vertexShader
        .replace("#include <common>", `#include <common>\n${liquidVertexPars}`)
        .replace("#include <uv_vertex>", `#include <uv_vertex>\n${liquidVertexMain}`);
      shader.fragmentShader = shader.fragmentShader
        .replace("#include <common>", `#include <common>\n${liquidFragmentPars}`)
        .replace("#include <normal_fragment_maps>", `#include <normal_fragment_maps>\n${liquidNormalFragment}`)
        .replace("#include <color_fragment>", `#include <color_fragment>\n${liquidColorFragment}`)
        .replace("#include <lights_fragment_maps>", `#include <lights_fragment_maps>\n${liquidEnvFragment}`);
    };
    mat.customProgramCacheKey = () => `grano-norte-liquid-${transmission ? "t" : "o"}`;
    mat.userData.uniforms = uniforms;
    return { geometry: new THREE.CircleGeometry(LIQUID_RADIUS, 72), material: mat };
  }, [transmission]);

  useEffect(
    () => () => {
      geometry.dispose();
      material.dispose();
    },
    [geometry, material],
  );

  useFrame((state) => {
    const mesh = meshRef.current;
    if (!mesh) return;
    const uniforms = mesh.material.userData.uniforms as LiquidUniforms;
    uniforms.uTime.value = state.clock.elapsedTime;
    uniforms.uIntensity.value = heroScene.intensity;
  });

  return (
    <mesh
      ref={meshRef}
      geometry={geometry}
      material={material}
      position={[0, LIQUID_Y, 0]}
      rotation={[-Math.PI / 2, 0, 0]}
      receiveShadow
    />
  );
}
