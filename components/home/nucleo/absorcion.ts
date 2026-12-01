/*
 * Piezas flotando en 3D y su absorción: cada pieza se deshace desde el borde
 * más cercano al núcleo y sus pixeles salen como partículas e hilos de luz que
 * entran en curva al isotipo. Es paramétrico en el progreso: al regresar el
 * scroll, la pieza se rearma.
 */

import * as THREE from "three";

import type { Pieza } from "./piezas";

const LANZAMIENTO = "0.6";

const GLSL_RETRASO = /* glsl */ `
  float hash21(vec2 p) {
    p = fract(p * vec2(123.34, 456.21));
    p += dot(p, p + 45.32);
    return fract(p.x * p.y);
  }
  float ruido(vec2 p) {
    vec2 i = floor(p);
    vec2 f = fract(p);
    vec2 u = f * f * (3.0 - 2.0 * f);
    return mix(mix(hash21(i), hash21(i + vec2(1.0, 0.0)), u.x),
               mix(hash21(i + vec2(0.0, 1.0)), hash21(i + vec2(1.0, 1.0)), u.x), u.y);
  }
  float retraso(vec2 uv, vec2 dir) {
    float barrido = 1.0 - (dot(uv - 0.5, dir) * 0.7071 + 0.5);
    float n = ruido(uv * vec2(7.0, 5.0)) * 0.65 + ruido(uv * vec2(21.0, 15.0)) * 0.35;
    return clamp(barrido * 0.6 + n * 0.4, 0.0, 1.0);
  }
`;

const VERT_PIEZA = /* glsl */ `
  varying vec2 vUv;
  void main() {
    vUv = uv;
    gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
  }
`;

const FRAG_PIEZA = /* glsl */ `
  uniform sampler2D uMapa;
  uniform float uOpacidad;
  uniform float uT;
  uniform vec2 uDir;
  uniform vec3 uBorde;
  uniform float uBrillo;
  varying vec2 vUv;
  ${GLSL_RETRASO}
  void main() {
    vec4 c = texture2D(uMapa, vUv);
    float filo = 0.0;
    if (uT > 0.0) {
      float m = uT - retraso(vUv, uDir) * ${LANZAMIENTO};
      if (m > 0.0) discard;
      filo = smoothstep(-0.03, 0.0, m);
    }
    vec3 col = c.rgb * uBrillo * (0.9 + 0.14 * vUv.y);
    col = mix(col, uBorde * 2.6, filo * step(0.4, c.a));
    gl_FragColor = vec4(col, c.a * uOpacidad);
  }
`;

const VERT_PARTICULA = /* glsl */ `
  attribute vec3 aLocal;
  attribute vec2 aUv;
  attribute vec3 aColor;
  attribute vec4 aAzar;
  #ifdef ESTELA
    attribute float aCola;
    varying float vCola;
  #endif
  uniform mat4 uDesde;
  uniform vec3 uHacia;
  uniform float uT;
  uniform vec2 uDir;
  uniform float uTam;
  uniform float uGiro;
  uniform vec3 uColA;
  uniform vec3 uColB;
  varying vec3 vColor;
  varying float vAlfa;
  ${GLSL_RETRASO}

  vec3 bezier(vec3 a, vec3 b, vec3 c, vec3 d, float t) {
    float s = 1.0 - t;
    return s * s * s * a + 3.0 * s * s * t * b + 3.0 * s * t * t * c + t * t * t * d;
  }

  void main() {
    float salida = retraso(aUv, uDir) * ${LANZAMIENTO};
    float dur = 1.0 - ${LANZAMIENTO} - aAzar.w * 0.08;
    float k = clamp((uT - salida) / dur, 0.0, 1.0);
    #ifdef ESTELA
      vCola = 0.0;
    #endif
    if (uT <= 0.0 || uT < salida || k >= 0.999) {
      gl_Position = vec4(2.0, 2.0, 2.0, 1.0);
      gl_PointSize = 0.0;
      vAlfa = 0.0;
      vColor = vec3(0.0);
      return;
    }
    float e = k * k * (3.0 - 2.0 * k);
    #ifdef ESTELA
      e = max(e - aCola * (0.05 + 0.07 * aAzar.x), 0.0);
      vCola = 1.0 - aCola;
    #endif
    vec3 p0 = (uDesde * vec4(aLocal, 1.0)).xyz;
    vec3 p3 = uHacia + (aAzar.xyz - 0.5) * vec3(1.2, 0.75, 0.3);
    vec3 v = p3 - p0;
    float l = length(v);
    vec3 perp = normalize(vec3(-v.y, v.x, 0.0) + 1e-5) * uGiro;
    vec3 c1 = p0 + vec3(0.0, 0.0, 0.35 + aAzar.z * 0.9) + perp * l * (0.1 + 0.22 * aAzar.x);
    vec3 c2 = p3 + perp * l * (0.32 + 0.3 * aAzar.y) - v * 0.1;
    vec3 pos = bezier(p0, c1, c2, p3, e);
    vec4 mv = viewMatrix * vec4(pos, 1.0);
    gl_Position = projectionMatrix * mv;
    float tam = uTam * (0.65 + 0.7 * aAzar.y) * (1.0 + 1.1 * sin(k * 3.14159));
    gl_PointSize = tam * (11.0 / -mv.z);
    vec3 marca = mix(uColA, uColB, aAzar.y);
    vec3 inicio = mix(aColor, marca, 0.3) * 1.25;
    vColor = mix(inicio, marca * 2.3, smoothstep(0.03, 0.42, k));
    vAlfa = smoothstep(0.0, 0.05, k) * (1.0 - smoothstep(0.8, 1.0, k));
  }
`;

