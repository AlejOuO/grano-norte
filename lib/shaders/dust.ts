/** Polvo suspendido en la luz: muy pocas partículas, muy lentas, casi invisibles. */

export const dustVertexShader = /* glsl */ `
  uniform float uTime;
  uniform float uPixelRatio;
  attribute float aSeed;
  varying float vAlpha;

  void main() {
    vec3 pos = position;
    pos.y += mod(uTime * (0.02 + aSeed * 0.03) + aSeed * 8.0, 8.0) - 4.0;
    pos.x += sin(uTime * 0.11 + aSeed * 40.0) * 0.25;
    pos.z += cos(uTime * 0.09 + aSeed * 30.0) * 0.25;

    vec4 mvPosition = modelViewMatrix * vec4(pos, 1.0);
    gl_Position = projectionMatrix * mvPosition;
    gl_PointSize = (1.4 + aSeed * 2.2) * uPixelRatio * (6.0 / -mvPosition.z);
    vAlpha = 0.15 * (0.5 + 0.5 * sin(uTime * 0.6 + aSeed * 20.0));
  }
`;

export const dustFragmentShader = /* glsl */ `
  varying float vAlpha;

  void main() {
    float d = length(gl_PointCoord - 0.5);
    float a = smoothstep(0.5, 0.1, d) * vAlpha;
    gl_FragColor = vec4(0.91, 0.86, 0.79, a);
  }
`;
