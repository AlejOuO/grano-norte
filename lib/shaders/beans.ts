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
  vec3 objectNormal = beanSpinN * normal;
  vTone = aTone;
`;

export const beanBeginVertex = /* glsl */ `
  vec3 beanCenterV;
  mat3 beanSpinV;
  beanTransform(beanCenterV, beanSpinV);
  vec3 transformed = beanSpinV * (position * aScale) + beanCenterV;
  vTone = aTone;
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

  diffuseColor.rgb *= beanColor;
`;

/** Reemplaza roughnessmap_fragment: el grano tostado oscuro suelta aceites y brilla. */
export const beanRoughnessFragment = /* glsl */ `
  float roughnessFactor = roughness;
  #ifdef USE_ROUGHNESSMAP
    vec4 texelRoughness = texture2D(roughnessMap, vRoughnessMapUv);
    roughnessFactor *= 0.55 + 0.45 * texelRoughness.g;
  #endif
  roughnessFactor = mix(roughnessFactor, roughnessFactor * 0.45, smoothstep(0.62, 1.0, beanP));
`;
