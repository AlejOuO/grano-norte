"use client";

import { Suspense, useEffect, useMemo } from "react";
import { Canvas, useFrame } from "@react-three/fiber";
import { Environment, PerspectiveCamera } from "@react-three/drei";
import { DepthOfField, EffectComposer, N8AO, Noise, ToneMapping, Vignette } from "@react-three/postprocessing";
import { ToneMappingMode } from "postprocessing";
import * as THREE from "three";
import {
  applyBeanLayout,
  BOWL_INNER,
  BOWL_RIM_Y,
  createBeanGeometry,
  createBeanMaterials,
  createBowlLayout,
  HEAP_RADIUS,
  heapDomeY,
} from "@/components/hero-3d/bean-system";
import { lathe } from "@/components/hero-3d/CoffeeCup";
import { HDRI_URL, loadPbrSet } from "@/lib/three/pbr";

interface StillConfig {
  roast: number;
  tint: string;
  seed: number;
  /** Giro de la cámara alrededor del cuenco: cada foto con su propio ángulo. */
  yaw: number;
}

/** Cada café con su punto de tueste: el honey más claro, el natural rojizo, la edición limitada más oscura. */
const STILLS: Record<string, StillConfig> = {
  "lavado-casanare": { roast: 0.84, tint: "#FFFFFF", seed: 11, yaw: 0.25 },
  "honey-del-meta": { roast: 0.77, tint: "#F2E9DC", seed: 23, yaw: -0.3 },
  "natural-villavicencio": { roast: 0.88, tint: "#FFDCD0", seed: 37, yaw: 0.55 },
  "piedemonte-especial": { roast: 1, tint: "#FFFFFF", seed: 51, yaw: -0.6 },
};

const HEAP_COUNT = 900;
const LOOSE_COUNT = 6;

/**
 * Perfil del cuenco (radio, altura) en el mismo orden que la taza del hero:
 * pared interior hacia arriba, borde, pared exterior hacia abajo, pie.
 */
const BOWL_PROFILE: ReadonlyArray<readonly [number, number]> = [
  ...BOWL_INNER,
  [0.875, BOWL_RIM_Y],
  [0.895, BOWL_RIM_Y + 0.01],
  [0.913, BOWL_RIM_Y - 0.004],
  [0.91, 0.56],
  [0.85, 0.4],
  [0.73, 0.22],
  [0.58, 0.08],
  [0.46, 0.03],
  [0.44, 0.0],
  [0.0, 0.0],
];

function Beans({ config }: { config: StillConfig }) {
  const { geometry, material, depthMaterial } = useMemo(() => {
    const geo = createBeanGeometry(24, 16);
    applyBeanLayout(geo, createBowlLayout(HEAP_COUNT, LOOSE_COUNT, config.seed));
    const materials = createBeanMaterials();
    const u = materials.uniforms;
    u.uFloat.value = 0;
    u.uProgress.value = config.roast;
    u.uTint.value = new THREE.Color(config.tint);
    u.uPointerStrength.value = 0;
    return { geometry: geo, material: materials.material, depthMaterial: materials.depthMaterial };
  }, [config]);

  useEffect(
    () => () => {
      geometry.dispose();
      material.dispose();
      depthMaterial.dispose();
    },
    [geometry, material, depthMaterial],
  );

  return (
    <instancedMesh
      args={[geometry, material, HEAP_COUNT + LOOSE_COUNT]}
      customDepthMaterial={depthMaterial}
      castShadow
      receiveShadow
      frustumCulled={false}
    />
  );
}

/** Cuenco de gres esmaltado en crema, hecho a mano (leve temblor de pared). */
function Bowl() {
  const { geometry, material } = useMemo(() => {
    const pbr = loadPbrSet("ceramic", [4, 2]);
    const mat = new THREE.MeshPhysicalMaterial({
      map: pbr.map,
      normalMap: pbr.normalMap,
      normalScale: new THREE.Vector2(0.18, 0.18),
      roughnessMap: pbr.roughnessMap,
      roughness: 0.5,
      clearcoat: 1,
      clearcoatRoughness: 0.09,
      metalness: 0,
    });
    mat.color.setRGB(1.3, 1.3, 1.32);
    return { geometry: lathe(BOWL_PROFILE, 128, 0.008), material: mat };
  }, []);

  useEffect(
    () => () => {
      geometry.dispose();
      material.dispose();
    },
    [geometry, material],
  );

  return <mesh geometry={geometry} material={material} castShadow receiveShadow />;
}

