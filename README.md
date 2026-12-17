# Grano Norte

Concepto ficticio de una tostadora de café de especialidad en Villavicencio, diseñado y desarrollado por [Shadeck](https://shadeck.dev) como pieza de muestra. Grano Norte no existe: no vende café y los botones "Pedir" solo abren un aviso del concepto.

- `/`: el "después". Hero 3D hecho con código (Three.js + React Three Fiber, sin modelos descargados) y controlado por el scroll.
- `/antes`: el mismo café con un sitio típico de PyME de 2014.

## Comandos

```bash
bun install
bun run dev        # desarrollo
bun run build      # build de producción
bun run lint
bunx tsc --noEmit
```

Para ver el fallback estático (sin WebGL) en cualquier equipo: `/?fallback=1`.

## Cómo está armado

- `components/hero-3d/`: taza (LatheGeometry + Torus), superficie del café, vapor y granos (InstancedMesh con shader propio).
- `lib/shaders/`: GLSL de granos, vapor y líquido.
- `lib/scene-state.ts`: estado mutable que GSAP ScrollTrigger interpola con `scrub` y que la escena lee en cada frame. Todo es reversible al subir.
- `components/sections/Hero.tsx`: guion del scroll (acercamiento → tueste → giro de cámara → money shot → salida) y revelado del texto línea a línea.
- `lib/utils/fictional-content.ts`: todo el contenido ficticio.

Todo el sitio va con `noindex` (meta y cabecera `X-Robots-Tag`): es un negocio ficticio.
