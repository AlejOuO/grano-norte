import * as THREE from "three";
import { mergeVertices } from "three/examples/jsm/utils/BufferGeometryUtils.js";
import {
  beanBeginNormal,
  beanBeginVertex,
  beanFragmentPars,
  beanMapFragment,
  beanRoughnessFragment,
  beanVertexPars,
} from "@/lib/shaders/beans";
import { loadPbrSet } from "@/lib/three/pbr";
import { createRandom } from "@/lib/utils/random";

export interface BeanUniforms {
  [name: string]: THREE.IUniform;
  uTime: THREE.IUniform<number>;
  uSpin: THREE.IUniform<number>;
  uGather: THREE.IUniform<number>;
  uFloat: THREE.IUniform<number>;
  uProgress: THREE.IUniform<number>;
  uPointer: THREE.IUniform<THREE.Vector2>;
  uAspect: THREE.IUniform<number>;
  uPointerStrength: THREE.IUniform<number>;
  uCamRight: THREE.IUniform<THREE.Vector3>;
  uCamUp: THREE.IUniform<THREE.Vector3>;
  uGreen: THREE.IUniform<THREE.Color>;
  uDrying: THREE.IUniform<THREE.Color>;
  uCinnamon: THREE.IUniform<THREE.Color>;
  uRoasted: THREE.IUniform<THREE.Color>;
  uTint: THREE.IUniform<THREE.Color>;
  uMapMean: THREE.IUniform<number>;
}

/** Luminancia lineal media del albedo de la textura de grano (medida offline). */
const BEAN_MAP_MEAN = 0.0336;

/**
 * Un grano a partir de una esfera: escalado no uniforme (1.4 × 0.9 × 0.7),
 * una cara aplanada y la hendidura en S sobre esa cara. Conserva UVs para
 * los mapas PBR; los polos quedan en las puntas, donde no se notan.
 */
