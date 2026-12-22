/**
 * Superficie del café sobre MeshPhysicalMaterial (transmisión, IOR del agua).
 * Estos fragmentos se inyectan con onBeforeCompile: ondas concéntricas que
 * perturban la normal (los reflejos del HDRI se mueven con ellas) y un anillo
 * de crema contra la pared de la taza.
 */

export const liquidVertexPars = /* glsl */ `
  varying vec2 vRippleUv;
  varying vec3 vRippleT;
  varying vec3 vRippleB;
  varying vec3 vRippleN;
`;

export const liquidVertexMain = /* glsl */ `
  vRippleUv = uv;
  vRippleT = normalize(normalMatrix * vec3(1.0, 0.0, 0.0));
  vRippleB = normalize(normalMatrix * vec3(0.0, 1.0, 0.0));
  vRippleN = normalize(normalMatrix * vec3(0.0, 0.0, 1.0));
`;

export const liquidFragmentPars = /* glsl */ `
  uniform float uTime;
  uniform float uIntensity;
  varying vec2 vRippleUv;
  varying vec3 vRippleT;
  varying vec3 vRippleB;
  varying vec3 vRippleN;
`;

/** Tras normal_fragment_maps: pendiente de la onda sin(r·k − t) en espacio de vista. */
export const liquidNormalFragment = /* glsl */ `
  vec2 ripplePos = vRippleUv - 0.5;
  float rippleR = length(ripplePos) + 0.0001;
  float rippleSlope = cos(rippleR * 42.0 - uTime * 1.5) * 0.03 * smoothstep(0.5, 0.12, rippleR)
    + cos(rippleR * 17.0 - uTime * 0.7) * 0.012;
  vec2 rippleGrad = ripplePos / rippleR * rippleSlope;
  normal = normalize(vRippleN - rippleGrad.x * vRippleT - rippleGrad.y * vRippleB);
`;

/** Tras color_fragment: anillo de crema en el borde. */
export const liquidColorFragment = /* glsl */ `
  float cremaRing = smoothstep(0.34, 0.5, length(vRippleUv - 0.5));
  diffuseColor.rgb = mix(diffuseColor.rgb, vec3(0.085, 0.034, 0.012), cremaRing * 0.75);
`;

/**
 * Tras lights_fragment_maps: atenúa el reflejo especular del HDRI. Con
 * scene.environment three ignora material.envMapIntensity, y a ángulo rasante
 * las softboxes del estudio volvían blanco el café.
 */
export const liquidEnvFragment = /* glsl */ `
  #if defined( USE_ENVMAP ) && defined( RE_IndirectSpecular )
    radiance *= 0.35;
    #ifdef USE_CLEARCOAT
      clearcoatRadiance *= 0.35;
    #endif
  #endif
`;
