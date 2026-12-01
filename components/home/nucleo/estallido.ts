/*
 * El «pum» del cierre: el núcleo vuelve al centro y suelta una explosión
 * controlada de luz. Anillos de onda, rayos, chispas que salen y luego se
 * quedan girando despacio alrededor del núcleo como destellos. El progreso
 * lo pone el scroll (se puede regresar); el brillo residual, el tiempo.
 */

import * as THREE from "three";

const VERT_CHISPA = /* glsl */ `
  attribute vec3 aDir;
  attribute vec4 aAzar;
  uniform float uK;
  uniform float uTiempo;
  uniform vec3 uCentro;
  uniform float uRadio;
  uniform float uTam;
  uniform vec3 uColA;
  uniform vec3 uColB;
  varying vec3 vColor;
  varying float vAlfa;
  void main() {
    float k = uK;
    float sale = 1.0 - pow(1.0 - clamp(k * 1.25, 0.0, 1.0), 3.0);
    // Después del estallido, las chispas se quedan en órbita lenta.
    float ang = uTiempo * (0.05 + 0.12 * aAzar.x) * (aAzar.y > 0.5 ? 1.0 : -1.0) * smoothstep(0.6, 1.0, k);
    float c = cos(ang), s = sin(ang);
    vec3 dir = vec3(aDir.x * c - aDir.y * s, aDir.x * s + aDir.y * c, aDir.z);
    float r = uRadio * (0.35 + aAzar.z * 1.25) * sale;
    vec3 pos = uCentro + dir * r;
    vec4 mv = viewMatrix * vec4(pos, 1.0);
    gl_Position = projectionMatrix * mv;
    float destello = exp(-pow((k - 0.18) / 0.16, 2.0));
    float titila = 0.55 + 0.45 * sin(uTiempo * (1.5 + aAzar.w * 3.0) + aAzar.x * 40.0);
    float brillo = destello * 1.5 + smoothstep(0.35, 0.9, k) * 0.5 * titila;
    gl_PointSize = uTam * (0.6 + aAzar.w * 1.4) * (1.0 + destello * 1.5) * (11.0 / -mv.z);
    vColor = mix(uColA, uColB, aAzar.x) * (0.8 + brillo * 1.6);
    vAlfa = smoothstep(0.02, 0.08, k) * min(1.0, brillo);
  }
`;

const FRAG_CHISPA = /* glsl */ `
  varying vec3 vColor;
  varying float vAlfa;
  void main() {
    float r = length(gl_PointCoord - 0.5);
    float a = smoothstep(0.5, 0.0, r);
    gl_FragColor = vec4(vColor, a * a * vAlfa);
  }
`;

const VERT_PLANO = "varying vec2 vUv; void main(){ vUv = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }";

const FRAG_ANILLO = /* glsl */ `
  uniform float uR;
  uniform float uA;
  uniform float uAncho;
  uniform vec3 uColA;
  uniform vec3 uColB;
  varying vec2 vUv;
  void main() {
    vec2 q = vUv - 0.5;
    float r = length(q) * 2.0;
    float ang = atan(q.y, q.x);
    float anillo = exp(-pow((r - uR) / uAncho, 2.0)) + 0.3 * exp(-pow((r - uR * 0.88) / (uAncho * 5.0), 2.0));
    vec3 c = mix(uColA, uColB, 0.5 + 0.5 * sin(ang + 1.2));
    gl_FragColor = vec4(c * 3.2, anillo * uA * (1.0 - smoothstep(0.92, 1.0, r)));
  }
`;

const FRAG_RAYOS = /* glsl */ `
  uniform float uK;
  uniform vec3 uColA;
  uniform vec3 uColB;
  varying vec2 vUv;
  float hash(float n) { return fract(sin(n) * 43758.5453); }
  void main() {
    vec2 q = vUv - 0.5;
    float r = length(q) * 2.0;
    float ang = atan(q.y, q.x);
    float n = 64.0;
    float id = floor((ang + 3.14159) / 6.28318 * n);
    float centro = (id + 0.5) / n * 6.28318 - 3.14159;
    float fino = exp(-pow((ang - centro) * n * 0.9, 2.0));
    float largo = 0.25 + 0.75 * hash(id * 7.1);
    float sale = 1.0 - pow(1.0 - clamp(uK * 1.6, 0.0, 1.0), 2.0);
    float rayo = fino * smoothstep(0.08, 0.2, r) * (1.0 - smoothstep(largo * sale * 0.95, largo * sale, r));
    float vida = exp(-pow((uK - 0.2) / 0.18, 2.0));
    vec3 c = mix(uColA, uColB, hash(id));
    gl_FragColor = vec4(c * 2.2, rayo * vida * 0.55);
  }
`;

