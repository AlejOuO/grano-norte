/**
 * Hero para dispositivos sin WebGL2, con poca capacidad o con movimiento
 * reducido: una foto fija de la misma escena 3D (renderizada con este mismo
 * código, ver app/stills), con un leve movimiento de cámara en CSS.
 */
export default function StaticHeroFallback() {
  return (
    <div className="absolute inset-0 overflow-hidden bg-ink" aria-hidden="true">
      <picture>
        <source media="(max-aspect-ratio: 9/10)" srcSet="/stills/hero-mobile.webp" />
        <img
          src="/stills/hero-desktop.webp"
          alt=""
          className="animate-still-drift absolute inset-0 h-full w-full object-cover"
          fetchPriority="high"
        />
      </picture>
    </div>
  );
}
