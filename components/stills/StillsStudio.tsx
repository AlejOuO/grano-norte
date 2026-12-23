"use client";

import dynamic from "next/dynamic";
import { useEffect, useSyncExternalStore } from "react";
import { heroScene } from "@/lib/scene-state";

const Scene = dynamic(() => import("@/components/hero-3d/Scene"), { ssr: false });
const ProductStill = dynamic(() => import("./ProductStill"), { ssr: false });

const subscribeNever = (): (() => void) => () => {};
const getSearch = (): string => window.location.search;

/** ?shot=hero  |  ?shot=product&id=<producto> */
export default function StillsStudio() {
  const search = useSyncExternalStore(subscribeNever, getSearch, () => "");
  const params = new URLSearchParams(search);
  const shot = params.get("shot");

  useEffect(() => {
    if (shot !== "hero") return;
    // Encuadre del fallback: granos ya tostados, taza en su tercio, luz media.
    Object.assign(heroScene, {
      roast: 1,
      framing: 1,
      beanSpin: Math.PI * 0.8,
      camRadius: 5.4,
      intensity: 0.35,
      pointerActive: false,
    });
  }, [shot]);

  return (
    <main className="fixed inset-0 bg-ink">
      {shot === "hero" && <Scene isMobile={false} active still />}
      {shot === "product" && <ProductStill id={params.get("id") ?? ""} />}
    </main>
  );
}
