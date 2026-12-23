"use client";

import { useRef } from "react";
import { useFrame } from "@react-three/fiber";
import type * as THREE from "three";
import { heroScene } from "@/lib/scene-state";

interface LightsProps {
  shadows: boolean;
}

/**
 * Luz principal cálida con sombra (solo la taza la proyecta: es estática) y un
 * contraluz ámbar. El HDRI queda bajo, como relleno: el contraste da volumen.
 */
export default function Lights({ shadows }: LightsProps) {
  const keyLight = useRef<THREE.DirectionalLight>(null);
  const rimLight = useRef<THREE.SpotLight>(null);

  useFrame((state) => {
    const boost = heroScene.intensity;
    if (keyLight.current) keyLight.current.intensity = 2.1 + boost * 0.4;
    if (rimLight.current) rimLight.current.intensity = 6 + boost * 26;
    state.scene.environmentIntensity = 0.62 + boost * 0.25;
  });

  return (
    <>
      <directionalLight
        ref={keyLight}
        color="#FFE4B8"
        intensity={0.9}
        position={[5, 8, 3]}
        castShadow={shadows}
        shadow-mapSize-width={1024}
        shadow-mapSize-height={1024}
        shadow-camera-left={-1.6}
        shadow-camera-right={1.6}
        shadow-camera-top={1.6}
        shadow-camera-bottom={-1.6}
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