const FRAG_PARTICULA = /* glsl */ `
  varying vec3 vColor;
  varying float vAlfa;
  void main() {
    float r = length(gl_PointCoord - 0.5);
    float a = smoothstep(0.5, 0.0, r);
    gl_FragColor = vec4(vColor, a * a * vAlfa);
  }
`;

const FRAG_ESTELA = /* glsl */ `
  varying vec3 vColor;
  varying float vAlfa;
  varying float vCola;
  void main() {
    gl_FragColor = vec4(vColor, vAlfa * vCola * 0.55);
  }
`;

function srgbALineal(c: number) {
  c /= 255;
  return c <= 0.04045 ? c / 12.92 : Math.pow((c + 0.055) / 1.055, 2.4);
}

/** Muestra de pixeles de la tarjeta (sin la sombra) para las partículas. */
function muestrear(pieza: Pieza, objetivo: number) {
  const { canvas } = pieza;
  const w = canvas.width;
  const h = canvas.height;
  const ctx = canvas.getContext("2d", { willReadFrequently: true }) as CanvasRenderingContext2D;
  const datos = ctx.getImageData(0, 0, w, h).data;
  const areaTarjeta = (w * h * (pieza.ancho * pieza.alto)) / (pieza.planoAncho * pieza.planoAlto);
  const paso = Math.max(1.5, Math.sqrt(areaTarjeta / objetivo));
  const local: number[] = [];
  const uvs: number[] = [];
  const colores: number[] = [];
  const azar: number[] = [];
  let semilla = 17;
  const rnd = () => (semilla = (semilla * 1664525 + 1013904223) >>> 0) / 4294967296;
  for (let y = paso / 2; y < h; y += paso) {
    for (let x = paso / 2; x < w; x += paso) {
      const xx = Math.min(w - 1, Math.max(0, x + (rnd() - 0.5) * paso * 0.9));
      const yy = Math.min(h - 1, Math.max(0, y + (rnd() - 0.5) * paso * 0.9));
      const i = (Math.floor(yy) * w + Math.floor(xx)) * 4;
      if (datos[i + 3] < 220) continue;
      const u = xx / w;
      const v = 1 - yy / h;
      local.push((u - 0.5) * pieza.planoAncho, (v - 0.5) * pieza.planoAlto, 0);
      uvs.push(u, v);
      colores.push(srgbALineal(datos[i]), srgbALineal(datos[i + 1]), srgbALineal(datos[i + 2]));
      azar.push(rnd(), rnd(), rnd(), rnd());
    }
  }
  return { local, uvs, colores, azar, n: uvs.length / 2 };
}

export type Absorcion = ReturnType<typeof crearAbsorcion>;

