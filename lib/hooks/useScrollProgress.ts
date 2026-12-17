"use client";

import type { RefObject } from "react";
import { useScroll, type MotionValue } from "framer-motion";

/**
 * Progreso 0 a 1 de una sección alta con contenido sticky:
 * 0 cuando su borde superior toca el del viewport, 1 cuando su borde inferior
 * toca el del viewport. Es reversible por construcción: depende solo del scroll.
 */
export function useScrollProgress(target: RefObject<HTMLElement | null>): MotionValue<number> {
  const { scrollYProgress } = useScroll({
    target,
    offset: ["start start", "end end"],
  });
  return scrollYProgress;
}
