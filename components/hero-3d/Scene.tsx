"use client";

import { Suspense, useCallback, useEffect, useRef, useState } from "react";
import { Canvas, useFrame, useThree } from "@react-three/fiber";
import { Environment, PerformanceMonitor, PerspectiveCamera } from "@react-three/drei";
import { Bloom, DepthOfField, EffectComposer, Noise, SMAA, ToneMapping, Vignette } from "@react-three/postprocessing";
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
/** Centro visual de la taza en coordenadas de mundo: ahí mira la cámara. */
export const CUP_FOCUS: [number, number, number] = [0, -0.1, 0];

interface SceneProps {
  isMobile: boolean;
  /** false cuando el hero sale de pantalla: se detiene el render loop. */
  active: boolean;
  /** Se llama cuando los shaders ya están compilados y hay imagen que mostrar. */
  onReady?: () => void;
  /** Render para imagen fija (fallback): suma DOF y MSAA, que en tiempo real no caben. */
  still?: boolean;
}

/** "high": con bloom; "low": sin bloom y a resolución 1×. */
type Quality = "high" | "low";

/**
 * Compila los shaders en paralelo (KHR_parallel_shader_compile) con el render
 * loop detenido: si se dibuja antes, el primer cuadro compila todo de golpe en
 * el hilo principal (medido: ~1.4 s congelado en Direct3D). Recién después se
 * enciende el loop y, dos cuadros más tarde, se revela el canvas.
 * La sombra de la taza es estática: se calcula en los primeros cuadros y listo.
 */
interface WarmUpProps {
  /** true si la escena se dibuja en el buffer del composer (escritorio) y no en el canvas. */
  offscreen: boolean;
  onCompiled: () => void;
  onReady?: () => void;
}

