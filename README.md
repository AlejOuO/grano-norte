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

- `components/hero-3d/`: taza (LatheGeometry + Torus) con material cerámico PBR, superficie del café (MeshPhysicalMaterial con IOR del agua y ondas por shader), vapor, polvo en suspensión y granos (InstancedMesh con MeshStandardMaterial y shader inyectado: forma distinta por grano, hendidura con cascarilla dibujada por píxel).
- `lib/shaders/`: GLSL de granos (animación por instancia, repulsión del puntero, tueste verde → tostado), líquido, vapor y polvo.
- `lib/scene-state.ts`: estado mutable que GSAP ScrollTrigger interpola con `scrub` y que la escena lee en cada frame. Todo es reversible al subir.
- `components/sections/Hero.tsx`: guion del scroll (acercamiento → tueste → giro de cámara → money shot → salida) y revelado del texto línea a línea.
- `lib/utils/fictional-content.ts`: todo el contenido ficticio.

### Look cinematográfico

- Iluminación basada en imagen con un HDRI de estudio, tone mapping ACES, cámara de 35° angulada y encuadre en tercios.
- Postprocesado en escritorio: Bloom, ACES, viñeta, grano y SMAA. En móvil la viñeta va en CSS. La profundidad la da una niebla que sigue a la cámara y hunde en la oscuridad los granos del fondo.
- La profundidad de campo solo se usa en las imágenes fijas (fallback y productos), donde no cuesta nada.

### Rendimiento

Medido con Chrome en una GPU integrada (AMD Radeon) a 1080p. Antes, todo el postprocesado iba a 18 fps (~54 ms por cuadro); ahora va a 60.

| Efecto quitado del tiempo real | Costo por cuadro |
|---|---|
| Profundidad de campo | ~27 ms |
| MSAA | ~17 ms (en su lugar va SMAA) |
| Transmisión del líquido | ~11 ms |

- Los shaders se compilan en paralelo (`compileAsync`) con el render loop detenido y contra un destino igual al del composer. Después el canvas aparece en fundido. Antes, el primer cuadro congelaba la página ~1.4 s.
- La resolución máxima en escritorio es 1.25×. Si después de la carga los fps bajan de 45, `PerformanceMonitor` quita el bloom y baja a 1×.
- La sombra de la taza es estática y se calcula en los primeros cuadros. Los granos no proyectan sombra.
- El medidor de tueste escribe directo en el DOM y usa un color sólido. Un degradado de cuatro paradas obligaba a compilar un shader de rasterizado a mitad del scroll.
- El grano de película va como fondo de cada sección, en vez de una capa fija con `mix-blend-mode` sobre el canvas.
- El mapa de Google se carga solo al pulsar "Ver mapa".
- Paleta de una sola familia tierra-oliva sobre casi negro; Fraunces (300-400) + Inter + JetBrains Mono para la micro-UI.

### Imágenes fijas

`public/stills/` (fallback del hero y fotos de producto) se renderiza con el mismo código 3D desde la ruta `/stills`, que solo existe en desarrollo. Cada foto de producto es un cuenco de gres lleno de granos sobre una mesa de nogal, con oclusión ambiental (N8AO) y profundidad de campo. El punto de tueste cambia con cada café.

```bash
bun run dev
node scripts/render-stills.mjs   # BROWSER=ruta/a/chrome si no es la de por defecto; ONLY=honey para una sola toma
```

## Recursos externos

Todos CC0, de [Poly Haven](https://polyhaven.com), reducidos para web:

- HDRI `brown_photostudio_02` (1K) → `public/hdri/`
- Textura `brown_leather` como microrrelieve orgánico del grano → `public/textures/coffee-bean/`
- Textura `beige_wall_001` como superficie de cerámica artesanal → `public/textures/ceramic/`
- Textura `smoked_walnut_veneer` como mesa de las fotos de producto → `public/textures/walnut/`

Todo el sitio va con `noindex` (meta y cabecera `X-Robots-Tag`): es un negocio ficticio.
