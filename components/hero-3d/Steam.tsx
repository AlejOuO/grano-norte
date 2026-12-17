"use client";

import { useEffect, useMemo, useRef } from "react";
import { useFrame } from "@react-three/fiber";
import * as THREE from "three";
import { steamFragmentShader, steamVertexShader } from "@/lib/shaders/steam";
import { heroScene } from "@/lib/scene-state";
import { createRandom } from "@/lib/utils/random";
import { LIQUID_Y } from "./CoffeeSurface";

interface SteamProps {
  count: number;
}

export default function Steam({ count }: SteamProps) {
  const pointsRef = useRef<THREE.Points<THREE.BufferGeometry, THREE.ShaderMaterial>>(null);
  const { geometry, material } = useMemo(() => {
    const random = createRandom(7);
    const positions = new Float32Array(count * 3);
    const seeds = new Float32Array(count);
    const lives = new Float32Array(count);

    for (let i = 0; i < count; i++) {
      const angle = random() * Math.PI * 2;
      const radius = Math.sqrt(random()) * 0.33;
      positions[i * 3] = Math.cos(angle) * radius;
      positions[i * 3 + 1] = LIQUID_Y + 0.02;
      positions[i * 3 + 2] = Math.sin(angle) * radius;
      seeds[i] = random();
      lives[i] = random();
    }

    const geo = new THREE.BufferGeometry();
    geo.setAttribute("position", new THREE.BufferAttribute(positions, 3));
    geo.setAttribute("aSeed", new THREE.BufferAttribute(seeds, 1));
    geo.setAttribute("aLife", new THREE.BufferAttribute(lives, 1));

    const mat = new THREE.ShaderMaterial({
      vertexShader: steamVertexShader,
      fragmentShader: steamFragmentShader,
      uniforms: {
        uTime: { value: 0 },
        uSize: { value: 260 },
        uDensity: { value: 1 },
      },
      transparent: true,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
    });

    return { geometry: geo, material: mat };
  }, [count]);

  useEffect(
    () => () => {
      geometry.dispose();
      material.dispose();
    },
    [geometry, material],
  );

  useFrame((state) => {
    const points = pointsRef.current;
    if (!points) return;
    const uniforms = points.material.uniforms;
    uniforms.uTime.value = state.clock.elapsedTime;
    uniforms.uSize.value = 260 * state.viewport.dpr;
    // En el money shot el vapor se vuelve más denso.
    uniforms.uDensity.value = 1 + heroScene.intensity * 0.9;
  });

  return <points ref={pointsRef} geometry={geometry} material={material} frustumCulled={false} />;
}
