/**
 * Fragmentos GLSL que se inyectan en un MeshStandardMaterial (onBeforeCompile).
 * Así los granos reciben iluminación PBR real (HDRI, sombras, normal map)
 * y conservan la lógica propia: animación por instancia en la GPU, repulsión
 * del puntero y el tueste controlado por el scroll.
 *
 * Atributos por instancia:
 * - aBase: posición dispersa en un cascarón alrededor de la taza
 * - aRing: posición en el anillo orbital del "money shot"
 * - aRot: eje (xyz) y velocidad (w) de giro propio
 * - aPhase, aScale, aTone: fase de flotación, tamaño y variación de color
 */

export const beanVertexPars = /* glsl */ `
  uniform float uTime;
  uniform float uSpin;
  uniform float uGather;
  uniform float uFloat;
  uniform vec2 uPointer;
  uniform float uAspect;
  uniform float uPointerStrength;
  uniform vec3 uCamRight;
  uniform vec3 uCamUp;

  attribute vec3 aBase;
  attribute vec3 aRing;
  attribute vec4 aRot;
  attribute float aPhase;
  attribute float aScale;
  attribute float aTone;

  varying float vTone;
  varying vec3 vBeanPos;
  varying vec3 vBeanAxisY;

  // Ningún grano es igual: largo, ancho y grosor varían por instancia.
  vec3 beanShape() {
    return vec3(
      1.0 + (aTone - 0.5) * 0.22,
      1.0 + (fract(aPhase * 1.618) - 0.5) * 0.2,
      1.0 + (fract(aPhase * 2.718) - 0.5) * 0.18
    );
  }

  mat3 beanRotationAxis(vec3 axis, float angle) {
    axis = normalize(axis);
    float s = sin(angle);
    float c = cos(angle);
    float oc = 1.0 - c;
    return mat3(
      oc * axis.x * axis.x + c,          oc * axis.x * axis.y + axis.z * s, oc * axis.z * axis.x - axis.y * s,
      oc * axis.x * axis.y - axis.z * s, oc * axis.y * axis.y + c,          oc * axis.y * axis.z + axis.x * s,
      oc * axis.z * axis.x + axis.y * s, oc * axis.y * axis.z - axis.x * s, oc * axis.z * axis.z + c
    );
  }

  void beanTransform(out vec3 center, out mat3 spin) {
    float gather = smoothstep(0.0, 1.0, uGather);
    center = mix(aBase, aRing, gather);

    // Flotación: órbita suave en dos ejes con fase propia por grano.
    float amp = 0.2 * uFloat * (1.0 - 0.65 * gather);
    center.x += sin(uTime * 0.55 + aPhase) * amp;
    center.y += cos(uTime * 0.45 + aPhase * 1.7) * amp;

    // Giro global alrededor de la taza; acelera cuando forman el anillo.
    float angle = uSpin + uTime * uFloat * (0.04 + 0.22 * gather);
    float cs = cos(angle);
    float sn = sin(angle);
    center.xz = mat2(cs, -sn, sn, cs) * center.xz;

    // Repulsión del puntero, medida en pantalla y aplicada en el plano de la cámara.
    vec4 clip = projectionMatrix * viewMatrix * vec4(center, 1.0);
    vec2 ndc = clip.xy / max(clip.w, 0.0001);
    vec2 delta = ndc - uPointer;
    delta.x *= uAspect;
    float dist = length(delta);
    float push = smoothstep(0.42, 0.0, dist) * uPointerStrength * step(0.0, clip.w);
    vec2 dir = dist > 0.0001 ? delta / dist : vec2(0.0, 1.0);
    center += (uCamRight * dir.x + uCamUp * dir.y) * push * 0.38;

    spin = beanRotationAxis(aRot.xyz, uTime * aRot.w + aPhase);
  }
`;

export const beanBeginNormal = /* glsl */ `
  vec3 beanCenterN;
  mat3 beanSpinN;
  beanTransform(beanCenterN, beanSpinN);
  vec3 objectNormal = beanSpinN * normalize(normal / beanShape());
  vTone = aTone;
  // Dirección "a través de la hendidura" en espacio de vista, para el relieve fino.
  vBeanAxisY = normalize(normalMatrix * (beanSpinN * vec3(0.0, 1.0, 0.0)));
`;

export const beanBeginVertex = /* glsl */ `
  vec3 beanCenterV;
  mat3 beanSpinV;
  beanTransform(beanCenterV, beanSpinV);
  vec3 transformed = beanSpinV * (position * beanShape() * aScale) + beanCenterV;
  vTone = aTone;
  vBeanPos = position;
`;