export function crearEstallido({ chispas, pixelRatio }: { chispas: number; pixelRatio: number }) {
  const grupo = new THREE.Group();
  const colA = new THREE.Color("#8fa2ff");
  const colB = new THREE.Color("#71C7A4");

  const dir = new Float32Array(chispas * 3);
  const azar = new Float32Array(chispas * 4);
  let s = 11;
  const rnd = () => (s = (s * 1664525 + 1013904223) >>> 0) / 4294967296;
  for (let i = 0; i < chispas; i++) {
    const a = rnd() * Math.PI * 2;
    const z = (rnd() - 0.5) * 0.5;
    dir.set([Math.cos(a), Math.sin(a) * 0.82, z], i * 3);
    azar.set([rnd(), rnd(), rnd(), rnd()], i * 4);
  }
  const geo = new THREE.BufferGeometry();
  geo.setAttribute("position", new THREE.BufferAttribute(new Float32Array(chispas * 3), 3));
  geo.setAttribute("aDir", new THREE.BufferAttribute(dir, 3));
  geo.setAttribute("aAzar", new THREE.BufferAttribute(azar, 4));
  const uChispa = {
    uK: { value: 0 },
    uTiempo: { value: 0 },
    uCentro: { value: new THREE.Vector3() },
    uRadio: { value: 3 },
    uTam: { value: 2.6 * pixelRatio },
    uColA: { value: colA },
    uColB: { value: colB },
  };
  const puntos = new THREE.Points(
    geo,
    new THREE.ShaderMaterial({
      uniforms: uChispa,
      vertexShader: VERT_CHISPA,
      fragmentShader: FRAG_CHISPA,
      transparent: true,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
    }),
  );
  puntos.frustumCulled = false;
  puntos.renderOrder = 4;
  grupo.add(puntos);

  const anillos = [0, 1].map(() => {
    const u = { uR: { value: 0 }, uA: { value: 0 }, uAncho: { value: 0.012 }, uColA: { value: colA }, uColB: { value: colB } };
    const m = new THREE.Mesh(
      new THREE.PlaneGeometry(1, 1),
      new THREE.ShaderMaterial({
        uniforms: u,
        vertexShader: VERT_PLANO,
        fragmentShader: FRAG_ANILLO,
        transparent: true,
        depthWrite: false,
        depthTest: false,
        blending: THREE.AdditiveBlending,
      }),
    );
    m.renderOrder = 5;
    grupo.add(m);
    return { m, u };
  });

  const uRayos = { uK: { value: 0 }, uColA: { value: colA }, uColB: { value: colB } };
  const rayos = new THREE.Mesh(
    new THREE.PlaneGeometry(1, 1),
    new THREE.ShaderMaterial({
      uniforms: uRayos,
      vertexShader: VERT_PLANO,
      fragmentShader: FRAG_RAYOS,
      transparent: true,
      depthWrite: false,
      depthTest: false,
      blending: THREE.AdditiveBlending,
    }),
  );
  rayos.renderOrder = 4;
  grupo.add(rayos);
  grupo.visible = false;

  return {
    grupo,
    /** k: progreso del estallido (0–1); radio: tamaño de la onda en mundo. */
    actualizar(k: number, t: number, centro: THREE.Vector3, radio: number, camara: THREE.Camera) {
      grupo.visible = k > 0.001;
      if (!grupo.visible) return;
      uChispa.uK.value = k;
      uChispa.uTiempo.value = t;
      uChispa.uCentro.value.copy(centro);
      uChispa.uRadio.value = radio;
      anillos.forEach(({ m, u }, i) => {
        const kk = Math.min(1, Math.max(0, (k - i * 0.08) / 0.55));
        m.position.copy(centro);
        m.quaternion.copy(camara.quaternion);
        m.scale.setScalar(radio * (i === 0 ? 3.4 : 2.6));
        u.uR.value = 0.06 + 0.9 * (1 - Math.pow(1 - kk, 3));
        u.uA.value = kk > 0 && kk < 1 ? (1 - kk) * Math.min(1, kk * 10) * (i === 0 ? 0.6 : 0.35) : 0;
      });
      rayos.position.copy(centro);
      rayos.quaternion.copy(camara.quaternion);
      rayos.scale.setScalar(radio * 3.2);
      uRayos.uK.value = k;
    },
  };
}
