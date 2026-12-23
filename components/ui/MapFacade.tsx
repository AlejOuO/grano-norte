"use client";

import { useState } from "react";
import { MapPin } from "lucide-react";

interface MapFacadeProps {
  title: string;
  embedUrl: string;
  linkUrl: string;
  area: string;
}

/**
 * Fachada del mapa: el iframe de Google Maps se carga solo cuando alguien lo
 * pide. Cargado al hacer scroll, competía por la GPU con el resto de la página
 * (medido: ~0.5 s de tirones en una GPU integrada).
 */
export default function MapFacade({ title, embedUrl, linkUrl, area }: MapFacadeProps) {
  const [loaded, setLoaded] = useState<boolean>(false);

  if (loaded) {
    return (
      <iframe
        title={title}
        src={embedUrl}
        className="h-full min-h-[340px] w-full border-0 opacity-80 [filter:invert(0.92)_hue-rotate(180deg)_sepia(0.35)_saturate(0.55)_brightness(0.8)_contrast(1.05)]"
        referrerPolicy="no-referrer-when-downgrade"
      />
    );
  }

  return (
    <div className="flex h-full min-h-[340px] flex-col items-center justify-center gap-6 border border-cream/10 px-8 text-center">
      <MapPin aria-hidden="true" className="size-6 text-gold" strokeWidth={1.25} />
      <p className="label-mono text-cream/55">{area}</p>
      <div className="flex flex-wrap items-center justify-center gap-x-7 gap-y-4">
        <button
          type="button"
          onClick={() => setLoaded(true)}
          className="rounded-full border border-cream/25 px-6 py-3 text-[15px] font-medium text-cream transition-colors duration-300 hover:border-cream/70"
        >
          Ver mapa
        </button>
        <a
          href={linkUrl}
          target="_blank"
          rel="noopener noreferrer"
          className="border-b border-cream/30 pb-1 text-[15px] font-medium text-cream transition-colors duration-300 hover:border-gold hover:text-gold"
        >
          Abrir en Google Maps
        </a>
      </div>
    </div>
  );
}
