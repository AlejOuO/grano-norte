"use client";

import dynamic from "next/dynamic";
import Link from "next/link";
import { useCallback, useEffect, useRef, useState, type MouseEvent } from "react";
import {
  motion,
  useMotionValueEvent,
  useReducedMotion,
  useTransform,
  type MotionValue,
} from "framer-motion";
import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import clsx from "clsx";
import { useCanRender3D, useIsMobile } from "@/lib/hooks/useCanRender3D";
import { useLenis } from "@/lib/hooks/useLenis";
import { useScrollProgress } from "@/lib/hooks/useScrollProgress";
import { heroScene, INITIAL_HERO_SCENE } from "@/lib/scene-state";
import { brand, hero } from "@/lib/utils/fictional-content";
import StaticHeroFallback from "@/components/ui/StaticHeroFallback";

// El canvas 3D (three, R3F, postprocessing) va en su propio chunk y solo en el navegador.
const Scene = dynamic(() => import("@/components/hero-3d/Scene"), { ssr: false });

type HeroMode = "pending" | "3d" | "fallback";

/**
 * Guion del scroll del hero (progreso 0 → 1 de la sección fijada). Todo con
 * scrub: al subir, cada paso se deshace exactamente al revés.
 * 0.00–0.29  dolly in y los granos giran; el texto se revela línea a línea y sale
 * 0.30–0.55  los granos pasan de verdes a tostados (el medidor aparece sin texto encima)
 * 0.50–0.75  la cámara baja y rodea la taza hacia un ángulo lateral
 * 0.70–0.90  money shot: anillo de granos tostados, más luz, más vapor, "Grano Norte"
 * 0.90–1.00  el canvas se funde con el fondo de la sección de productos
 */
const STAGES = {
  subtitle1: [0.02, 0.06],
  subtitle2: [0.05, 0.09],
  ctas: [0.08, 0.12],
  copyOut: [0.21, 0.28],
  // El medidor entra cuando el copy ya salió: nunca comparten pantalla.
  meter: [0.28, 0.32, 0.56, 0.61],
  roast: [0.3, 0.55],
  money: [0.77, 0.82, 0.89, 0.95],
} as const;

const ROAST_STAGES: Array<{ until: number; label: string }> = [
  { until: 0.12, label: "Grano verde" },
  { until: 0.45, label: "Secado" },
  { until: 0.8, label: "Primer crack" },
  { until: 1.01, label: "Tueste medio" },
];

function useReveal(progress: MotionValue<number>, range: readonly [number, number]) {
  const opacity = useTransform(progress, [range[0], range[1]], [0, 1]);
  const y = useTransform(progress, [range[0], range[1]], [22, 0]);
  return { opacity, y };
}

/**
 * Medidor de tueste: acompaña el cambio de color de los granos. Vive aparte
 * para que su estado (etapa y temperatura) no vuelva a renderizar el hero.
 */
function RoastMeter({ progress }: { progress: MotionValue<number> }) {
  // Etapa y temperatura se escriben directo en el DOM: cambian en cada cuadro
  // de scroll y no vale la pena pasar por un render de React.
  const labelRef = useRef<HTMLParagraphElement>(null);
  const tempRef = useRef<HTMLSpanElement>(null);
  const opacity = useTransform(progress, [...STAGES.meter], [0, 1, 1, 0]);
  const fill = useTransform(progress, [...STAGES.roast], [0, 1]);
  // Color sólido que cambia con el tueste. (Un degradado de cuatro paradas
  // obligaba al navegador a compilar un shader de rasterizado a mitad del
  // scroll: ~300 ms congelado en una GPU integrada.)
  const fillColor = useTransform(
    progress,
    [STAGES.roast[0], STAGES.roast[0] + 0.1, STAGES.roast[0] + 0.18, STAGES.roast[1]],
    ["#5A6B3A", "#9C8C5A", "#7A4A26", "#B8945F"],
  );

  useMotionValueEvent(progress, "change", (v: number) => {
    const roast = Math.min(Math.max((v - STAGES.roast[0]) / (STAGES.roast[1] - STAGES.roast[0]), 0), 1);
    const stage = ROAST_STAGES.find((s) => roast < s.until) ?? ROAST_STAGES[ROAST_STAGES.length - 1];
    const label = labelRef.current;
    const temp = tempRef.current;
    if (label && label.textContent !== stage.label) label.textContent = stage.label;
    if (temp) temp.textContent = `${Math.round(90 + roast * 122)} °C`;
  });

  return (
    <motion.div
      aria-hidden="true"
      className="absolute left-6 top-24 z-10 w-[min(15rem,60vw)] will-change-[opacity] md:bottom-12 md:left-12 md:top-auto"
      style={{ opacity }}
    >
      <div className="flex items-baseline justify-between gap-4">
        <span className="label-mono text-cream/50">Tueste</span>
        <span ref={tempRef} className="label-mono tabular-nums text-cream/70">
          90 °C
        </span>
      </div>
      <p ref={labelRef} className="mt-2 font-display text-[1.6rem] font-light leading-none text-cream">
        {ROAST_STAGES[0].label}
      </p>
      <div className="relative mt-4 h-px w-full bg-cream/15">
        <motion.div
          className="absolute inset-y-0 left-0 w-full origin-left will-change-transform"
          style={{ scaleX: fill, backgroundColor: fillColor }}
        />
      </div>
    </motion.div>
  );
}

