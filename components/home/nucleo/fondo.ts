/*
 * Fondo de la escena: azul tinta con auroras cobalto, azul y jade que se mueven
 * solas, dos reflectores que barren despacio, resplandor detrás del núcleo y
 * polvo de luz con profundidad. Lo mueven el tiempo y el scroll, nunca el mouse.
 */

import * as THREE from "three";

const VERT_FONDO = /* glsl */ `
  varying vec2 vUv;
  void main() {
    vUv = uv;
    gl_Position = vec4(position.xy, 0.9999, 1.0);
  }
`;

const FRAG_FONDO = /* glsl */ `
  uniform float uTiempo;
  uniform float uAspecto;
  uniform float uNucleo;
  uniform float uFinal;
  uniform vec2 uCentro;
  varying vec2 vUv;

  float hash(vec2 p) { return fract(sin(dot(p, vec2(12.9898, 78.233))) * 43758.5453); }
  float mancha(vec2 uv, vec2 c, vec2 r) { vec2 d = (uv - c) / r; return exp(-dot(d, d)); }

  void main() {
    vec2 q = vec2((vUv.x - 0.5) * uAspecto, vUv.y - 0.5);
    float t = uTiempo;
    vec3 tinta = vec3(0.00334, 0.00651, 0.01765);
    vec3 cobalto = vec3(0.0865, 0.1413, 0.8879);
    vec3 azul = vec3(0.0437, 0.2582, 0.7231);
    vec3 turquesa = vec3(0.0180, 0.3467, 0.3325);
    vec3 jade = vec3(0.1651, 0.5711, 0.3712);

    vec3 col = tinta;
    float f = uFinal;
    col += cobalto * 0.085 * mancha(q, vec2(-0.33 * uAspecto + 0.06 * sin(t * 0.07), 0.48 + 0.03 * sin(t * 0.11)), vec2(0.62, 0.36)) * (1.0 + f * 1.4);
    col += azul * 0.05 * mancha(q, vec2(0.3 * uAspecto + 0.05 * cos(t * 0.09), 0.42), vec2(0.5, 0.3)) * (1.0 + f);
    col += turquesa * 0.04 * mancha(q, vec2(0.25 * uAspecto + 0.07 * sin(t * 0.05 + 1.7), -0.55), vec2(0.7, 0.26)) * (0.6 + f * 1.6);
    col += jade * 0.018 * mancha(q, vec2(-0.3 * uAspecto, -0.6), vec2(0.5, 0.22)) * (0.5 + f * 2.0);

    for (int i = 0; i < 2; i++) {
      float fi = float(i);
      vec2 origen = vec2((fi * 2.0 - 1.0) * 0.32 * uAspecto, 0.62);
      float ang = (fi * 2.0 - 1.0) * 0.32 + 0.1 * sin(t * (0.13 + fi * 0.04) + fi * 2.1);
      vec2 dir = vec2(sin(ang), -cos(ang));
      vec2 d = q - origen;
      float largo = dot(d, dir);
      float lado = abs(d.x * dir.y - d.y * dir.x);
      float haz = smoothstep(0.0, 0.25, largo) * exp(-largo * 1.1) * exp(-pow(lado / (0.05 + largo * 0.22), 2.0));
      col += mix(cobalto, vec3(0.6, 0.7, 1.0), 0.35) * haz * (0.05 + f * 0.05);
    }

    vec2 cq = vec2((uCentro.x - 0.5) * uAspecto, uCentro.y - 0.5);
    col += mix(cobalto, jade, 0.35) * 0.06 * uNucleo * mancha(q, cq, vec2(0.42, 0.34));

    float r = length(vec2(q.x / uAspecto, q.y) * vec2(1.0, 1.15));
    col *= 1.0 - 0.38 * smoothstep(0.25, 0.85, r);
    col += (hash(gl_FragCoord.xy + fract(t) * 37.0) - 0.5) * 0.0035;
    gl_FragColor = vec4(max(col, 0.0), 1.0);
  }
`;

const VERT_POLVO = /* glsl */ `
  attribute vec4 aAzar;
  uniform float uTiempo;
  uniform float uTam;
  varying float vAlfa;
  void main() {
    vec3 p = position;
    p.y += mod(uTiempo * (0.02 + aAzar.x * 0.04) + aAzar.y * 20.0, 20.0) - 10.0;
    p.x += sin(uTiempo * 0.2 + aAzar.z * 6.28) * 0.15;
    vec4 mv = modelViewMatrix * vec4(p, 1.0);
    gl_Position = projectionMatrix * mv;
    gl_PointSize = uTam * (0.5 + aAzar.w) * (12.0 / -mv.z);
    float titila = 0.55 + 0.45 * sin(uTiempo * (0.6 + aAzar.x) + aAzar.y * 40.0);
    vAlfa = titila * (0.18 + 0.32 * aAzar.w) * smoothstep(30.0, 9.0, -mv.z);
  }
`;

const FRAG_POLVO = /* glsl */ `
  varying float vAlfa;
  void main() {
    float r = length(gl_PointCoord - 0.5);
    float a = smoothstep(0.5, 0.0, r);
    gl_FragColor = vec4(vec3(0.55, 0.68, 1.0) * 0.9, a * a * vAlfa);
  }
`;

export function crearFondo({ ligero, pixelRatio }: { ligero: boolean; pixelRatio: number }) {
  const uniformes = {
    uTiempo: { value: 0 },
    uAspecto: { value: 1.6 },
    uNucleo: { value: 0 },
    uFinal: { value: 0 },
    uCentro: { value: new THREE.Vector2(0.5, 0.5) },
  };
  const fondo = new THREE.Mesh(
    new THREE.PlaneGeometry(2, 2),
    new THREE.ShaderMaterial({
      uniforms: uniformes,
      vertexShader: VERT_FONDO,
      fragmentShader: FRAG_FONDO,
      depthWrite: false,
      depthTest: false,
    }),
  );
  fondo.frustumCulled = false;
  fondo.renderOrder = -10;

  const n = ligero ? 140 : 420;
  const pos = new Float32Array(n * 3);
  const azar = new Float32Array(n * 4);
  let s = 3;
  const rnd = () => (s = (s * 1664525 + 1013904223) >>> 0) / 4294967296;
  for (let i = 0; i < n; i++) {
    pos.set([(rnd() - 0.5) * 26, (rnd() - 0.5) * 20, -14 + rnd() * 16], i * 3);
    azar.set([rnd(), rnd(), rnd(), rnd()], i * 4);
  }
  const geo = new THREE.BufferGeometry();
  geo.setAttribute("position", new THREE.BufferAttribute(pos, 3));
  geo.setAttribute("aAzar", new THREE.BufferAttribute(azar, 4));
  const polvo = new THREE.Points(
    geo,
    new THREE.ShaderMaterial({
      uniforms: { uTiempo: uniformes.uTiempo, uTam: { value: 2.2 * pixelRatio } },
      vertexShader: VERT_POLVO,
      fragmentShader: FRAG_POLVO,
      transparent: true,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
    }),
  );
  polvo.frustumCulled = false;
  polvo.renderOrder = -5;

  return { fondo, polvo, uniformes };
}
