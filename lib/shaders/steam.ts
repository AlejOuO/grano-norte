/**
 * Shader del vapor: puntos que suben desde la superficie del café con un vaivén
 * lateral y se desvanecen con la altura. Va con AdditiveBlending y sin depthWrite.
 */

export const steamVertexShader = /* glsl */ `
  uniform float uTime;
  uniform float uSize;
  uniform float uDensity;

  attribute float aSeed; // semilla aleatoria por partícula
  attribute float aLife; // variación de velocidad por partícula, 0 a 1

  varying float vT;

  void main() {
    vec3 pos = position;

    // Progreso vertical
    float speed = 0.24 + aLife * 0.12;
    float t = mod(uTime * speed + aSeed * 3.0, 3.0);
    pos.y += t * 0.5;

    // Movimiento lateral ondulante, crece con la altura
    float spread = 0.15 * (t / 3.0);
    pos.x += sin(uTime * 0.5 + aSeed * 6.28) * spread + sin(t * 2.1 + aSeed * 12.0) * 0.05 * (t / 3.0);
    pos.z += cos(uTime * 0.4 + aSeed * 6.28) * spread;

    vec4 mvPosition = modelViewMatrix * vec4(pos, 1.0);
    gl_Position = projectionMatrix * mvPosition;

    float grow = 0.55 + 0.45 * (t / 3.0);
    gl_PointSize = uSize * (0.85 + 0.25 * uDensity) * grow / -mvPosition.z * (1.0 - t / 3.0 * 0.6);

    vT = t / 3.0;
  }
`;

export const steamFragmentShader = /* glsl */ `
  uniform float uDensity;

  varying float vT;

  void main() {
    vec2 coord = gl_PointCoord - 0.5;
    float dist = length(coord);

    float fadeIn = smoothstep(0.06, 0.32, vT); // nace ya fuera de la taza: no vela el café
    float fadeOut = 1.0 - smoothstep(0.35, 1.0, vT);
    float soft = smoothstep(0.5, 0.0, dist);
    float alpha = soft * soft * 0.6 * fadeIn * fadeOut * 0.13 * uDensity;

    gl_FragColor = vec4(1.0, 0.96, 0.9, alpha);
  }
`;
