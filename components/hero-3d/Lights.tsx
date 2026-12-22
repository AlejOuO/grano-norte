"use client";

import { useRef } from "react";
import { useFrame } from "@react-three/fiber";
import type * as THREE from "three";
import { heroScene } from "@/lib/scene-state";

interface LightsProps {
  shadows: boolean;
}

/**
 * Luces de refuerzo. La iluminación principal viene del HDRI (Environment):
 * estas solo agregan la sombra suave de contacto y el contraluz del money shot.
 */
export default function Lights({ shadows }: LightsProps) {
  const keyLight = useRef<THREE.DirectionalLight>(null);
  const rimLight = useRef<THREE.SpotLight>(null);

  useFrame((state) => {
    const boost = heroScene.intensity;
    if (keyLight.current) keyLight.current.intensity = 0.9 + boost * 0.5;
    if (rimLight.current) rimLight.current.intensity = 6 + boost * 26;
    state.scene.environmentIntensity = 0.8 + boost * 0.3;
  });

  return (
    <>
      <directionalLight
        ref={keyLight}
        color="#FFE4B8"
        intensity={0.9}
        position={[5, 8, 3]}
        castShadow={shadows}
        shadow-mapSize-width={2048}
        shadow-mapSize-height={2048}
        shadow-camera-left={-3.5}
        shadow-camera-right={3.5}
        shadow-camera-top={3.5}
        shadow-camera-bottom={-3.5}
        shadow-camera-near={1}
        shadow-camera-far={20}
        shadow-bias={-0.0001}
        shadow-normalBias={0.025}
        shadow-radius={6}
      />
      {/* Contraluz ámbar detrás de la taza: dibuja el borde de los granos tostados. */}
      <spotLight
        ref={rimLight}
        color="#C99A5F"
        intensity={4}
        position={[-3, 2.6, -4]}
        angle={0.7}
        penumbra={1}
        distance={14}
        decay={1.5}
      />
    </>
  );
}
