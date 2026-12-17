"use client";

import { useEffect, useMemo } from "react";
import * as THREE from "three";

/**
 * Perfil 2D de la taza (radio, altura), escrito de adentro hacia afuera:
 * fondo interior → pared interior → borde curvo → pared exterior con
 * cintura → pie ancho → centro de la base. El torno lo gira 360°.
 * Se recorre al revés al crear la geometría: así las normales del exterior
 * apuntan hacia afuera y las del interior hacia la cavidad.
 */
const CUP_PROFILE: ReadonlyArray<readonly [number, number]> = [
  [0.0, -0.38],
  [0.4, -0.38],
  [0.47, -0.3],
  [0.52, -0.1],
  [0.55, 0.15],
  [0.58, 0.4],
  [0.6, 0.47],
  [0.615, 0.495],
  [0.635, 0.503],
  [0.652, 0.49],
  [0.655, 0.462],
  [0.63, 0.4],
  [0.6, 0.15],
  [0.565, -0.12],
  [0.54, -0.3],
  [0.515, -0.4],
  [0.5, -0.455],
  [0.512, -0.485],
  [0.48, -0.5],
  [0.0, -0.5],
];

/** Plato: más ancho que alto, con un borde levantado y un pie corto. */
const SAUCER_PROFILE: ReadonlyArray<readonly [number, number]> = [
  [0.0, -0.5],
  [0.5, -0.5],
  [0.75, -0.487],
  [0.92, -0.44],
  [0.955, -0.43],
  [0.965, -0.443],
  [0.93, -0.462],
  [0.76, -0.525],
  [0.47, -0.542],
  [0.43, -0.566],
  [0.0, -0.566],
];

export const SAUCER_BOTTOM_Y = -0.566;

function lathe(profile: ReadonlyArray<readonly [number, number]>, segments: number): THREE.LatheGeometry {
  const points = [...profile].reverse().map(([x, y]) => new THREE.Vector2(x, y));
  return new THREE.LatheGeometry(points, segments);
}

interface CoffeeCupProps {
  segments?: number;
}

export default function CoffeeCup({ segments = 72 }: CoffeeCupProps) {
  const { cup, saucer, handle, material } = useMemo(() => {
    const ceramic = new THREE.MeshStandardMaterial({
      color: "#F5EFE6",
      roughness: 0.6,
      metalness: 0.05,
    });
    // Asa en forma de C: medio toro abierto hacia la taza.
    const handleGeometry = new THREE.TorusGeometry(0.21, 0.048, 18, 48, Math.PI * 1.15);
    return {
      cup: lathe(CUP_PROFILE, segments),
      saucer: lathe(SAUCER_PROFILE, segments),
      handle: handleGeometry,
      material: ceramic,
    };
  }, [segments]);

  useEffect(
    () => () => {
      cup.dispose();
      saucer.dispose();
      handle.dispose();
      material.dispose();
    },
    [cup, saucer, handle, material],
  );

  return (
    <group>
      <mesh geometry={cup} material={material} castShadow receiveShadow />
      <mesh
        geometry={handle}
        material={material}
        position={[0.57, 0.04, 0]}
        rotation={[0, 0, -Math.PI * 0.575]}
        castShadow
      />
      <mesh geometry={saucer} material={material} castShadow receiveShadow />
    </group>
  );
}
