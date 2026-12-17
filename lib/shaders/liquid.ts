/**
 * Shader de la superficie del café: color base oscuro, reflejo central,
 * ondas concéntricas que se mueven con uTime y un borde de crema.
 */

export const liquidVertexShader = /* glsl */ `
  varying vec2 vUv;

  void main() {
    vUv = uv;
    gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
  }
`;

export const liquidFragmentShader = /* glsl */ `
  uniform float uTime;
  uniform float uIntensity;
  varying vec2 vUv;

  void main() {
    vec2 uv = vUv - 0.5;
    float r = length(uv);

    // Color base café oscuro
    vec3 baseColor = vec3(0.23, 0.12, 0.05);

    // Reflejo especular central (crema sutil)
    float specular = smoothstep(0.3, 0.0, r) * 0.15;

    // Movimiento sutil usando sine wave
    float wave = sin(r * 20.0 - uTime * 1.5) * 0.02;

    // Anillo de crema contra la pared de la taza
    float crema = smoothstep(0.34, 0.5, r) * 0.4;
    vec3 cremaColor = vec3(0.62, 0.42, 0.22);

    // Destello de la luz principal, respira despacio
    float glint = smoothstep(0.1, 0.0, length(uv - vec2(-0.13, 0.15)));
    glint *= 0.22 * (0.65 + 0.35 * sin(uTime * 0.8)) * (1.0 + uIntensity * 0.8);

    vec3 finalColor = mix(baseColor, cremaColor, crema) + vec3(specular + wave + glint);
    finalColor = max(finalColor, vec3(0.0));

    gl_FragColor = vec4(pow(finalColor, vec3(2.2)), 1.0);
    #include <colorspace_fragment>
  }
`;
