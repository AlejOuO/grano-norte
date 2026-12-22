# Grano Norte

Concepto ficticio de una tostadora de café de especialidad en Villavicencio, diseñado y desarrollado por [Shadeck](https://shadeck.dev) como pieza de muestra. Grano Norte no existe: no vende café y los botones "Pedir" solo abren un aviso del concepto.

- `/`: el "después". Hero 3D cinematográfico hecho con código (Three.js + React Three Fiber, sin modelos descargados) y controlado por el scroll.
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

- `components/hero-3d/`: taza (LatheGeometry + Torus) con material cerámico PBR, superficie del café (MeshPhysicalMaterial con transmisión y ondas por shader), vapor, polvo en suspensión y granos (InstancedMesh con MeshStandardMaterial y shader inyectado).
- `lib/shaders/`: GLSL de granos (animación por instancia, repulsión del puntero, tueste verde → tostado), líquido, vapor y polvo.
- `lib/scene-state.ts`: estado mutable que GSAP ScrollTrigger interpola con `scrub` y que la escena lee en cada frame. Todo es reversible al subir.
- `components/sections/Hero.tsx`: guion del scroll (acercamiento → tueste → giro de cámara → money shot → salida) y revelado del texto línea a línea.
- `lib/utils/fictional-content.ts`: todo el contenido ficticio.

### Look cinematográfico

- Iluminación basada en imagen con un HDRI de estudio, tone mapping ACES, cámara de 35° angulada y encuadre en tercios.
- Postprocesado en escritorio: Bloom, profundidad de campo enfocada en la taza, ACES, viñeta y grano. En móvil la viñeta y el grano van en CSS.
- Paleta de una sola familia tierra-oliva sobre casi negro; Fraunces (300-400) + Inter + JetBrains Mono para la micro-UI.

### Imágenes fijas

`public/stills/` (fallback del hero y fotos de producto) se renderiza con el mismo código 3D desde la ruta `/stills`, que solo existe en desarrollo:

```bash
bun run dev
node scripts/render-stills.mjs   # BROWSER=ruta/a/chrome si no es la de por defecto
```

## Recursos externos

Todos CC0, de [Poly Haven](https://polyhaven.com), reducidos para web:

- HDRI `brown_photostudio_02` (1K) → `public/hdri/`
- Textura `brown_leather` como microrrelieve orgánico del grano → `public/textures/coffee-bean/`
- Textura `beige_wall_001` como superficie de cerámica artesanal → `public/textures/ceramic/`

Todo el sitio va con `noindex` (meta y cabecera `X-Robots-Tag`): es un negocio ficticio.