function WarmUp({ offscreen, onCompiled, onReady }: WarmUpProps) {
  const gl = useThree((state) => state.gl);
  const scene = useThree((state) => state.scene);
  const camera = useThree((state) => state.camera);
  const shadowFrames = useRef<number>(0);

  useEffect(() => {
    let cancelled = false;
    let raf = 0;
    // Las variantes de shader dependen del destino (canvas sRGB o buffer lineal
    // del composer): se compila contra un destino equivalente al real.
    const target = offscreen ? new THREE.WebGLRenderTarget(1, 1, { type: THREE.HalfFloatType }) : null;
    gl.setRenderTarget(target);
    const compiling = gl.compileAsync(scene, camera);
    gl.setRenderTarget(null);
    target?.dispose();
    compiling
      .catch(() => undefined)
      .then(() => {
        if (cancelled) return;
        onCompiled();
        raf = requestAnimationFrame(() => {
          raf = requestAnimationFrame(() => {
            if (!cancelled) onReady?.();
          });
        });
      });
    return () => {
      cancelled = true;
      cancelAnimationFrame(raf);
    };
  }, [gl, scene, camera, offscreen, onCompiled, onReady]);

  useFrame((state) => {
    if (shadowFrames.current < 4) {
      state.gl.shadowMap.needsUpdate = true;
      shadowFrames.current += 1;
    }
  });

  return null;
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

    // La niebla acompaña la distancia de la cámara (en vertical se aleja mucho):
    // empieza justo antes de la taza y hunde en la oscuridad los granos del fondo.
    const fog = state.scene.fog;
    if (fog instanceof THREE.Fog) {
      fog.near = distance - 0.25;
      fog.far = distance + 6.5;
    }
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

/**
 * Postprocesado medido en una GPU integrada (AMD Radeon, 1080p): el DOF costaba
 * ~27 ms por cuadro, el MSAA ~17 ms y la transmisión del líquido ~11 ms. Se
 * quedan solo los efectos baratos; la profundidad la dan la niebla y la luz,
 * y el DOF queda para las fotos fijas, donde no cuesta nada.
 */
function Effects({ quality, still }: { quality: Quality; still: boolean }) {
  return (
    <EffectComposer multisampling={still ? 4 : 0} enableNormalPass={false}>
      {still ? <DepthOfField target={CUP_FOCUS} focusRange={1.3} bokehScale={3.5} /> : <></>}
      {quality === "high" ? (
        <Bloom intensity={0.3} luminanceThreshold={0.9} luminanceSmoothing={0.025} mipmapBlur levels={5} />
      ) : (
        <></>
      )}
      {/* El composer apaga el tone mapping del renderer: ACES se aplica aquí. */}
      <ToneMapping mode={ToneMappingMode.ACES_FILMIC} />
      <Vignette offset={0.3} darkness={0.5} />
      <Noise opacity={0.015} premultiply />
      <SMAA />
    </EffectComposer>
  );
}

export default function Scene({ isMobile, active, onReady, still = false }: SceneProps) {
  const [quality, setQuality] = useState<Quality>("high");
  // El monitor de rendimiento arranca después de la carga: compilar shaders baja
  // los fps unos instantes y no debe contar como "equipo lento".
  const [monitoring, setMonitoring] = useState<boolean>(false);
  const [compiled, setCompiled] = useState<boolean>(false);
  const handleCompiled = useCallback((): void => setCompiled(true), []);
  const handleReady = useCallback((): void => {
    onReady?.();
    window.setTimeout(() => setMonitoring(true), 1500);
  }, [onReady]);
  const high = !isMobile && quality === "high";
  const maxDpr = isMobile ? 1.5 : high ? 1.25 : 1;

  return (
    <Canvas
      shadows={isMobile ? false : { type: THREE.PCFShadowMap }}
      dpr={[1, maxDpr]}
      frameloop={active && compiled ? "always" : "never"}
      gl={{
        // Con composer el antialiasing lo hace SMAA; sin él (móvil), el del contexto.
        antialias: isMobile,
        powerPreference: "high-performance",
        alpha: false,
        toneMapping: THREE.ACESFilmicToneMapping,
        toneMappingExposure: 1,
        outputColorSpace: THREE.SRGBColorSpace,
      }}
      onCreated={({ gl }) => {
        gl.shadowMap.autoUpdate = false;
      }}
      aria-hidden="true"
    >
      {/* Si el equipo no sostiene la tasa de cuadros, baja la calidad y no vuelve a subirla. */}
      {monitoring && !isMobile && (
        <PerformanceMonitor
          bounds={() => [45, 200]}
          flipflops={1}
          onDecline={() => setQuality("low")}
          onFallback={() => setQuality("low")}
        />
      )}
      <color attach="background" args={[BACKGROUND]} />
      {/* Niebla cercana: los granos del fondo se hunden en la oscuridad (profundidad sin DOF). */}
      <fog attach="fog" args={[BACKGROUND, 5.6, 12]} />
      <PerspectiveCamera makeDefault fov={CAMERA_FOV} position={[3, 2.2, 5]} near={0.1} far={100} />
      <CameraRig isMobile={isMobile} />
      <Lights shadows={!isMobile} />

      <Suspense fallback={null}>
        {/* Iluminación basada en imagen: HDRI de estudio CC0 (Poly Haven). */}
        <Environment files={HDRI_URL} environmentIntensity={0.62} environmentRotation={[0, Math.PI * 0.65, 0]} />

        <group position={[CUP_FOCUS[0], CUP_FOCUS[1] - 0.02, CUP_FOCUS[2]]}>
          <CoffeeCup segments={isMobile ? 56 : 96} />
          <CoffeeSurface />
          <Steam count={isMobile ? 36 : 54} />
          {!isMobile && (
            <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, SAUCER_BOTTOM_Y - 0.002, 0]} receiveShadow>
              <circleGeometry args={[5, 64]} />
              <shadowMaterial opacity={0.5} />
            </mesh>
          )}
        </group>

        <FloatingBeans count={isMobile ? 120 : 220} isMobile={isMobile} />
        <Dust count={isMobile ? 20 : 36} />
        <WarmUp offscreen={!isMobile} onCompiled={handleCompiled} onReady={handleReady} />
      </Suspense>

      {!isMobile && <Effects quality={high ? "high" : "low"} still={still} />}
    </Canvas>
  );
}
