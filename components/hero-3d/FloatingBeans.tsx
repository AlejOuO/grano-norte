"use client";

import { useEffect, useMemo, useRef } from "react";
import { useFrame } from "@react-three/fiber";
import * as THREE from "three";
import { mergeVertices } from "three/examples/jsm/utils/BufferGeometryUtils.js";
import { beansFragmentShader, beansVertexShader } from "@/lib/shaders/beans";
import { heroScene } from "@/lib/scene-state";
import { createRandom } from "@/lib/utils/random";

interface FloatingBeansProps {
  count: number;
  isMobile: boolean;
}

/**
 * Un grano de café a partir de una esfera: escalado no uniforme (1.4 × 0.9 × 0.7),
 * una cara aplanada y la hendidura central en forma de S sobre esa cara.
 */
function createBeanGeometry(widthSegments: number, heightSegments: number): THREE.BufferGeometry {
  const sphere = new THREE.SphereGeometry(0.08, widthSegments, heightSegments);
  sphere.deleteAttribute("normal");
  sphere.deleteAttribute("uv");
  const geometry = mergeVertices(sphere);
  sphere.dispose();

  const position = geometry.getAttribute("position") as THREE.BufferAttribute;
  const v = new THREE.Vector3();
  for (let i = 0; i < position.count; i++) {
    v.fromBufferAttribute(position, i);
    v.set(v.x * 1.4, v.y * 0.9, v.z * 0.7);

    if (v.z > 0) {
      // Cara plana del grano.
      v.z *= 0.55;
      // Hendidura: un surco a lo largo del eje largo, levemente ondulado.
      const creaseY = Math.sin(v.x * 28) * 0.008;
      const groove = Math.exp(-Math.pow((v.y - creaseY) / 0.014, 2));
      const along = 1 - Math.pow(Math.min(Math.abs(v.x) / 0.108, 1), 4);
      v.z -= groove * along * 0.022;
    }
    position.setXYZ(i, v.x, v.y, v.z);
  }
  geometry.computeVertexNormals();
  return geometry;
}

export default function FloatingBeans({ count, isMobile }: FloatingBeansProps) {
  const meshRef = useRef<THREE.InstancedMesh<THREE.BufferGeometry, THREE.ShaderMaterial>>(null);
  const pointerRef = useRef<THREE.Vector2>(new THREE.Vector2(0, 0));

  const { geometry, material } = useMemo(() => {
    const random = createRandom(20261217);
    const base = new Float32Array(count * 3);
    const ring = new Float32Array(count * 3);
    const rot = new Float32Array(count * 4);
    const phase = new Float32Array(count);
    const scale = new Float32Array(count);
    const tone = new Float32Array(count);

    for (let i = 0; i < count; i++) {
      // Cascarón esférico de radio 1.5 a 3, sin tapar la taza desde la cámara.
      let x = 0;
      let y = 0;
      let z = 0;
      for (let attempt = 0; attempt < 12; attempt++) {
        const u = random() * 2 - 1;
        const theta = random() * Math.PI * 2;
        const radius = 1.5 + random() * 1.5;
        const s = Math.sqrt(1 - u * u);
        x = radius * s * Math.cos(theta);
        y = radius * u * 0.72;
        z = radius * s * Math.sin(theta);
        const blocksCup = z > 0.5 && Math.abs(x) < 1.0 && Math.abs(y) < 0.95;
        if (!blocksCup) break;
      }
      base.set([x, y, z], i * 3);

      // Anillo orbital del money shot, levemente inclinado.
      const angle = Math.atan2(z, x);
      const ringRadius = 1.15 + random() * 0.95;
      const ringY = 0.05 + (random() - 0.5) * 0.38 + Math.sin(angle) * 0.16;
      ring.set([Math.cos(angle) * ringRadius, ringY, Math.sin(angle) * ringRadius], i * 3);

      const axis = new THREE.Vector3(random() - 0.5, random() - 0.5, random() - 0.5).normalize();
      const speed = (0.2 + random() * 0.7) * (random() > 0.5 ? 1 : -1);
      rot.set([axis.x, axis.y, axis.z, speed], i * 4);

      phase[i] = random() * Math.PI * 2;
      scale[i] = 0.85 + random() * 0.35;
      tone[i] = random();
    }

    const geo = isMobile ? createBeanGeometry(16, 12) : createBeanGeometry(24, 20);
    geo.setAttribute("aBase", new THREE.InstancedBufferAttribute(base, 3));
    geo.setAttribute("aRing", new THREE.InstancedBufferAttribute(ring, 3));
    geo.setAttribute("aRot", new THREE.InstancedBufferAttribute(rot, 4));
    geo.setAttribute("aPhase", new THREE.InstancedBufferAttribute(phase, 1));
    geo.setAttribute("aScale", new THREE.InstancedBufferAttribute(scale, 1));
    geo.setAttribute("aTone", new THREE.InstancedBufferAttribute(tone, 1));

    const mat = new THREE.ShaderMaterial({
      vertexShader: beansVertexShader,
      fragmentShader: beansFragmentShader,
      uniforms: {
        uTime: { value: 0 },
        uSpin: { value: 0 },
        uGather: { value: 0 },
        uProgress: { value: 0 },
        uIntensity: { value: 0 },
        uPointer: { value: new THREE.Vector2(0, 0) },
        uAspect: { value: 1 },
        uPointerStrength: { value: 1 },
        uFogColor: { value: new THREE.Color("#1A1410") },
        uFogDensity: { value: 0.08 },
      },
    });

    return { geometry: geo, material: mat };
  }, [count, isMobile]);

  useEffect(
    () => () => {
      geometry.dispose();
      material.dispose();
    },
    [geometry, material],
  );

  useFrame((state, delta) => {
    const mesh = meshRef.current;
    if (!mesh) return;
    const uniforms = mesh.material.uniforms;
    const pointer = pointerRef.current;
    const t = state.clock.elapsedTime;

    uniforms.uTime.value = t;
    uniforms.uProgress.value = heroScene.roast;
    uniforms.uSpin.value = heroScene.beanSpin;
    uniforms.uGather.value = heroScene.gather;
    uniforms.uIntensity.value = heroScene.intensity;
    uniforms.uAspect.value = state.size.width / Math.max(state.size.height, 1);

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
    (uniforms.uPointer.value as THREE.Vector2).copy(pointer);
  });

  return <instancedMesh ref={meshRef} args={[geometry, material, count]} frustumCulled={false} />;
}
