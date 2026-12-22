/**
 * Estado compartido entre el DOM (GSAP ScrollTrigger, eventos de puntero) y la
 * escena 3D. Es un objeto mutable a propósito: la escena lo lee en cada frame
 * dentro de useFrame, sin pasar por React, así el scroll nunca provoca renders.
 *
 * GSAP interpola estas propiedades con scrub, así que todo es reversible:
 * al subir, cada valor vuelve exactamente por donde vino.
 */
export interface HeroSceneState {
  /** Progreso global del hero, 0 a 1. */
  progress: number;
  /** Distancia de la cámara al centro. */
  camRadius: number;
  /** Ángulo de la cámara alrededor del eje Y, en radianes. */
  camAngle: number;
  camHeight: number;
  /** Desplazamiento vertical del encuadre, en fracciones de media altura del frame (negativo sube la taza). */
  lookY: number;
  /** 1 = taza en un tercio del frame (regla de tercios, espacio para el texto); 0 = centrada. */
  framing: number;
  /** Rotación global de los granos alrededor del eje Y. */
  beanSpin: number;
  /** 0 = grano verde, 1 = tostado oscuro. */
  roast: number;
  /** 0 = granos dispersos, 1 = granos en anillo orbitando la taza. */
  gather: number;
  /** Intensidad del "money shot": luz, vapor y brillo. */
  intensity: number;
  /** Puntero objetivo en coordenadas normalizadas (-1 a 1). */
  pointerX: number;
  pointerY: number;
  /** true mientras hay mouse o un dedo activo sobre la pantalla. */
  pointerActive: boolean;
}

export const INITIAL_HERO_SCENE: Readonly<HeroSceneState> = {
  progress: 0,
  // Cámara angulada, nunca plana al objeto: equivale a (3, 2.2, 5) mirando la taza.
  camRadius: 5.83,
  camAngle: 0.54,
  camHeight: 2.2,
  lookY: 0,
  framing: 1,
  beanSpin: 0,
  roast: 0,
  gather: 0,
  intensity: 0,
  pointerX: 0,
  pointerY: 0,
  pointerActive: false,
};

export const heroScene: HeroSceneState = { ...INITIAL_HERO_SCENE };
