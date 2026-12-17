"use client";

import { useRef } from "react";
import { useFrame } from "@react-three/fiber";
import type * as THREE from "three";
import { heroScene } from "@/lib/scene-state";

interface LightsProps {
  shadows: boolean;
}

export default function Lights({ shadows }: LightsProps) {
  const keyLight = useRef<THREE.DirectionalLight>(null);
  const rimLight = useRef<THREE.PointLight>(null);

  // En el money shot la luz principal sube y aparece un contraluz ámbar.
  useFrame(() => {
    const boost = heroScene.intensity;
    if (keyLight.current) keyLight.current.intensity = 1.2 + boost * 0.7;
    if (rimLight.current) rimLight.current.intensity = 0.4 + boost * 3.2;
  });

  return (
    <>
      <ambientLight color="#FFF5E8" intensity={0.3} />
      <directionalLight
        ref={keyLight}
        color="#FFE4B8"
        intensity={1.2}
        position={[3, 5, 2]}
        castShadow={shadows}
        shadow-mapSize-width={1024}
        shadow-mapSize-height={1024}
        shadow-camera-left={-2}
        shadow-camera-right={2}
        shadow-camera-top={2}
        shadow-camera-bottom={-2}
        shadow-camera-near={0.5}
        shadow-camera-far={12}
        shadow-bias={-0.0006}
        shadow-normalBias={0.02}
      />
      <hemisphereLight args={["#D4A574", "#4A5C2A", 0.4]} />
      <pointLight ref={rimLight} color="#C99A5F" intensity={0.4} position={[-1.8, 1.4, -1.6]} distance={7} decay={1.6} />
    </>
  );
}
