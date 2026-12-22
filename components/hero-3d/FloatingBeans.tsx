"use client";

import { useEffect, useMemo, useRef } from "react";
import { useFrame } from "@react-three/fiber";
import * as THREE from "three";
import { heroScene } from "@/lib/scene-state";
import {
  applyBeanLayout,
  createBeanGeometry,
  createBeanMaterials,
  createHeroBeanLayout,
  type BeanUniforms,
} from "./bean-system";

interface FloatingBeansProps {
  count: number;
  isMobile: boolean;
}

type BeanMesh = THREE.InstancedMesh<THREE.BufferGeometry, THREE.MeshStandardMaterial>;

export default function FloatingBeans({ count, isMobile }: FloatingBeansProps) {
  const meshRef = useRef<BeanMesh>(null);
  const pointerRef = useRef<THREE.Vector2>(new THREE.Vector2(0, 0));

  const { geometry, material, depthMaterial } = useMemo(() => {
    const geo = isMobile ? createBeanGeometry(18, 12) : createBeanGeometry(28, 20);
    applyBeanLayout(geo, createHeroBeanLayout(count, 20261217));
    const materials = createBeanMaterials();
    return { geometry: geo, material: materials.material, depthMaterial: materials.depthMaterial };
  }, [count, isMobile]);

  useEffect(
    () => () => {
      geometry.dispose();
      material.dispose();
      depthMaterial.dispose();
    },
    [geometry, material, depthMaterial],
  );

  useFrame((state, delta) => {
    const mesh = meshRef.current;
    if (!mesh) return;
    const uniforms = mesh.material.userData.uniforms as BeanUniforms;
    const pointer = pointerRef.current;
    const t = state.clock.elapsedTime;

    uniforms.uTime.value = t;
    uniforms.uProgress.value = heroScene.roast;
    uniforms.uSpin.value = heroScene.beanSpin;
    uniforms.uGather.value = heroScene.gather;
    uniforms.uAspect.value = state.size.width / Math.max(state.size.height, 1);
    uniforms.uCamRight.value.setFromMatrixColumn(state.camera.matrixWorld, 0);
    uniforms.uCamUp.value.setFromMatrixColumn(state.camera.matrixWorld, 1);

    // En táctil sin dedo activo, un "cursor virtual" deriva cerca del centro
    // para que los granos sigan reaccionando.
    let targetX = heroScene.pointerX;
    let targetY = heroScene.pointerY;
    if (isMobile && !heroScene.pointerActive) {
      targetX = Math.sin(t * 0.42) * 0.28;
      targetY = Math.cos(t * 0.31) * 0.22;
    }
    const ease = 1 - Math.exp(-delta * 5);
    pointer.x += (targetX - pointer.x) * ease;
    pointer.y += (targetY - pointer.y) * ease;
    uniforms.uPointer.value.copy(pointer);

    // En escritorio la repulsión aparece cuando el mouse entra en juego.
    const strengthTarget = isMobile || heroScene.pointerActive ? 1 : 0;
    uniforms.uPointerStrength.value += (strengthTarget - uniforms.uPointerStrength.value) * ease;
  });

  return (
    <instancedMesh
      ref={meshRef}
      args={[geometry, material, count]}
      customDepthMaterial={depthMaterial}
      castShadow={!isMobile}
      frustumCulled={false}
    />
  );
}
