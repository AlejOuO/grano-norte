"use client";

import { useMemo, useRef } from "react";
import { Canvas, useFrame } from "@react-three/fiber";
import { Environment, Lightformer, PerspectiveCamera } from "@react-three/drei";
import { Bloom, EffectComposer } from "@react-three/postprocessing";
import * as THREE from "three";
import { heroScene } from "@/lib/scene-state";
import CoffeeCup, { SAUCER_BOTTOM_Y } from "./CoffeeCup";
import CoffeeSurface from "./CoffeeSurface";
import FloatingBeans from "./FloatingBeans";
import Lights from "./Lights";
import Steam from "./Steam";

const BACKGROUND = "#1A1410";

interface SceneProps {
  isMobile: boolean;
  /** false cuando el hero sale de pantalla: se detiene el render loop. */
  active: boolean;
}

/** Cámara en órbita controlada por el estado del scroll, con un leve paralaje del puntero. */
function CameraRig({ isMobile }: { isMobile: boolean }) {
  const target = useMemo(() => new THREE.Vector3(), []);
  const parallax = useRef({ x: 0, y: 0 });

  useFrame((state, delta) => {
    const s = heroScene;
    const ease = 1 - Math.exp(-delta * 2.5);
    const px = isMobile ? 0 : s.pointerX;
    const py = isMobile ? 0 : s.pointerY;
    parallax.current.x += (px - parallax.current.x) * ease;
    parallax.current.y += (py - parallax.current.y) * ease;

    // En vertical la taza necesita más distancia para caber a lo ancho.
    const aspect = state.size.width / Math.max(state.size.height, 1);
    const fit = Math.max(1, 0.82 / aspect);
    const radius = s.camRadius * fit;
    const angle = s.camAngle + parallax.current.x * 0.06;
    const height = s.camHeight + parallax.current.y * 0.06;

    state.camera.position.set(Math.sin(angle) * radius, height, Math.cos(angle) * radius);

    // Mientras se lee el texto, la taza se corre a la derecha (escritorio)
    // o hacia arriba (móvil). framing pasa a 0 y queda centrada.
    if (isMobile) target.set(0, 0.05 + (s.lookY - 0.7 * s.framing) * fit, 0);
    else target.set(-0.78 * s.framing, 0.05 + s.lookY, 0);
    target.applyAxisAngle(THREE.Object3D.DEFAULT_UP, angle);
    state.camera.lookAt(target);
  });

  return null;
}

export default function Scene({ isMobile, active }: SceneProps) {
  return (
    <Canvas
      shadows={!isMobile}
      dpr={[1, isMobile ? 1.5 : 2]}
      frameloop={active ? "always" : "never"}
      gl={{ antialias: true, powerPreference: "high-performance", alpha: false }}
      aria-hidden="true"
    >
      <color attach="background" args={[BACKGROUND]} />
      <fogExp2 attach="fog" args={[BACKGROUND, 0.08]} />
      <PerspectiveCamera makeDefault fov={45} position={[0, 0.5, 4]} near={0.1} far={40} />
      <CameraRig isMobile={isMobile} />

      <Lights shadows={!isMobile} />

      {/* Reflejos suaves en la cerámica, generados con luces planas: sin texturas descargadas. */}
      <Environment resolution={128} environmentIntensity={0.35}>
        <Lightformer form="rect" intensity={2.2} color="#FFE4B8" position={[3, 3, 2]} scale={[3, 2, 1]} />
        <Lightformer form="rect" intensity={0.8} color="#C99A5F" position={[-4, 1, -2]} scale={[2, 4, 1]} />
        <Lightformer form="circle" intensity={0.6} color="#FFF5E8" position={[0, 5, 0]} scale={3} />
      </Environment>

      <group position={[0, -0.12, 0.2]}>
        <CoffeeCup segments={isMobile ? 48 : 72} />
        <CoffeeSurface />
        <Steam count={isMobile ? 40 : 60} />
        {!isMobile && (
          <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, SAUCER_BOTTOM_Y - 0.001, 0]} receiveShadow>
            <planeGeometry args={[8, 8]} />
            <shadowMaterial opacity={0.35} />
          </mesh>
        )}
      </group>

      <FloatingBeans count={isMobile ? 150 : 320} isMobile={isMobile} />

      {!isMobile && (
        <EffectComposer multisampling={4}>
          <Bloom luminanceThreshold={1} intensity={0.3} mipmapBlur />
        </EffectComposer>
      )}
    </Canvas>
  );
}