export function crearAbsorcion({
  piezas,
  particulas,
  pixelRatio,
  anisotropia,
}: {
  piezas: Pieza[];
  /** Partículas para la pieza más grande (las demás, en proporción). */
  particulas: number;
  pixelRatio: number;
  anisotropia: number;
}) {
  const grupo = new THREE.Group();
  const colA = new THREE.Color("#5369F2");
  const colB = new THREE.Color("#71C7A4");
  const borde = new THREE.Color("#7fb4ff");

  const items = piezas.map((pieza, indice) => {
    const textura = new THREE.CanvasTexture(pieza.canvas);
    textura.colorSpace = THREE.SRGBColorSpace;
    textura.anisotropy = anisotropia;
    textura.minFilter = THREE.LinearMipmapLinearFilter;

    const uniformes = {
      uMapa: { value: textura },
      uOpacidad: { value: 0 },
      uT: { value: 0 },
      uDir: { value: new THREE.Vector2(1, 0) },
      uBorde: { value: borde },
      uBrillo: { value: 0.72 },
    };
    const plano = new THREE.Mesh(
      new THREE.PlaneGeometry(pieza.planoAncho, pieza.planoAlto),
      new THREE.ShaderMaterial({
        uniforms: uniformes,
        vertexShader: VERT_PIEZA,
        fragmentShader: FRAG_PIEZA,
        transparent: true,
        depthWrite: false,
        side: THREE.DoubleSide,
      }),
    );
    plano.renderOrder = 1;
    plano.visible = false;
    grupo.add(plano);

    const m = muestrear(pieza, (particulas * (pieza.ancho * pieza.alto)) / (2.75 * 1.7));
    const geoP = new THREE.BufferGeometry();
    geoP.setAttribute("position", new THREE.Float32BufferAttribute(new Float32Array(m.n * 3), 3));
    geoP.setAttribute("aLocal", new THREE.Float32BufferAttribute(m.local, 3));
    geoP.setAttribute("aUv", new THREE.Float32BufferAttribute(m.uvs, 2));
    geoP.setAttribute("aColor", new THREE.Float32BufferAttribute(m.colores, 3));
    geoP.setAttribute("aAzar", new THREE.Float32BufferAttribute(m.azar, 4));

    const uniformesP = {
      uDesde: { value: new THREE.Matrix4() },
      uHacia: { value: new THREE.Vector3() },
      uT: { value: 0 },
      uDir: uniformes.uDir,
      uTam: { value: 2.5 * pixelRatio },
      uGiro: { value: indice % 2 === 0 ? 1 : -1 },
      uColA: { value: colA },
      uColB: { value: colB },
    };
    const puntos = new THREE.Points(
      geoP,
      new THREE.ShaderMaterial({
        uniforms: uniformesP,
        vertexShader: VERT_PARTICULA,
        fragmentShader: FRAG_PARTICULA,
        transparent: true,
        depthWrite: false,
        blending: THREE.AdditiveBlending,
      }),
    );
    puntos.frustumCulled = false;
    puntos.renderOrder = 3;
    puntos.visible = false;
    grupo.add(puntos);

    // Hilos de luz: una de cada tres partículas deja estela.
    const cada = 3;
    const nE = Math.floor(m.n / cada);
    const eLocal = new Float32Array(nE * 6);
    const eUv = new Float32Array(nE * 4);
    const eCol = new Float32Array(nE * 6);
    const eAzar = new Float32Array(nE * 8);
    const eCola = new Float32Array(nE * 2);
    for (let j = 0; j < nE; j++) {
      const i = j * cada;
      for (let lado = 0; lado < 2; lado++) {
        const v = j * 2 + lado;
        eLocal.set(m.local.slice(i * 3, i * 3 + 3), v * 3);
        eUv.set(m.uvs.slice(i * 2, i * 2 + 2), v * 2);
        eCol.set(m.colores.slice(i * 3, i * 3 + 3), v * 3);
        eAzar.set(m.azar.slice(i * 4, i * 4 + 4), v * 4);
        eCola[v] = lado;
      }
    }
    const geoE = new THREE.BufferGeometry();
    geoE.setAttribute("position", new THREE.Float32BufferAttribute(new Float32Array(nE * 6), 3));
    geoE.setAttribute("aLocal", new THREE.Float32BufferAttribute(eLocal, 3));
    geoE.setAttribute("aUv", new THREE.Float32BufferAttribute(eUv, 2));
    geoE.setAttribute("aColor", new THREE.Float32BufferAttribute(eCol, 3));
    geoE.setAttribute("aAzar", new THREE.Float32BufferAttribute(eAzar, 4));
    geoE.setAttribute("aCola", new THREE.Float32BufferAttribute(eCola, 1));
    const estelas = new THREE.LineSegments(
      geoE,
      new THREE.ShaderMaterial({
        uniforms: uniformesP,
        vertexShader: VERT_PARTICULA,
        fragmentShader: FRAG_ESTELA,
        defines: { ESTELA: "" },
        transparent: true,
        depthWrite: false,
        blending: THREE.AdditiveBlending,
      }),
    );
    estelas.frustumCulled = false;
    estelas.renderOrder = 3;
    estelas.visible = false;
    grupo.add(estelas);

    return { pieza, plano, puntos, estelas, uniformes, uniformesP, particulas: m.n };
  });

  const centro = new THREE.Vector3();
  const hacia = new THREE.Vector3();
  const ejeX = new THREE.Vector3();
  const ejeY = new THREE.Vector3();

  return {
    grupo,
    items,
    total: items.reduce((s, it) => s + it.particulas, 0),
    actualizar(i: number, opacidad: number, absorcion: number, nucleo: THREE.Vector3) {
      const it = items[i];
      it.plano.updateMatrixWorld();
      it.uniformes.uOpacidad.value = opacidad;
      it.uniformes.uT.value = absorcion;
      it.uniformesP.uT.value = absorcion;
      it.uniformesP.uDesde.value.copy(it.plano.matrixWorld);
      it.uniformesP.uHacia.value.copy(nucleo);
      it.plano.visible = opacidad > 0.001 && absorcion < 1;
      it.puntos.visible = it.estelas.visible = absorcion > 0 && absorcion < 1;
      // Hacia dónde está el núcleo en el plano de la pieza: por ahí empieza a deshacerse.
      centro.setFromMatrixPosition(it.plano.matrixWorld);
      hacia.copy(nucleo).sub(centro);
      ejeX.setFromMatrixColumn(it.plano.matrixWorld, 0).normalize();
      ejeY.setFromMatrixColumn(it.plano.matrixWorld, 1).normalize();
      it.uniformes.uDir.value.set(hacia.dot(ejeX), hacia.dot(ejeY)).normalize();
    },
    ocultar() {
      for (const it of items) it.plano.visible = it.puntos.visible = it.estelas.visible = false;
    },
  };
}
