"use client";

import { useEffect, useMemo, useRef } from "react";
import { useFrame } from "@react-three/fiber";
import * as THREE from "three";
import { liquidFragmentShader, liquidVertexShader } from "@/lib/shaders/liquid";
import { heroScene } from "@/lib/scene-state";

/** Altura del líquido dentro de la taza y radio de la pared interior a esa altura. */
export const LIQUID_Y = 0.36;
const LIQUID_RADIUS = 0.572;

export default function CoffeeSurface() {
  const meshRef = useRef<THREE.Mesh<THREE.CircleGeometry, THREE.ShaderMaterial>>(null);
  const { geometry, material } = useMemo(() => {
    const mat = new THREE.ShaderMaterial({
      vertexShader: liquidVertexShader,
      fragmentShader: liquidFragmentShader,
      uniforms: {
        uTime: { value: 0 },
        uIntensity: { value: 0 },
      },
    });
    return { geometry: new THREE.CircleGeometry(LIQUID_RADIUS, 64), material: mat };
  }, []);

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
    mesh.material.uniforms.uTime.value = state.clock.elapsedTime;
    mesh.material.uniforms.uIntensity.value = heroScene.intensity;
  });

  return (
    <mesh
      ref={meshRef}
      geometry={geometry}
      material={material}
      position={[0, LIQUID_Y, 0]}
      rotation={[-Math.PI / 2, 0, 0]}
    />
  );
}
