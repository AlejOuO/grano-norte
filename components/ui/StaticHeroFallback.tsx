/**
 * Versión 2D del hero para dispositivos sin WebGL2, con poca capacidad o con
 * movimiento reducido. Misma taza (el perfil del torno, en vector), granos en
 * posiciones fijas que van de verde a tostado, y un degradado que respira.
 */

interface Bean {
  x: number;
  y: number;
  r: number;
  s: number;
  /** 0 = verde, 1 = tostado. */
  roast: number;
}

const BEANS: Bean[] = [
  { x: 70, y: 120, r: -24, s: 1.1, roast: 0 },
  { x: 40, y: 300, r: 38, s: 0.8, roast: 0.05 },
  { x: 120, y: 470, r: 12, s: 1.2, roast: 0.15 },
  { x: 150, y: 60, r: 70, s: 0.75, roast: 0.2 },
  { x: 25, y: 520, r: -50, s: 0.7, roast: 0.3 },
  { x: 215, y: 540, r: 20, s: 0.9, roast: 0.4 },
  { x: 300, y: 70, r: -10, s: 0.85, roast: 0.5 },
  { x: 380, y: 560, r: 64, s: 1, roast: 0.62 },
  { x: 430, y: 40, r: 32, s: 1.15, roast: 0.7 },
  { x: 520, y: 150, r: -36, s: 0.9, roast: 0.8 },
  { x: 560, y: 330, r: 18, s: 1.25, roast: 0.88 },
  { x: 500, y: 500, r: -70, s: 0.8, roast: 0.94 },
  { x: 575, y: 560, r: 44, s: 0.95, roast: 1 },
  { x: 590, y: 60, r: 80, s: 0.7, roast: 1 },
];

const STOPS: Array<[number, [number, number, number]]> = [
  [0, [90, 125, 58]],
  [0.33, [168, 148, 82]],
  [0.66, [143, 84, 38]],
  [1, [59, 31, 14]],
];

function roastColor(p: number): string {
  for (let i = 1; i < STOPS.length; i++) {
    const [p1, c1] = STOPS[i];
    const [p0, c0] = STOPS[i - 1];
    if (p <= p1) {
      const t = (p - p0) / (p1 - p0);
      const c = c0.map((v, k) => Math.round(v + (c1[k] - v) * t));
      return `rgb(${c[0]} ${c[1]} ${c[2]})`;
    }
  }
  return "rgb(59 31 14)";
}

export default function StaticHeroFallback() {
  return (
    <div
      className="animate-roast-drift absolute inset-0 overflow-hidden"
      style={{
        backgroundImage:
          "radial-gradient(ellipse at 70% 45%, #3a2616 0%, #1A1410 55%), linear-gradient(120deg, #1A1410 0%, #2a1c12 50%, #1A1410 100%)",
      }}
      aria-hidden="true"
    >
      <svg
        viewBox="0 0 600 600"
        className="absolute left-1/2 top-[6%] h-[52%] -translate-x-1/2 md:left-auto md:right-[4%] md:top-1/2 md:h-[78%] md:-translate-y-1/2 md:translate-x-0"
        role="presentation"
      >
        <defs>
          <linearGradient id="fb-ceramic" x1="0" x2="1" y1="0" y2="0">
            <stop offset="0" stopColor="#FBF7F1" />
            <stop offset="0.55" stopColor="#EDE3D4" />
            <stop offset="1" stopColor="#B9A88F" />
          </linearGradient>
          <radialGradient id="fb-coffee" cx="0.42" cy="0.4" r="0.7">
            <stop offset="0" stopColor="#5a341a" />
            <stop offset="0.7" stopColor="#3B1F0E" />
            <stop offset="1" stopColor="#8a5a30" />
          </radialGradient>
          <radialGradient id="fb-glow" cx="0.5" cy="0.5" r="0.5">
            <stop offset="0" stopColor="#C99A5F" stopOpacity="0.28" />
            <stop offset="1" stopColor="#C99A5F" stopOpacity="0" />
          </radialGradient>
        </defs>

        <circle cx="300" cy="320" r="290" fill="url(#fb-glow)" />

        {/* Vapor */}
        <g fill="none" stroke="#F5EFE6" strokeLinecap="round" strokeWidth="10" opacity="0.14">
          <path d="M260 150 C 230 110, 290 80, 262 30" />
          <path d="M305 155 C 330 115, 280 85, 312 20" />
          <path d="M345 150 C 320 118, 372 92, 350 45" />
        </g>

        {/* Plato */}
        <ellipse cx="300" cy="446" rx="262" ry="40" fill="#0f0b08" opacity="0.6" />
        <ellipse cx="300" cy="436" rx="250" ry="34" fill="url(#fb-ceramic)" />
        <ellipse cx="300" cy="430" rx="160" ry="16" fill="#d9ccb9" />

        {/* Asa */}
        <path d="M452 232 C 545 222, 548 334, 446 338" fill="none" stroke="url(#fb-ceramic)" strokeWidth="26" strokeLinecap="round" />

        {/* Cuerpo de la taza: mismo perfil que la geometría del torno */}
        <path
          d="M135 169 C 128 175, 130 190, 136 196 C 140 240, 148 300, 160 378 C 164 400, 170 416, 167 426 L 175 430 L 425 430 L 433 426 C 430 416, 436 400, 440 378 C 452 300, 460 240, 464 196 C 470 190, 472 175, 465 169 Z"
          fill="url(#fb-ceramic)"
        />
        <ellipse cx="300" cy="171" rx="165" ry="26" fill="#F5EFE6" />
        <ellipse cx="300" cy="176" rx="151" ry="20" fill="url(#fb-coffee)" />
        <ellipse cx="268" cy="171" rx="34" ry="5" fill="#F5EFE6" opacity="0.16" />

        {/* Granos: de verde a tostado, de izquierda a derecha */}
        {BEANS.map((bean, i) => (
          <g key={i} transform={`translate(${bean.x} ${bean.y}) rotate(${bean.r}) scale(${bean.s})`}>
            <ellipse rx="22" ry="14" fill={roastColor(bean.roast)} />
            <path d="M-17 0 C -7 -6, 7 6, 17 0" fill="none" stroke="#120c08" strokeOpacity="0.55" strokeWidth="2.4" strokeLinecap="round" />
            <ellipse cx="-6" cy="-6" rx="8" ry="3" fill="#ffffff" opacity={0.06 + bean.roast * 0.12} />
          </g>
        ))}
      </svg>
    </div>
  );
}
