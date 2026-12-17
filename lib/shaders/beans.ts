/**
 * Shader de los granos flotantes (InstancedMesh).
 *
 * Todo el movimiento ocurre en la GPU con atributos por instancia:
 * - aBase: posición dispersa en un cascarón alrededor de la taza
 * - aRing: posición en el anillo orbital del "money shot"
 * - aRot: eje (xyz) y velocidad (w) de giro propio
 * - aPhase, aScale, aTone: fase de flotación, tamaño y variación de color
 *
 * uProgress lleva el color de verde (0) a tostado oscuro (1) pasando por las
 * etapas reales del tueste: secado (amarillo) y canela.
 */

export const beansVertexShader = /* glsl */ `
  uniform float uTime;
  uniform float uSpin;
  uniform float uGather;
  uniform vec2 uPointer;
  uniform float uAspect;
  uniform float uPointerStrength;

  attribute vec3 aBase;
  attribute vec3 aRing;
  attribute vec4 aRot;
  attribute float aPhase;
  attribute float aScale;
  attribute float aTone;

  varying vec3 vNormal;
  varying vec3 vViewPos;
  varying float vTone;

  mat3 rotationAxis(vec3 axis, float angle) {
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

  void main() {
    float gather = smoothstep(0.0, 1.0, uGather);
    vec3 center = mix(aBase, aRing, gather);

    // Flotación: órbita suave en dos ejes con fase propia por grano.
    float amp = 0.2 * (1.0 - 0.65 * gather);
    center.x += sin(uTime * 0.55 + aPhase) * amp;
    center.y += cos(uTime * 0.45 + aPhase * 1.7) * amp;

    // Giro global alrededor de la taza; acelera cuando forman el anillo.
    float angle = uSpin + uTime * (0.04 + 0.22 * gather);
    float cs = cos(angle);
    float sn = sin(angle);
    center.xz = mat2(cs, -sn, sn, cs) * center.xz;

    // Giro propio del grano.
    mat3 spin = rotationAxis(aRot.xyz, uTime * aRot.w + aPhase);
    vec3 local = spin * (position * aScale);
    vec3 localNormal = spin * normal;

    vec4 viewCenter = modelViewMatrix * vec4(center, 1.0);

    // Repulsión del puntero, calculada en espacio de pantalla.
    vec4 clip = projectionMatrix * viewCenter;
    vec2 ndc = clip.xy / clip.w;
    vec2 delta = ndc - uPointer;
    delta.x *= uAspect;
    float dist = length(delta);
    float push = smoothstep(0.42, 0.0, dist) * uPointerStrength;
    vec2 dir = dist > 0.0001 ? delta / dist : vec2(0.0, 1.0);
    viewCenter.xy += dir * push * 0.38;

    vec4 viewPos = viewCenter + vec4(mat3(modelViewMatrix) * local, 0.0);
    gl_Position = projectionMatrix * viewPos;

    vNormal = normalize(mat3(modelViewMatrix) * localNormal);
    vViewPos = viewPos.xyz;
    vTone = aTone;
  }
`;

export const beansFragmentShader = /* glsl */ `
  uniform float uProgress;
  uniform float uIntensity;
  uniform vec3 uFogColor;
  uniform float uFogDensity;

  varying vec3 vNormal;
  varying vec3 vViewPos;
  varying float vTone;

  vec3 toLinear(vec3 c) {
    return pow(c, vec3(2.2));
  }

  void main() {
    vec3 greenColor = vec3(0.35, 0.49, 0.23);    // #5A7D3A grano verde
    vec3 dryingColor = vec3(0.66, 0.58, 0.32);   // secado: amarillo pajizo
    vec3 cinnamonColor = vec3(0.56, 0.33, 0.15); // canela, cerca del primer crack
    vec3 roastedColor = vec3(0.23, 0.12, 0.05);  // #3B1F0E tostado

    // Cada grano se tuesta a un ritmo apenas distinto a mitad del proceso.
    float midRoast = 1.0 - abs(uProgress * 2.0 - 1.0);
    float p = clamp(uProgress + (vTone - 0.5) * 0.12 * midRoast, 0.0, 1.0);

    vec3 color;
    if (p < 0.33) {
      color = mix(greenColor, dryingColor, p / 0.33);
    } else if (p < 0.66) {
      color = mix(dryingColor, cinnamonColor, (p - 0.33) / 0.33);
    } else {
      color = mix(cinnamonColor, roastedColor, (p - 0.66) / 0.34);
    }
    color *= 0.88 + vTone * 0.24;

    vec3 N = normalize(vNormal);
    if (!gl_FrontFacing) N = -N;
    vec3 L = normalize(vec3(0.5, 0.7, 0.5));
    vec3 V = normalize(-vViewPos);

    // Sombreado basado en la normal (iluminación simple)
    float lighting = max(dot(N, L), 0.3);

    // Contraluz cálido para que el grano oscuro no se pierda en el fondo.
    float rim = pow(1.0 - max(dot(N, V), 0.0), 3.0);

    // Brillo de aceites: aparece a medida que el tueste se oscurece.
    vec3 H = normalize(L + V);
    float spec = pow(max(dot(N, H), 0.0), mix(10.0, 56.0, p)) * mix(0.03, 0.42, p * p);

    vec3 lit = toLinear(color) * lighting * (1.0 + uIntensity * 0.35);
    lit += toLinear(vec3(0.79, 0.60, 0.37)) * rim * (0.22 + 0.4 * uIntensity);
    lit += vec3(spec) * (1.0 + uIntensity * 0.6);

    float fogFactor = 1.0 - exp(-uFogDensity * uFogDensity * dot(vViewPos, vViewPos));
    lit = mix(lit, toLinear(uFogColor), clamp(fogFactor, 0.0, 1.0));

    gl_FragColor = vec4(lit, 1.0);
    #include <colorspace_fragment>
  }
`;
