"use client";

import dynamic from "next/dynamic";
import Link from "next/link";
import { useEffect, useRef, useState, type MouseEvent } from "react";
import {
  motion,
  useMotionValueEvent,
  useReducedMotion,
  useTransform,
  type MotionValue,
} from "framer-motion";
import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { ChevronDown } from "lucide-react";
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
 * Guion del scroll del hero (progreso 0 → 1 de la sección fijada):
 * 0.00–0.25  la cámara se acerca y los granos giran; el texto se revela línea a línea
 * 0.25–0.50  los granos pasan de verdes a tostados
 * 0.50–0.75  la cámara rodea la taza hacia un ángulo lateral
 * 0.70–0.88  money shot: anillo de granos tostados, más luz, más vapor, "Grano Norte"
 * 0.88–1.00  el canvas se desvanece hacia el crema de la sección de productos
 */
const STAGES = {
  subtitle1: [0.035, 0.09],
  subtitle2: [0.075, 0.13],
  ctas: [0.115, 0.17],
  copyOut: [0.3, 0.4],
  meter: [0.2, 0.26, 0.52, 0.58],
  roast: [0.25, 0.5],
  money: [0.76, 0.81, 0.88, 0.94],
} as const;

const ROAST_STAGES: Array<{ until: number; label: string }> = [
  { until: 0.12, label: "Grano verde" },
  { until: 0.45, label: "Secado" },
  { until: 0.8, label: "Primer crack" },
  { until: 1.01, label: "Tueste medio" },
];

function useReveal(progress: MotionValue<number>, range: readonly [number, number]) {
  const opacity = useTransform(progress, [range[0], range[1]], [0, 1]);
  const y = useTransform(progress, [range[0], range[1]], [26, 0]);
  return { opacity, y };
}

/**
 * Medidor de tueste: acompaña el cambio de color de los granos. Vive aparte
 * para que su estado (etapa y temperatura) no vuelva a renderizar el hero.
 */