export default function Hero() {
  const canRender = useCanRender3D();
  const isMobile = useIsMobile();
  const reducedMotion = useReducedMotion();
  const mode: HeroMode = canRender === null ? "pending" : canRender ? "3d" : "fallback";
  const scrollDriven = mode !== "fallback";

  const sectionRef = useRef<HTMLElement>(null);
  const canvasWrapRef = useRef<HTMLDivElement>(null);
  const [inView, setInView] = useState<boolean>(true);
  // El canvas se monta cuando el navegador queda libre (después de la animación
  // de entrada del título) y aparece en fundido cuando ya compiló sus shaders.
  const [sceneMounted, setSceneMounted] = useState<boolean>(false);
  const [sceneReady, setSceneReady] = useState<boolean>(false);
  const handleSceneReady = useCallback((): void => setSceneReady(true), []);
  const lenis = useLenis();

  const progress = useScrollProgress(sectionRef);

  // Revelado línea a línea, reversible: depende solo de la posición del scroll.
  const subtitle1 = useReveal(progress, STAGES.subtitle1);
  const subtitle2 = useReveal(progress, STAGES.subtitle2);
  const ctas = useReveal(progress, STAGES.ctas);
  const ctasPointer = useTransform(progress, (v: number) =>
    v > STAGES.ctas[0] && v < STAGES.copyOut[1] ? "auto" : "none",
  );
  const copyOpacity = useTransform(progress, [...STAGES.copyOut], [1, 0]);
  const copyY = useTransform(progress, [...STAGES.copyOut], [0, -40]);
  const cueOpacity = useTransform(progress, [0, 0.03], [1, 0]);
  const moneyOpacity = useTransform(progress, [...STAGES.money], [0, 1, 1, 0]);
  const moneyScale = useTransform(progress, [STAGES.money[0], STAGES.money[3]], [0.97, 1.02]);
  const moneyY = useTransform(progress, [STAGES.money[0], STAGES.money[3]], [24, -8]);

  // Timeline principal: GSAP + ScrollTrigger (scrub) sobre el estado de la escena.
  useEffect(() => {
    if (mode !== "3d") return;
    const section = sectionRef.current;
    const canvasWrap = canvasWrapRef.current;
    if (!section || !canvasWrap) return;

    gsap.registerPlugin(ScrollTrigger);
    Object.assign(heroScene, INITIAL_HERO_SCENE);

    const ctx = gsap.context(() => {
      const tl = gsap.timeline({
        defaults: { ease: "none" },
        scrollTrigger: {
          trigger: section,
          start: "top top",
          end: "bottom bottom",
          scrub: true,
          onUpdate: (self) => {
            heroScene.progress = self.progress;
          },
        },
      });

      // 1. Dolly in y los granos se reorganizan girando en Y.
      tl.to(heroScene, { camRadius: 4.9, duration: 0.25, ease: "power1.inOut" }, 0)
        .to(heroScene, { beanSpin: Math.PI * 0.6, duration: 0.25 }, 0)
        // 2. Verde → tostado: el efecto estrella.
        .to(heroScene, { roast: 1, duration: STAGES.roast[1] - STAGES.roast[0] }, STAGES.roast[0])
        .to(heroScene, { beanSpin: Math.PI * 1.05, duration: 0.25 }, 0.25)
        // 3. La cámara baja y rodea la taza hacia el otro lado.
        .to(heroScene, { camAngle: -0.42, camHeight: 1.35, camRadius: 5.3, duration: 0.25, ease: "power1.inOut" }, 0.5)
        .to(heroScene, { beanSpin: Math.PI * 1.5, duration: 0.25 }, 0.5)
        // Money shot: anillo de granos tostados, taza al tercio superior, nombre abajo.
        .to(heroScene, { gather: 1, duration: 0.1, ease: "power2.inOut" }, 0.7)
        .to(heroScene, { framing: 0, lookY: -0.3, duration: 0.1, ease: "power1.inOut" }, 0.7)
        .to(heroScene, { intensity: 1, duration: 0.08 }, 0.74)
        .to(heroScene, { beanSpin: Math.PI * 2.1, duration: 0.25 }, 0.75)
        // 4. Fundido del canvas hacia el fondo de la siguiente sección.
        .to(canvasWrap, { opacity: 0, duration: 0.1, ease: "power1.in" }, 0.9);
    }, section);

    ScrollTrigger.refresh();
    return () => ctx.revert();
  }, [mode]);

  // Mouse en escritorio, dedo en táctil.
  useEffect(() => {
    if (mode !== "3d") return;
    const toNdc = (x: number, y: number): void => {
      heroScene.pointerX = (x / window.innerWidth) * 2 - 1;
      heroScene.pointerY = -((y / window.innerHeight) * 2 - 1);
      heroScene.pointerActive = true;
    };
    const onPointerMove = (e: PointerEvent): void => {
      if (e.pointerType === "mouse") toNdc(e.clientX, e.clientY);
    };
    const onTouch = (e: TouchEvent): void => {
      const touch = e.touches[0];
      if (touch) toNdc(touch.clientX, touch.clientY);
    };
    const onTouchEnd = (): void => {
      heroScene.pointerActive = false;
    };
    const onMouseLeave = (): void => {
      heroScene.pointerActive = false;
    };
    document.documentElement.addEventListener("mouseleave", onMouseLeave);
    window.addEventListener("pointermove", onPointerMove, { passive: true });
    window.addEventListener("touchstart", onTouch, { passive: true });
    window.addEventListener("touchmove", onTouch, { passive: true });
    window.addEventListener("touchend", onTouchEnd, { passive: true });
    window.addEventListener("touchcancel", onTouchEnd, { passive: true });
    return () => {
      window.removeEventListener("pointermove", onPointerMove);
      window.removeEventListener("touchstart", onTouch);
      window.removeEventListener("touchmove", onTouch);
      window.removeEventListener("touchend", onTouchEnd);
      window.removeEventListener("touchcancel", onTouchEnd);
      document.documentElement.removeEventListener("mouseleave", onMouseLeave);
    };
  }, [mode]);

  useEffect(() => {
    if (mode !== "3d") return;
    const idle = window.requestIdleCallback
      ? window.requestIdleCallback(() => setSceneMounted(true), { timeout: 900 })
      : window.setTimeout(() => setSceneMounted(true), 400);
    return () => {
      if (window.cancelIdleCallback) window.cancelIdleCallback(idle);
      else window.clearTimeout(idle);
    };
  }, [mode]);

  // El render loop se pausa cuando el hero ya no está en pantalla.
  useEffect(() => {
    const section = sectionRef.current;
    if (!section || mode !== "3d") return;
    const observer = new IntersectionObserver(([entry]) => setInView(entry.isIntersecting), {
      rootMargin: "100px 0px",
    });
    observer.observe(section);
    return () => observer.disconnect();
  }, [mode]);

  const goTo = (selector: string) => (event: MouseEvent<HTMLAnchorElement>) => {
    event.preventDefault();
    lenis.scrollTo(selector);
  };

  const words = hero.title.split(" ");

  return (
    <section
      ref={sectionRef}
      aria-label="Grano Norte"
      className={clsx("relative bg-ink", mode === "3d" ? "h-[560vh]" : "h-svh min-h-[560px]")}
    >
      <div className="sticky top-0 h-svh min-h-[560px] w-full overflow-hidden bg-ink text-cream">
        {mode === "3d" && (
          <div ref={canvasWrapRef} className="absolute inset-0">
            <div
              className={clsx(
                "absolute inset-0 transition-opacity duration-[1600ms] ease-out",
                sceneReady ? "opacity-100" : "opacity-0",
              )}
            >
              {sceneMounted && <Scene isMobile={isMobile} active={inView} onReady={handleSceneReady} />}
            </div>
          </div>
        )}
        {mode === "fallback" && <StaticHeroFallback />}

        {/* Sin postprocesado (móvil y fallback) la viñeta va en CSS. */}
        {(isMobile || mode === "fallback") && (
          <div aria-hidden="true" className="vignette pointer-events-none absolute inset-0" />
        )}

        {/* Velo para que el texto se lea sobre los granos */}
        <motion.div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 will-change-[opacity] bg-[linear-gradient(to_top,rgba(10,8,6,0.94)_0%,rgba(10,8,6,0.6)_42%,transparent_68%)] md:bg-[linear-gradient(to_right,rgba(10,8,6,0.88)_0%,rgba(10,8,6,0.5)_38%,transparent_62%)]"
          style={scrollDriven ? { opacity: copyOpacity } : undefined}
        />

        <header className="absolute inset-x-0 top-0 z-10 flex items-center justify-between px-6 pt-6 md:px-12 md:pt-9">
          <Link href="/" className="font-display text-[1.55rem] font-normal leading-none tracking-[-0.01em] md:text-[1.8rem]">
            {brand.name}
          </Link>
          <span className="label-mono hidden text-cream/55 sm:block">Villavicencio, Meta</span>
        </header>

        {/* Copy del hero */}
        <motion.div
          className="absolute inset-x-0 bottom-0 z-10 px-6 pb-24 will-change-[opacity,transform] md:inset-y-0 md:flex md:max-w-[min(50rem,54vw)] md:flex-col md:justify-center md:px-12 md:pb-0"
          style={scrollDriven ? { opacity: copyOpacity, y: copyY } : undefined}
        >
          <h1 className="font-display text-[clamp(3rem,12vw,4.25rem)] font-light leading-[0.98] tracking-[-0.025em] md:text-[clamp(3.5rem,min(7.6vw,13svh),7.5rem)]">
            {words.map((word, i) => (
              <span key={word + i} className="inline-block overflow-hidden pb-[0.1em] align-bottom">
                <motion.span
                  className="inline-block"
                  initial={reducedMotion ? false : { y: "105%" }}
                  animate={{ y: "0%" }}
                  transition={{ duration: 1.1, delay: 0.2 + i * 0.09, ease: [0.22, 1, 0.36, 1] }}
                >
                  {word}
                </motion.span>
                {i < words.length - 1 && " "}
              </span>
            ))}
          </h1>

          <p className="mt-5 max-w-[30rem] text-[1.05rem] leading-[1.6] text-cream/75 md:mt-8 md:text-[1.2rem]">
            {scrollDriven ? (
              <>
                <motion.span className="block will-change-[opacity,transform]" style={subtitle1}>
                  {hero.subtitleLines[0]}
                </motion.span>
                <motion.span className="block will-change-[opacity,transform]" style={subtitle2}>
                  {hero.subtitleLines[1]}
                </motion.span>
              </>
            ) : (
              <motion.span
                className="block"
                initial={reducedMotion ? false : { opacity: 0, y: 16 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.8, delay: 0.6, ease: "easeOut" }}
              >
                {hero.subtitleLines.join(" ")}
              </motion.span>
            )}
          </p>

          <motion.div
            className="mt-8 flex flex-wrap items-center gap-x-7 gap-y-4 will-change-[opacity,transform] md:mt-11"
            style={scrollDriven ? { ...ctas, pointerEvents: ctasPointer } : undefined}
            initial={scrollDriven || reducedMotion ? false : { opacity: 0, y: 16 }}
            animate={scrollDriven ? undefined : { opacity: 1, y: 0 }}
            transition={{ duration: 0.8, delay: 0.75, ease: "easeOut" }}
          >
            <a
              href="#productos"
              onClick={goTo("#productos")}
              className="inline-flex items-center rounded-full bg-cream px-6 py-3.5 text-[15px] font-medium text-ink transition-colors duration-300 hover:bg-[#f3ead9]"
            >
              {hero.primaryCta}
            </a>
            <a
              href="#visitanos"
              onClick={goTo("#visitanos")}
              className="border-b border-cream/30 pb-1 text-[15px] font-medium text-cream transition-colors duration-300 hover:border-gold hover:text-gold"
            >
              {hero.secondaryCta}
            </a>
          </motion.div>
        </motion.div>

        {scrollDriven && (
          <>
            <RoastMeter progress={progress} />

            {/* Money shot: cierre visual del recorrido */}
            <motion.div
              aria-hidden="true"
              className="pointer-events-none absolute inset-x-0 bottom-[24%] z-10 text-center will-change-[opacity,transform] md:bottom-[8%]"
              style={{ opacity: moneyOpacity, scale: moneyScale, y: moneyY }}
            >
              <p className="font-display text-[clamp(3.6rem,14vw,11rem)] font-light leading-[0.9] tracking-[-0.035em] text-cream">
                {brand.name}
              </p>
              <p className="label-mono mt-5 text-gold">{brand.tagline}</p>
            </motion.div>

            <motion.div
              aria-hidden="true"
              className="pointer-events-none absolute inset-x-0 bottom-7 z-10 flex flex-col items-center gap-3 will-change-[opacity]"
              style={{ opacity: cueOpacity }}
            >
              <span className="label-mono text-cream/55">Desliza para tostar</span>
              <span className="animate-chevron block h-8 w-px bg-gradient-to-b from-cream/70 to-transparent" />
            </motion.div>
          </>
        )}
      </div>
    </section>
  );
}