export const beanFragmentPars = /* glsl */ `
  uniform float uProgress;
  uniform vec3 uGreen;
  uniform vec3 uDrying;
  uniform vec3 uCinnamon;
  uniform vec3 uRoasted;
  uniform vec3 uTint;
  uniform float uMapMean;

  varying float vTone;
  varying vec3 vBeanPos;
  varying vec3 vBeanAxisY;

  // Hendidura central: un surco fino en S sobre la cara plana. Se dibuja por
  // píxel, así no depende de la resolución de la malla.
  float beanCreaseMask() {
    float front = smoothstep(0.0, 0.006, vBeanPos.z);
    float along = 1.0 - pow(min(abs(vBeanPos.x) / 0.104, 1.0), 4.0);
    return front * along;
  }
  float beanCreaseOffset() {
    return vBeanPos.y - sin(vBeanPos.x * 28.0) * 0.008;
  }
`;

/** Reemplaza map_fragment: el color sale del tueste y la textura aporta variación. */
export const beanMapFragment = /* glsl */ `
  // Cada grano se tuesta a un ritmo apenas distinto a mitad del proceso.
  float beanMid = 1.0 - abs(uProgress * 2.0 - 1.0);
  float beanP = clamp(uProgress + (vTone - 0.5) * 0.12 * beanMid, 0.0, 1.0);

  // Etapas reales: verde → secado (pajizo) → canela → tostado.
  vec3 beanColor = beanP < 0.33
    ? mix(uGreen, uDrying, beanP / 0.33)
    : beanP < 0.66
      ? mix(uDrying, uCinnamon, (beanP - 0.33) / 0.33)
      : mix(uCinnamon, uRoasted, (beanP - 0.66) / 0.34);
  beanColor *= uTint * (0.82 + vTone * 0.36);

  #ifdef USE_MAP
    vec4 beanTexel = texture2D(map, vMapUv);
    float beanLum = dot(beanTexel.rgb, vec3(0.2126, 0.7152, 0.0722));
    beanColor *= clamp(0.65 + 0.35 * beanLum / uMapMean, 0.4, 1.5);
  #endif

  // Fondo del surco en sombra y, dentro, restos de cascarilla (más clara)
  // que asoman a trozos: el detalle que delata un grano real.
  float creaseMask = beanCreaseMask();
  float creaseD = beanCreaseOffset();
  float creaseShade = exp(-creaseD * creaseD / (0.0065 * 0.0065)) * creaseMask;
  float chaffLine = exp(-creaseD * creaseD / (0.0013 * 0.0013)) * creaseMask;
  float chaffBreak = smoothstep(0.25, 0.75, sin(vBeanPos.x * 170.0 + vTone * 31.0) * sin(vBeanPos.x * 61.0 + vTone * 7.0) + 0.2);
  beanColor *= 1.0 - creaseShade * 0.7;
  vec3 chaffColor = mix(vec3(0.42, 0.42, 0.3), vec3(0.5, 0.38, 0.24), smoothstep(0.3, 0.8, beanP));
  beanColor = mix(beanColor, chaffColor, chaffLine * chaffBreak * 0.45);

  diffuseColor.rgb *= beanColor;
`;

/** Reemplaza roughnessmap_fragment: el grano tostado oscuro suelta aceites y brilla. */
export const beanRoughnessFragment = /* glsl */ `
  float roughnessFactor = roughness;
  #ifdef USE_ROUGHNESSMAP
    vec4 texelRoughness = texture2D(roughnessMap, vRoughnessMapUv);
    roughnessFactor *= 0.55 + 0.45 * texelRoughness.g;
  #endif
  // Tueste medio: satinado, no aceitoso. Brillo apenas mayor que en verde.
  roughnessFactor = mix(roughnessFactor, roughnessFactor * 0.72, smoothstep(0.62, 1.0, beanP));
  roughnessFactor = mix(roughnessFactor, 1.0, beanCreaseMask() * exp(-pow(beanCreaseOffset() / 0.006, 2.0)));
`;

/** Tras normal_fragment_maps: inclina la normal a ambos lados del surco. */
export const beanNormalFragment = /* glsl */ `
  {
    float d = beanCreaseOffset();
    float w = 0.0058;
    float g = exp(-d * d / (w * w)) * beanCreaseMask();
    float slope = (-2.0 * d / (w * w)) * g * 0.0042;
    normal = normalize(normal + vBeanAxisY * slope);
  }
`;