export function createBeanGeometry(widthSegments: number, heightSegments: number): THREE.BufferGeometry {
  const sphere = new THREE.SphereGeometry(0.08, widthSegments, heightSegments);
  sphere.rotateZ(Math.PI / 2);
  sphere.deleteAttribute("normal");
  const geometry = mergeVertices(sphere);
  sphere.dispose();

  const position = geometry.getAttribute("position") as THREE.BufferAttribute;
  const v = new THREE.Vector3();
  for (let i = 0; i < position.count; i++) {
    v.fromBufferAttribute(position, i);
    v.set(v.x * 1.4, v.y * 0.9, v.z * 0.7);
    if (v.z > 0) {
      v.z *= 0.55;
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

export interface BeanLayout {
  base: Float32Array;
  ring: Float32Array;
  rot: Float32Array;
  phase: Float32Array;
  scale: Float32Array;
  tone: Float32Array;
}

/** Cascarón de radio 1.5 a 3 alrededor de la taza + anillo del money shot. Semilla fija. */
export function createHeroBeanLayout(count: number, seed: number): BeanLayout {
  const random = createRandom(seed);
  const layout = allocate(count);

  for (let i = 0; i < count; i++) {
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
    layout.base.set([x, y, z], i * 3);

    const angle = Math.atan2(z, x);
    const ringRadius = 1.4 + random() * 0.8;
    const ringY = 0.02 + (random() - 0.5) * 0.36 + Math.sin(angle) * 0.14;
    layout.ring.set([Math.cos(angle) * ringRadius, ringY, Math.sin(angle) * ringRadius], i * 3);

    fillInstance(layout, i, random, true);
  }
  return layout;
}

/** Racimo compacto de granos para las fotos de producto. */
export function createClusterLayout(count: number, seed: number): BeanLayout {
  const random = createRandom(seed);
  const layout = allocate(count);
  for (let i = 0; i < count; i++) {
    const angle = random() * Math.PI * 2;
    const radius = Math.sqrt(random()) * 0.3;
    const p: [number, number, number] = [
      Math.cos(angle) * radius * 1.25,
      (random() - 0.5) * 0.3,
      Math.sin(angle) * radius * 0.9,
    ];
    layout.base.set(p, i * 3);
    layout.ring.set(p, i * 3);
    fillInstance(layout, i, random, false);
  }
  return layout;
}

function allocate(count: number): BeanLayout {
  return {
    base: new Float32Array(count * 3),
    ring: new Float32Array(count * 3),
    rot: new Float32Array(count * 4),
    phase: new Float32Array(count),
    scale: new Float32Array(count),
    tone: new Float32Array(count),
  };
}

function fillInstance(layout: BeanLayout, i: number, random: () => number, spinning: boolean): void {
  const axis = new THREE.Vector3(random() - 0.5, random() - 0.5, random() - 0.5).normalize();
  const speed = spinning ? (0.2 + random() * 0.7) * (random() > 0.5 ? 1 : -1) : 0;
  layout.rot.set([axis.x, axis.y, axis.z, speed], i * 4);
  layout.phase[i] = random() * Math.PI * 2;
  layout.scale[i] = 0.85 + random() * 0.3;
  layout.tone[i] = random();
}

export function applyBeanLayout(geometry: THREE.BufferGeometry, layout: BeanLayout): void {
  geometry.setAttribute("aBase", new THREE.InstancedBufferAttribute(layout.base, 3));
  geometry.setAttribute("aRing", new THREE.InstancedBufferAttribute(layout.ring, 3));
  geometry.setAttribute("aRot", new THREE.InstancedBufferAttribute(layout.rot, 4));
  geometry.setAttribute("aPhase", new THREE.InstancedBufferAttribute(layout.phase, 1));
  geometry.setAttribute("aScale", new THREE.InstancedBufferAttribute(layout.scale, 1));
  geometry.setAttribute("aTone", new THREE.InstancedBufferAttribute(layout.tone, 1));
}

export function createBeanUniforms(): BeanUniforms {
  return {
    uTime: { value: 0 },
    uSpin: { value: 0 },
    uGather: { value: 0 },
    uFloat: { value: 1 },
    uProgress: { value: 0 },
    uPointer: { value: new THREE.Vector2(0, 0) },
    uAspect: { value: 1 },
    uPointerStrength: { value: 0 },
    uCamRight: { value: new THREE.Vector3(1, 0, 0) },
    uCamUp: { value: new THREE.Vector3(0, 1, 0) },
    // Familia tierra-oliva: nada de verdes neón ni marrones de dibujo.
    uGreen: { value: new THREE.Color("#5A6B3A") },
    uDrying: { value: new THREE.Color("#9C8C5A") },
    uCinnamon: { value: new THREE.Color("#7A4A26") },
    uRoasted: { value: new THREE.Color("#2D1810") },
    uTint: { value: new THREE.Color("#FFFFFF") },
    uMapMean: { value: BEAN_MAP_MEAN },
  };
}

function injectVertex(shader: THREE.WebGLProgramParametersWithUniforms, uniforms: BeanUniforms): void {
  Object.assign(shader.uniforms, uniforms);
  shader.vertexShader = shader.vertexShader
    .replace("#include <common>", `#include <common>\n${beanVertexPars}`)
    .replace("#include <beginnormal_vertex>", beanBeginNormal)
    .replace("#include <begin_vertex>", beanBeginVertex);
}

export interface BeanMaterials {
  material: THREE.MeshStandardMaterial;
  depthMaterial: THREE.MeshDepthMaterial;
  uniforms: BeanUniforms;
}

/** Material PBR del grano + material de profundidad para que proyecte sombras animadas. */
export function createBeanMaterials(): BeanMaterials {
  const uniforms = createBeanUniforms();
  const pbr = loadPbrSet("coffee-bean", [1, 0.5]);

  const material = new THREE.MeshStandardMaterial({
    color: "#FFFFFF",
    map: pbr.map,
    normalMap: pbr.normalMap,
    normalScale: new THREE.Vector2(1.4, 1.4),
    roughnessMap: pbr.roughnessMap,
    roughness: 0.7,
    aoMap: pbr.aoMap,
    aoMapIntensity: 1,
    metalness: 0,
  });
  material.onBeforeCompile = (shader) => {
    injectVertex(shader, uniforms);
    shader.fragmentShader = shader.fragmentShader
      .replace("#include <common>", `#include <common>\n${beanFragmentPars}`)
      .replace("#include <map_fragment>", beanMapFragment)
      .replace("#include <roughnessmap_fragment>", beanRoughnessFragment);
  };
  material.customProgramCacheKey = () => "grano-norte-bean";
  material.userData.uniforms = uniforms;

  const depthMaterial = new THREE.MeshDepthMaterial({ depthPacking: THREE.RGBADepthPacking });
  depthMaterial.onBeforeCompile = (shader) => injectVertex(shader, uniforms);
  depthMaterial.customProgramCacheKey = () => "grano-norte-bean-depth";

  return { material, depthMaterial, uniforms };
}
