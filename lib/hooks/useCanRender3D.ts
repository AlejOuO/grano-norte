"use client";

import { useSyncExternalStore } from "react";

interface NavigatorWithMemory extends Navigator {
  deviceMemory?: number;
}

let cachedCanRender: boolean | null = null;

function detectCanRender3D(): boolean {
  if (cachedCanRender !== null) return cachedCanRender;

  const decide = (): boolean => {
    // ?fallback=1 fuerza la versión estática (útil para probar y grabar).
    if (new URLSearchParams(window.location.search).has("fallback")) return false;

    // 1. WebGL2 disponible
    const canvas = document.createElement("canvas");
    const gl = canvas.getContext("webgl2");
    if (!gl) return false;
    gl.getExtension("WEBGL_lose_context")?.loseContext();

    // 2. Movimiento reducido
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return false;

    // 3. Hardware: menos de 4 núcleos Y menos de 4 GB de RAM → fallback
    const cores = navigator.hardwareConcurrency || 2;
    const memory = (navigator as NavigatorWithMemory).deviceMemory || 2;
    if (cores < 4 && memory < 4) return false;

    return true;
  };

  cachedCanRender = decide();
  return cachedCanRender;
}

const subscribeNever = (): (() => void) => () => {};

/**
 * Decide si el dispositivo puede con el canvas 3D.
 * null mientras no se sabe (render del servidor y primera hidratación).
 */
export function useCanRender3D(): boolean | null {
  return useSyncExternalStore<boolean | null>(subscribeNever, detectCanRender3D, () => null);
}

function subscribeMobile(callback: () => void): () => void {
  const mq = window.matchMedia("(max-width: 767px), (pointer: coarse)");
  mq.addEventListener("change", callback);
  return () => mq.removeEventListener("change", callback);
}

function getIsMobile(): boolean {
  return window.matchMedia("(max-width: 767px), (pointer: coarse)").matches;
}

/** Pantalla chica o puntero táctil: menos granos, sin bloom, DPR máximo 1.5. */
export function useIsMobile(): boolean {
  return useSyncExternalStore<boolean>(subscribeMobile, getIsMobile, () => false);
}
