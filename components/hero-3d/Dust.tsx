"use client";

import { useEffect, useMemo, useRef } from "react";
import { useFrame } from "@react-three/fiber";
import * as THREE from "three";
import { dustFragmentShader, dustVertexShader } from "@/lib/shaders/dust";
import { createRandom } from "@/lib/utils/random";

export default function Dust({ count }: { count: number }) {
  const pointsRef = useRef<THREE.Points<THREE.BufferGeometry, THREE.ShaderMaterial>>(null);

  const { geometry, material } = useMemo(() => {
    const random = createRandom(99);
    const positions = new Float32Array(count * 3);
    const seeds = new Float32Array(count);
    for (let i = 0; i < count; i++) {
      positions.set([(random() - 0.5) * 8, (random() - 0.5) * 4, (random() - 0.5) * 6], i * 3);
      seeds[i] = random();
    }
    const geo = new THREE.BufferGeometry();
    geo.setAttribute("position", new THREE.BufferAttribute(positions, 3));
    geo.setAttribute("aSeed", new THREE.BufferAttribute(seeds, 1));
    const mat = new THREE.ShaderMaterial({
      vertexShader: dustVertexShader,
      fragmentShader: dustFragmentShader,
      uniforms: { uTime: { value: 0 }, uPixelRatio: { value: 1 } },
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
    points.material.uniforms.uTime.value = state.clock.elapsedTime;
    points.material.uniforms.uPixelRatio.value = state.viewport.dpr;
  });

  return <points ref={pointsRef} geometry={geometry} material={material} frustumCulled={false} />;
}
