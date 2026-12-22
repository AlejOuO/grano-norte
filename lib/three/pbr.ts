import * as THREE from "three";

export interface PbrSet {
  map: THREE.Texture;
  normalMap: THREE.Texture;
  roughnessMap: THREE.Texture;
  aoMap: THREE.Texture;
}

const cache = new Map<string, PbrSet>();
let loader: THREE.TextureLoader | null = null;

/**
 * Carga un set PBR (albedo, normal, roughness, AO) desde public/textures/<name>/.
 * Texturas CC0 de Poly Haven reducidas para web. Se cachean por nombre y
 * repetición: la escena del hero y las fotos de producto comparten instancias.
 */
export function loadPbrSet(name: string, repeat: [number, number]): PbrSet {
  const key = `${name}:${repeat.join("x")}`;
  const cached = cache.get(key);
  if (cached) return cached;

  loader ??= new THREE.TextureLoader();
  const load = (file: string, srgb: boolean): THREE.Texture => {
    const texture = loader!.load(`/textures/${name}/${file}`);
    texture.wrapS = THREE.RepeatWrapping;
    texture.wrapT = THREE.RepeatWrapping;
    texture.repeat.set(repeat[0], repeat[1]);
    texture.anisotropy = 4;
    texture.colorSpace = srgb ? THREE.SRGBColorSpace : THREE.NoColorSpace;
    return texture;
  };

  const set: PbrSet = {
    map: load("albedo.jpg", true),
    normalMap: load("normal.jpg", false),
    roughnessMap: load("roughness.jpg", false),
    aoMap: load("ao.jpg", false),
  };
  cache.set(key, set);
  return set;
}

export const HDRI_URL = "/hdri/brown_photostudio_02_1k.hdr";
