"use client";

import { createContext, useEffect, useMemo, useRef, type ReactNode } from "react";
import { usePathname } from "next/navigation";
import Lenis from "lenis";
import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";

export interface LenisController {
  /** Instancia activa de Lenis, o null si el smooth scroll está desactivado. */
  get: () => Lenis | null;
  scrollTo: (target: string | number | HTMLElement) => void;
  stop: () => void;
  start: () => void;
}

export const LenisContext = createContext<LenisController | null>(null);

if (typeof window !== "undefined") {
  gsap.registerPlugin(ScrollTrigger);
}

export default function LenisProvider({ children }: { children: ReactNode }) {
  const lenisRef = useRef<Lenis | null>(null);
  const pathname = usePathname();
  // El "antes" imita un sitio de 2014: scroll nativo, sin suavizado.
  const enabled = !pathname.startsWith("/antes");

  useEffect(() => {
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (reduced || !enabled) return;

    const lenis = new Lenis({
      duration: 1.15,
      smoothWheel: true,
      easing: (t: number): number => Math.min(1, 1.001 - Math.pow(2, -10 * t)),
    });
    lenisRef.current = lenis;

    // ScrollTrigger lee el scroll de Lenis; GSAP marca el ritmo de ambos.
    lenis.on("scroll", ScrollTrigger.update);
    const tick = (time: number): void => lenis.raf(time * 1000);
    gsap.ticker.add(tick);
    gsap.ticker.lagSmoothing(0);

    return () => {
      gsap.ticker.remove(tick);
      lenis.destroy();
      lenisRef.current = null;
    };
  }, [enabled]);

  const controller = useMemo<LenisController>(
    () => ({
      get: () => lenisRef.current,
      scrollTo: (target) => {
        const lenis = lenisRef.current;
        if (lenis) {
          lenis.scrollTo(target, { duration: 1.6 });
          return;
        }
        const el =
          typeof target === "string"
            ? document.querySelector<HTMLElement>(target)
            : typeof target === "number"
              ? null
              : target;
        if (el) el.scrollIntoView({ behavior: "smooth", block: "start" });
        else if (typeof target === "number") window.scrollTo({ top: target, behavior: "smooth" });
      },
      stop: () => lenisRef.current?.stop(),
      start: () => lenisRef.current?.start(),
    }),
    [],
  );

  return <LenisContext.Provider value={controller}>{children}</LenisContext.Provider>;
}
