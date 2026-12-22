"use client";

import { Suspense, useRef } from "react";
import { Canvas, useFrame } from "@react-three/fiber";
import { Environment, PerspectiveCamera } from "@react-three/drei";
import { Bloom, DepthOfField, EffectComposer, Noise, ToneMapping, Vignette } from "@react-three/postprocessing";
import { ToneMappingMode } from "postprocessing";
import * as THREE from "three";
import { heroScene } from "@/lib/scene-state";
import { HDRI_URL } from "@/lib/three/pbr";
import CoffeeCup, { SAUCER_BOTTOM_Y } from "./CoffeeCup";
import CoffeeSurface from "./CoffeeSurface";
import Dust from "./Dust";
import FloatingBeans from "./FloatingBeans";
import Lights from "./Lights";
import Steam from "./Steam";

export const BACKGROUND = "#0A0806";
export const CAMERA_FOV = 35;
/** Centro visual de la taza en coordenadas de mundo: ahí enfoca el DOF. */
export const CUP_FOCUS: [number, number, number] = [0, -0.1, 0];

interface SceneProps {
  isMobile: boolean;
  /** false cuando el hero sale de pantalla: se detiene el render loop. */
  active: boolean;
}

/**
 * Cámara en órbita controlada por el estado del scroll, con un leve paralaje del
 * puntero. El encuadre sigue la regla de tercios: la taza nunca queda al centro
 * mientras hay texto.
 */
function CameraRig({ isMobile }: { isMobile: boolean }) {
  const targetRef = useRef<THREE.Vector3>(new THREE.Vector3());
  const rightRef = useRef<THREE.Vector3>(new THREE.Vector3());
  const parallax = useRef({ x: 0, y: 0 });

  useFrame((state, delta) => {
    const s = heroScene;
    const target = targetRef.current;
    const right = rightRef.current;
    const ease = 1 - Math.exp(-delta * 2.5);
    const px = isMobile ? 0 : s.pointerX;
    const py = isMobile ? 0 : s.pointerY;
    parallax.current.x += (px - parallax.current.x) * ease;
    parallax.current.y += (py - parallax.current.y) * ease;

    // En vertical la escena necesita más distancia para caber a lo ancho.
    const aspect = state.size.width / Math.max(state.size.height, 1);
    const portrait = aspect < 0.9;
    const fit = Math.max(1, 0.78 / aspect);
    const radius = s.camRadius * fit;
    const angle = s.camAngle + parallax.current.x * 0.05;
    const height = (s.camHeight + parallax.current.y * 0.08) * fit;

    state.camera.position.set(Math.sin(angle) * radius, height + CUP_FOCUS[1], Math.cos(angle) * radius);

    const distance = Math.hypot(radius, height);
    const halfH = Math.tan(THREE.MathUtils.degToRad(CAMERA_FOV / 2)) * distance;
    const halfW = halfH * aspect;
    right.set(Math.cos(angle), 0, -Math.sin(angle));

    target.set(CUP_FOCUS[0], CUP_FOCUS[1], CUP_FOCUS[2]);
    if (portrait) {
      // Taza en el tercio superior, texto abajo.
      target.y -= halfH * 0.36 * s.framing;
    } else {
      // Taza en el tercio derecho, texto a la izquierda.
      target.addScaledVector(right, -(halfW * 2) / 6 * s.framing);
    }
    target.y += halfH * s.lookY;
    state.camera.lookAt(target);
  });

  return null;
}

function Effects() {
  return (
    <EffectComposer multisampling={4}>
      <Bloom intensity={0.3} luminanceThreshold={0.9} luminanceSmoothing={0.025} mipmapBlur />
      <DepthOfField target={CUP_FOCUS} focusRange={2.2} bokehScale={2} />
      {/* El composer apaga el tone mapping del renderer: ACES se aplica aquí. */}
      <ToneMapping mode={ToneMappingMode.ACES_FILMIC} />
      <Vignette offset={0.3} darkness={0.5} />
      <Noise opacity={0.015} premultiply />
    </EffectComposer>
  );
}

export default function Scene({ isMobile, active }: SceneProps) {
  return (
    <Canvas
      shadows={isMobile ? false : { type: THREE.PCFShadowMap }}
      dpr={[1, isMobile ? 1.5 : 2]}
      frameloop={active ? "always" : "never"}
      gl={{
        antialias: true,
        powerPreference: "high-performance",
        alpha: false,
        toneMapping: THREE.ACESFilmicToneMapping,
        toneMappingExposure: 1,
        outputColorSpace: THREE.SRGBColorSpace,
      }}
      aria-hidden="true"
    >
      <color attach="background" args={[BACKGROUND]} />
      <fog attach="fog" args={[BACKGROUND, 8, 25]} />
      <PerspectiveCamera makeDefault fov={CAMERA_FOV} position={[3, 2.2, 5]} near={0.1} far={100} />
      <CameraRig isMobile={isMobile} />
      <Lights shadows={!isMobile} />

      <Suspense fallback={null}>
        {/* Iluminación basada en imagen: HDRI de estudio CC0 (Poly Haven). */}
        <Environment files={HDRI_URL} environmentIntensity={0.8} environmentRotation={[0, Math.PI * 0.65, 0]} />

        <group position={[CUP_FOCUS[0], CUP_FOCUS[1] - 0.02, CUP_FOCUS[2]]}>
          <CoffeeCup segments={isMobile ? 56 : 96} />
          <CoffeeSurface transmission={!isMobile} />
          <Steam count={isMobile ? 40 : 60} />
          {!isMobile && (
            <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, SAUCER_BOTTOM_Y - 0.002, 0]} receiveShadow>
              <circleGeometry args={[5, 64]} />
              <shadowMaterial opacity={0.5} />
            </mesh>
          )}
        </group>

        <FloatingBeans count={isMobile ? 150 : 320} isMobile={isMobile} />
        <Dust count={isMobile ? 24 : 44} />
      </Suspense>

      {!isMobile && <Effects />}
    </Canvas>
  );
}