/**
 * Núcleo oscuro bajo la capa visible de granos: donde quedan huecos se ve
 * sombra, como los granos de más abajo, y no el fondo claro del cuenco.
 */
function HeapCore() {
  const geometry = useMemo(() => {
    const points: THREE.Vector2[] = [];
    const edge = HEAP_RADIUS + 0.03;
    for (let i = 0; i <= 24; i++) {
      const r = (i / 24) * edge;
      points.push(new THREE.Vector2(r, heapDomeY(r) - 0.075));
    }
    return new THREE.LatheGeometry(points, 64);
  }, []);

  useEffect(() => () => geometry.dispose(), [geometry]);

  return (
    <mesh geometry={geometry}>
      <meshStandardMaterial color="#120A05" roughness={1} side={THREE.DoubleSide} />
    </mesh>
  );
}

/** Mesa de nogal oscuro (textura CC0 de Poly Haven, oscurecida). */
function Table() {
  const material = useMemo(() => {
    const pbr = loadPbrSet("walnut", [2.5, 2.5]);
    const mat = new THREE.MeshStandardMaterial({
      map: pbr.map,
      normalMap: pbr.normalMap,
      normalScale: new THREE.Vector2(0.6, 0.6),
      roughnessMap: pbr.roughnessMap,
      roughness: 0.75,
      aoMap: pbr.aoMap,
      metalness: 0,
    });
    mat.color.setRGB(0.24, 0.19, 0.155);
    return mat;
  }, []);

  useEffect(() => () => material.dispose(), [material]);

  return (
    <mesh rotation={[-Math.PI / 2, 0, 0]} receiveShadow material={material}>
      <planeGeometry args={[14, 14]} />
    </mesh>
  );
}

const FOCUS: [number, number, number] = [0, 0.7, 0.25];

function CameraAim() {
  useFrame((state) => state.camera.lookAt(0, 0.42, 0.2));
  return null;
}

export default function ProductStill({ id }: { id: string }) {
  const config = STILLS[id];
  if (!config) return null;

  // Cámara a unos 38° sobre la mesa, como una foto de catálogo.
  const distance = 5.1;
  const elevation = 0.6;
  const position: [number, number, number] = [
    Math.sin(config.yaw) * Math.cos(elevation) * distance,
    Math.sin(elevation) * distance,
    Math.cos(config.yaw) * Math.cos(elevation) * distance,
  ];

  return (
    <Canvas
      shadows={{ type: THREE.PCFSoftShadowMap }}
      dpr={1.5}
      gl={{ antialias: false, toneMapping: THREE.ACESFilmicToneMapping, outputColorSpace: THREE.SRGBColorSpace }}
    >
      <color attach="background" args={["#0A0806"]} />
      <fog attach="fog" args={["#0A0806", 4.5, 9]} />
      <PerspectiveCamera makeDefault fov={30} position={position} near={0.1} far={30} />
      <CameraAim />

      {/* Luz de ventana: lateral, alta y suave. Deja la mesa del fondo en penumbra. */}
      <spotLight
        position={[-3.2, 4.6, 1.4]}
        intensity={80}
        color="#FFE2BC"
        angle={0.36}
        penumbra={0.9}
        decay={2}
        castShadow
        shadow-mapSize-width={2048}
        shadow-mapSize-height={2048}
        shadow-bias={-0.00015}
        shadow-normalBias={0.012}
        shadow-radius={5}
      />
      {/* Contraluz tenue: separa el borde del montón del fondo. */}
      <spotLight position={[2.4, 2.2, -3.4]} intensity={18} color="#C99A5F" angle={0.6} penumbra={1} decay={2} />

      <Suspense fallback={null}>
        <Environment files={HDRI_URL} environmentIntensity={0.16} environmentRotation={[0, Math.PI * 0.65, 0]} />
        <Table />
        <Bowl />
        <HeapCore />
        <Beans config={config} />
      </Suspense>

      <EffectComposer multisampling={0}>
        {/* Oclusión entre los granos: la sombra de contacto que hace creíble el montón. */}
        <N8AO aoRadius={0.12} distanceFalloff={0.5} intensity={2.6} quality="ultra" color="#000000" />
        <DepthOfField target={FOCUS} focusRange={0.55} bokehScale={5} />
        <ToneMapping mode={ToneMappingMode.ACES_FILMIC} />
        <Vignette offset={0.25} darkness={0.65} />
        <Noise opacity={0.02} premultiply />
      </EffectComposer>
    </Canvas>
  );
}
