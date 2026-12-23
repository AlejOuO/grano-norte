import * as THREE from "three";
import { mergeVertices } from "three/examples/jsm/utils/BufferGeometryUtils.js";
import {
  beanBeginNormal,
  beanBeginVertex,
  beanFragmentPars,
  beanMapFragment,
  beanNormalFragment,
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
    // Un lado algo más lleno que el otro: el grano real no es simétrico.
    const bulge = 1 + 0.06 * Math.sin((v.x / 0.08) * 1.4);
    v.set(v.x * 1.4, v.y * 0.9 * bulge, v.z * 0.72);
    if (v.z > 0) {
      // Cara plana: apenas convexa, con el canto redondeado.
      v.z *= 0.42;
      const creaseY = Math.sin(v.x * 28) * 0.008;
      const groove = Math.exp(-Math.pow((v.y - creaseY) / 0.016, 2));
      const along = 1 - Math.pow(Math.min(Math.abs(v.x) / 0.108, 1), 4);
      v.z -= groove * along * 0.012;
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

/** Pared interior del cuenco de las fotos de producto: (radio, altura). */
export const BOWL_INNER: ReadonlyArray<readonly [number, number]> = [
  [0.0, 0.08],
  [0.3, 0.09],
  [0.52, 0.15],
  [0.68, 0.27],
  [0.8, 0.43],
  [0.86, 0.58],
];
export const BOWL_RIM_Y = 0.62;
/** Los granos del montón van a escala real frente al cuenco (unos 12 granos de diámetro). */
const BOWL_BEAN_SCALE = 0.6;
export const HEAP_RADIUS = 0.82;

/** Altura de la superficie del montón (una cúpula baja que asoma sobre el borde). */
export function heapDomeY(r: number): number {
  return BOWL_RIM_Y - 0.03 + 0.14 * (1 - Math.pow(Math.min(r / HEAP_RADIUS, 1), 2));
}

/** Radio interior del cuenco a una altura dada (interpolación del perfil). */
function bowlRadiusAt(y: number): number {
  if (y <= BOWL_INNER[0][1]) return 0;
  for (let i = 1; i < BOWL_INNER.length; i++) {
    const [r1, y1] = BOWL_INNER[i];
    const [r0, y0] = BOWL_INNER[i - 1];
    if (y <= y1) return r0 + ((y - y0) / (y1 - y0)) * (r1 - r0);
  }
  return BOWL_INNER[BOWL_INNER.length - 1][0];
}

/** Altura del fondo interior del cuenco a un radio dado. */
function bowlFloorAt(r: number): number {
  for (let i = 1; i < BOWL_INNER.length; i++) {
    const [r1, y1] = BOWL_INNER[i];
    const [r0, y0] = BOWL_INNER[i - 1];
    if (r <= r1) return y0 + ((r - r0) / (r1 - r0)) * (y1 - y0);
  }
  return BOWL_INNER[BOWL_INNER.length - 1][1];
}

const tmpQuat = new THREE.Quaternion();
const tmpYaw = new THREE.Quaternion();
const AXIS_X = new THREE.Vector3(1, 0, 0);
const AXIS_Y = new THREE.Vector3(0, 1, 0);

/** Guarda una orientación fija (sin giro) como eje + ángulo, que es lo que lee el shader. */
function setStaticOrientation(layout: BeanLayout, i: number, q: THREE.Quaternion): void {
  const w = Math.min(Math.max(q.w, -1), 1);
  const angle = 2 * Math.acos(w);
  const s = Math.sqrt(1 - w * w);
  const axis = s < 1e-4 ? [1, 0, 0] : [q.x / s, q.y / s, q.z / s];
  layout.rot.set([axis[0], axis[1], axis[2], 0], i * 4);
  layout.phase[i] = angle;
}

/**
 * Montón de granos en un cuenco + unos pocos sueltos sobre la mesa, para las
 * fotos de producto. La mayoría va en las capas de arriba: es lo que se ve.
 */
export function createBowlLayout(count: number, loose: number, seed: number): BeanLayout {
  const random = createRandom(seed);
  const layout = allocate(count + loose);
  for (let i = 0; i < count; i++) {
    const theta = random() * Math.PI * 2;
    let r = Math.sqrt(random()) * HEAP_RADIUS;
    const dome = heapDomeY(r);
    const depth = Math.abs(random() + random() - 1) * 0.07;
    const y = Math.max(dome - depth, bowlFloorAt(r) + 0.03);
    // Ningún grano atraviesa la pared del cuenco.
    r = Math.min(r, bowlRadiusAt(Math.min(y, BOWL_RIM_Y - 0.02)) - 0.07);
    const p: [number, number, number] = [Math.cos(theta) * r, y, Math.sin(theta) * r];
    layout.base.set(p, i * 3);
    layout.ring.set(p, i * 3);
    fillInstance(layout, i, random, false);
    layout.phase[i] = random() * Math.PI * 2;
    layout.scale[i] *= BOWL_BEAN_SCALE;
  }

  // Sueltos, acostados sobre la mesa: con la cara plana arriba o abajo.
  for (let j = 0; j < loose; j++) {
    const i = count + j;
    const theta = Math.PI * (0.2 + random() * 0.6);
    const r = 1.0 + random() * 0.32;
    fillInstance(layout, i, random, false);
    layout.scale[i] *= BOWL_BEAN_SCALE;
    const faceUp = random() > 0.45;
    tmpQuat.setFromAxisAngle(AXIS_X, faceUp ? -Math.PI / 2 : Math.PI / 2);
    tmpYaw.setFromAxisAngle(AXIS_Y, random() * Math.PI * 2);
    tmpQuat.premultiply(tmpYaw);
    setStaticOrientation(layout, i, tmpQuat);
    const restY = (faceUp ? 0.058 : 0.022) * layout.scale[i];
    const p: [number, number, number] = [Math.cos(theta) * r, restY, Math.sin(theta) * r];
    layout.base.set(p, i * 3);
    layout.ring.set(p, i * 3);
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
    // El verde del café crudo es apagado, casi gris: oliva desaturado.
    uGreen: { value: new THREE.Color("#55613F") },
    uDrying: { value: new THREE.Color("#8E8156") },
    uCinnamon: { value: new THREE.Color("#6B4A30") },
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
    normalScale: new THREE.Vector2(1.1, 1.1),
    roughnessMap: pbr.roughnessMap,
    roughness: 0.8,
    aoMap: pbr.aoMap,
    aoMapIntensity: 1,
    metalness: 0,
  });
  material.onBeforeCompile = (shader) => {
    injectVertex(shader, uniforms);
    shader.fragmentShader = shader.fragmentShader
      .replace("#include <common>", `#include <common>\n${beanFragmentPars}`)
      .replace("#include <map_fragment>", beanMapFragment)
      .replace("#include <roughnessmap_fragment>", beanRoughnessFragment)
      .replace("#include <normal_fragment_maps>", `#include <normal_fragment_maps>\n${beanNormalFragment}`);
  };
  material.customProgramCacheKey = () => "grano-norte-bean";
  material.userData.uniforms = uniforms;

  const depthMaterial = new THREE.MeshDepthMaterial({ depthPacking: THREE.RGBADepthPacking });
  depthMaterial.onBeforeCompile = (shader) => injectVertex(shader, uniforms);
  depthMaterial.customProgramCacheKey = () => "grano-norte-bean-depth";

  return { material, depthMaterial, uniforms };
}