function RoastMeter({ progress }: { progress: MotionValue<number> }) {
  const [label, setLabel] = useState<string>(ROAST_STAGES[0].label);
  const [temp, setTemp] = useState<number>(90);
  const opacity = useTransform(progress, [...STAGES.meter], [0, 1, 1, 0]);
  const fill = useTransform(progress, [...STAGES.roast], [0, 1]);

  useMotionValueEvent(progress, "change", (v: number) => {
    const roast = Math.min(Math.max((v - STAGES.roast[0]) / (STAGES.roast[1] - STAGES.roast[0]), 0), 1);
    const stage = ROAST_STAGES.find((s) => roast < s.until) ?? ROAST_STAGES[ROAST_STAGES.length - 1];
    setLabel(stage.label);
    setTemp(Math.round(90 + roast * 122));
  });

  return (
    <motion.div
      aria-hidden="true"
      className="absolute right-5 top-[38%] z-10 flex -translate-y-1/2 items-center gap-4 md:right-12 md:top-1/2"
      style={{ opacity }}
    >
      <div className="text-right">
        <p className="font-display text-[1.35rem] font-medium leading-tight md:text-[1.6rem]">{label}</p>
        <p className="mt-1 text-sm tabular-nums text-text-inverse/65">{temp} °C</p>
      </div>
      <div className="relative h-40 w-[3px] overflow-hidden rounded-full bg-text-inverse/15 md:h-56">
        <motion.div
          className="absolute inset-0 origin-top rounded-full bg-[linear-gradient(to_bottom,#5A7D3A,#a8945a_35%,#8f5426_68%,#C99A5F)]"
          style={{ scaleY: fill }}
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
  const stageRef = useRef<HTMLDivElement>(null);
  const canvasWrapRef = useRef<HTMLDivElement>(null);
  const [inView, setInView] = useState<boolean>(true);
  const lenis = useLenis();

  const progress = useScrollProgress(sectionRef);

  // Revelado línea a línea, reversible: depende solo de la posición del scroll.
  const subtitle1 = useReveal(progress, STAGES.subtitle1);
  const subtitle2 = useReveal(progress, STAGES.subtitle2);
  const ctas = useReveal(progress, STAGES.ctas);
  const ctasPointer = useTransform(progress, (v: number) => (v > STAGES.ctas[0] && v < STAGES.copyOut[1] ? "auto" : "none"));
  const copyOpacity = useTransform(progress, [...STAGES.copyOut], [1, 0]);
  const copyY = useTransform(progress, [...STAGES.copyOut], [0, -48]);
  const cueOpacity = useTransform(progress, [0, 0.03], [1, 0]);
  const moneyOpacity = useTransform(progress, [...STAGES.money], [0, 1, 1, 0]);
  const moneyScale = useTransform(progress, [STAGES.money[0], STAGES.money[3]], [0.94, 1.03]);
  const moneyY = useTransform(progress, [STAGES.money[0], STAGES.money[3]], [30, -10]);

  // Timeline principal: GSAP + ScrollTrigger (scrub) sobre el estado de la escena.
  useEffect(() => {
    if (mode !== "3d") return;
    const section = sectionRef.current;
    const stage = stageRef.current;
    const canvasWrap = canvasWrapRef.current;
    if (!section || !stage || !canvasWrap) return;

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
      tl.to(heroScene, { camRadius: 3.2, duration: 0.25, ease: "power1.inOut" }, 0)
        .to(heroScene, { beanSpin: Math.PI * 0.6, duration: 0.25 }, 0)
        // 2. Verde → tostado: el efecto estrella.
        .to(heroScene, { roast: 1, duration: 0.25 }, 0.25)
        .to(heroScene, { beanSpin: Math.PI * 1.05, duration: 0.25 }, 0.25)
        .to(heroScene, { framing: 0, duration: 0.18, ease: "power1.inOut" }, 0.32)
        // 3. La cámara rodea la taza.
        .to(heroScene, { camAngle: 0.72, camHeight: 1.05, camRadius: 3.75, duration: 0.25, ease: "power1.inOut" }, 0.5)
        .to(heroScene, { beanSpin: Math.PI * 1.5, duration: 0.25 }, 0.5)
        // Money shot: los granos tostados forman un anillo alrededor de la taza.
        .to(heroScene, { gather: 1, duration: 0.1, ease: "power2.inOut" }, 0.7)
        .to(heroScene, { intensity: 1, duration: 0.08 }, 0.74)
        .to(heroScene, { lookY: -0.32, duration: 0.08, ease: "power1.inOut" }, 0.72)
        .to(heroScene, { beanSpin: Math.PI * 2.1, duration: 0.25 }, 0.75)
        // 4. Fade out del canvas hacia el crema de la siguiente sección.
        .to(canvasWrap, { opacity: 0, duration: 0.1, ease: "power1.in" }, 0.9)
        .to(stage, { backgroundColor: "#F5EFE6", duration: 0.1 }, 0.9);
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
      className={clsx("relative bg-background-dark", mode === "3d" ? "h-[560vh]" : "h-svh min-h-[560px]")}
    >
      <div
        ref={stageRef}
        className="sticky top-0 h-svh min-h-[560px] w-full overflow-hidden bg-background-dark text-text-inverse"
      >
        {mode === "3d" && (
          <div ref={canvasWrapRef} className="absolute inset-0">
            <Scene isMobile={isMobile} active={inView} />
          </div>
        )}
        {mode === "fallback" && <StaticHeroFallback />}

        {/* Velo para que el texto se lea sobre los granos */}
        <motion.div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 bg-[linear-gradient(to_top,rgba(26,20,16,0.92)_0%,rgba(26,20,16,0.55)_45%,transparent_70%)] md:bg-[linear-gradient(to_right,rgba(26,20,16,0.85)_0%,rgba(26,20,16,0.45)_40%,transparent_65%)]"
          style={scrollDriven ? { opacity: copyOpacity } : undefined}
        />

        <header className="absolute inset-x-0 top-0 z-10 flex items-center justify-between px-6 pt-6 md:px-12 md:pt-9">
          <Link href="/" className="font-display text-[1.7rem] font-medium leading-none tracking-[-0.02em] md:text-[2.1rem]">
            {brand.name}
          </Link>
        </header>

        {/* Copy del hero */}
        <motion.div
          className="absolute inset-x-0 bottom-0 z-10 px-6 pb-24 md:inset-y-0 md:flex md:max-w-[52rem] md:flex-col md:justify-center md:px-12 md:pb-0"
          style={scrollDriven ? { opacity: copyOpacity, y: copyY } : undefined}
        >
          <h1 className="font-display text-[clamp(2.9rem,10.5vw,4rem)] font-bold leading-[0.95] tracking-[-0.028em] [word-spacing:0.04em] md:text-[clamp(4.5rem,8vw,7.75rem)]">
            {words.map((word, i) => (
              <span key={word + i} className="inline-block overflow-hidden pb-[0.08em] align-bottom">
                <motion.span
                  className="inline-block"
                  initial={reducedMotion ? false : { y: "105%" }}
                  animate={{ y: "0%" }}
                  transition={{ duration: 0.9, delay: 0.15 + i * 0.08, ease: [0.22, 1, 0.36, 1] }}
                >
                  {word}
                </motion.span>
                {i < words.length - 1 && " "}
              </span>
            ))}
          </h1>

          <p className="mt-5 max-w-[30rem] text-[1.05rem] leading-[1.55] text-text-inverse/85 md:mt-7 md:text-[1.25rem]">
            {scrollDriven ? (
              <>
                <motion.span className="block" style={subtitle1}>
                  {hero.subtitleLines[0]}
                </motion.span>
                <motion.span className="block" style={subtitle2}>
                  {hero.subtitleLines[1]}
                </motion.span>
              </>
            ) : (
              <motion.span
                className="block"
                initial={reducedMotion ? false : { opacity: 0, y: 16 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.7, delay: 0.6, ease: "easeOut" }}
              >
                {hero.subtitleLines.join(" ")}
              </motion.span>
            )}
          </p>

          <motion.div
            className="mt-8 flex flex-wrap gap-3 md:mt-10"
            style={scrollDriven ? { ...ctas, pointerEvents: ctasPointer } : undefined}
            initial={scrollDriven || reducedMotion ? false : { opacity: 0, y: 16 }}
            animate={scrollDriven ? undefined : { opacity: 1, y: 0 }}
            transition={{ duration: 0.7, delay: 0.75, ease: "easeOut" }}
          >
            <a
              href="#productos"
              onClick={goTo("#productos")}
              className="inline-flex items-center rounded-full bg-accent px-6 py-3.5 text-[15px] font-semibold text-background-dark transition-colors duration-200 hover:bg-[#d9ad75]"
            >
              {hero.primaryCta}
            </a>
            <a
              href="#visitanos"
              onClick={goTo("#visitanos")}
              className="inline-flex items-center rounded-full border border-text-inverse/30 px-6 py-3.5 text-[15px] font-semibold text-text-inverse transition-colors duration-200 hover:border-text-inverse/70"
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
              className="pointer-events-none absolute inset-x-0 bottom-[7%] z-10 text-center"
              style={{ opacity: moneyOpacity, scale: moneyScale, y: moneyY }}
            >
              <p className="font-display text-[clamp(3.6rem,15vw,11.5rem)] font-bold leading-[0.9] tracking-[-0.045em] text-text-inverse">
                {brand.name}
              </p>
              <p className="mt-3 text-[0.95rem] text-accent md:text-[1.1rem]">{brand.tagline}</p>
            </motion.div>

            <motion.div
              aria-hidden="true"
              className="pointer-events-none absolute inset-x-0 bottom-6 z-10 flex justify-center"
              style={{ opacity: cueOpacity }}
            >
              <ChevronDown className="animate-chevron size-7 text-text-inverse/80" strokeWidth={1.5} />
            </motion.div>
          </>
        )}
      </div>
    </section>
  );
}
