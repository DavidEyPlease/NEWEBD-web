/*
 * Hilos de luz del núcleo hacia los capítulos: curvas suaves que salen del
 * isotipo y se conectan al borde de cada panel, con pulsos que viajan del
 * núcleo hacia la interfaz. El canvas va debajo del HTML: el hilo «entra»
 * al panel por su borde.
 */

import * as THREE from "three";

const SEGMENTOS = 56;

const VERT = /* glsl */ `
  attribute float aT;
  attribute float aLado;
  varying float vT;
  varying float vLado;
  void main() {
    vT = aT;
    vLado = aLado;
    gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
  }
`;

const FRAG = /* glsl */ `
  uniform float uTiempo;
  uniform float uCrece;
  uniform float uFuerza;
  uniform float uSemilla;
  uniform vec3 uColA;
  uniform vec3 uColB;
  varying float vT;
  varying float vLado;
  void main() {
    if (vT > uCrece) discard;
    float borde = 1.0 - vLado * vLado;
    float base = 0.32 + 0.3 * smoothstep(0.0, 0.2, vT);
    float pulso = smoothstep(0.9, 1.0, fract(vT * 2.0 - uTiempo * 0.42 + uSemilla)) * 2.6;
    float punta = smoothstep(uCrece - 0.07, uCrece, vT) * 2.2 * (1.0 - step(0.999, uCrece));
    vec3 c = mix(uColA, uColB, vT);
    gl_FragColor = vec4(c * (base + pulso + punta), borde * borde * uFuerza);
  }
`;

export type DestinoHilo = {
  /** Rectángulo del panel en pantalla (px). */
  x: number;
  y: number;
  w: number;
  h: number;
  /** 0–1: qué tan encendido está. */
  fuerza: number;
  /** 0–1: cuánto ha crecido desde el núcleo. */
  crece: number;
};

export function crearHilos(maximo: number) {
  const grupo = new THREE.Group();
  const colA = new THREE.Color("#5369F2");
  const colB = new THREE.Color("#71C7A4");

  const hilos = Array.from({ length: maximo }, (_, i) => {
    const n = (SEGMENTOS + 1) * 2;
    const pos = new Float32Array(n * 3);
    const t = new Float32Array(n);
    const lado = new Float32Array(n);
    const indices: number[] = [];
    for (let s = 0; s <= SEGMENTOS; s++) {
      t[s * 2] = t[s * 2 + 1] = s / SEGMENTOS;
      lado[s * 2] = -1;
      lado[s * 2 + 1] = 1;
      if (s < SEGMENTOS) {
        const a = s * 2;
        indices.push(a, a + 1, a + 2, a + 1, a + 3, a + 2);
      }
    }
    const geo = new THREE.BufferGeometry();
    const atributo = new THREE.BufferAttribute(pos, 3);
    atributo.setUsage(THREE.DynamicDrawUsage);
    geo.setAttribute("position", atributo);
    geo.setAttribute("aT", new THREE.BufferAttribute(t, 1));
    geo.setAttribute("aLado", new THREE.BufferAttribute(lado, 1));
    geo.setIndex(indices);
    const uniformes = {
      uTiempo: { value: 0 },
      uCrece: { value: 0 },
      uFuerza: { value: 0 },
      uSemilla: { value: (i * 0.37) % 1 },
      uColA: { value: colA },
      uColB: { value: colB },
    };
    const malla = new THREE.Mesh(
      geo,
      new THREE.ShaderMaterial({
        uniforms: uniformes,
        vertexShader: VERT,
        fragmentShader: FRAG,
        transparent: true,
        depthWrite: false,
        blending: THREE.AdditiveBlending,
        side: THREE.DoubleSide,
      }),
    );
    malla.frustumCulled = false;
    malla.renderOrder = 0;
    malla.visible = false;
    grupo.add(malla);
    return { malla, pos, atributo, uniformes };
  });

  const p0 = new THREE.Vector3();
  const p1 = new THREE.Vector3();
  const p2 = new THREE.Vector3();
  const p3 = new THREE.Vector3();
  const punto = new THREE.Vector3();
  const tangente = new THREE.Vector3();
  const destino = new THREE.Vector3();

  function bezier(t: number, salida: THREE.Vector3) {
    const s = 1 - t;
    return salida
      .copy(p0)
      .multiplyScalar(s * s * s)
      .addScaledVector(p1, 3 * s * s * t)
      .addScaledVector(p2, 3 * s * t * t)
      .addScaledVector(p3, t * t * t);
  }

  return {
    grupo,
    /**
     * `aMundo(x, y, z)` convierte un punto de pantalla a mundo en el plano z;
     * `nucleoPx` es el centro del núcleo en pantalla.
     */
    actualizar(
      destinos: DestinoHilo[],
      nucleo: THREE.Vector3,
      nucleoPx: { x: number; y: number },
      aMundo: (x: number, y: number, z: number, d: THREE.Vector3) => THREE.Vector3,
      anchoMundo: number,
      t: number,
    ) {
      hilos.forEach((h, i) => {
        const d = destinos[i];
        if (!d || d.fuerza <= 0.002 || d.crece <= 0.002) {
          h.malla.visible = false;
          return;
        }
        h.malla.visible = true;
        // Punto del borde del panel más cercano al núcleo.
        const bx = Math.min(Math.max(nucleoPx.x, d.x), d.x + d.w);
        const by = Math.min(Math.max(nucleoPx.y, d.y), d.y + d.h);
        const dentro = bx === nucleoPx.x && by === nucleoPx.y;
        const z = nucleo.z - 0.25;
        aMundo(dentro ? d.x + d.w / 2 : bx, dentro ? d.y + d.h / 2 : by, z, destino);
        p0.set(nucleo.x, nucleo.y, z);
        p3.copy(destino);
        const dx = p3.x - p0.x;
        const dy = p3.y - p0.y;
        const sway = Math.sin(t * 0.6 + i * 1.3) * 0.08;
        if (Math.abs(dx) > Math.abs(dy)) {
          p1.set(p0.x + dx * 0.5, p0.y + sway, z);
          p2.set(p3.x - dx * 0.45, p3.y - sway, z);
        } else {
          p1.set(p0.x + sway, p0.y + dy * 0.5, z);
          p2.set(p3.x - sway, p3.y - dy * 0.45, z);
        }
        for (let s = 0; s <= SEGMENTOS; s++) {
          const k = s / SEGMENTOS;
          bezier(k, punto);
          bezier(Math.min(1, k + 0.01), tangente).sub(bezier(Math.max(0, k - 0.01), destino));
          // Perpendicular en el plano de la pantalla (la cámara mira de frente).
          const largo = Math.hypot(tangente.x, tangente.y) || 1;
          const nx = (-tangente.y / largo) * anchoMundo * 0.5;
          const ny = (tangente.x / largo) * anchoMundo * 0.5;
          h.pos.set([punto.x - nx, punto.y - ny, z, punto.x + nx, punto.y + ny, z], s * 6);
        }
        h.atributo.needsUpdate = true;
        h.uniformes.uTiempo.value = t;
        h.uniformes.uCrece.value = d.crece;
        h.uniformes.uFuerza.value = d.fuerza;
      });
    },
    ocultar() {
      for (const h of hilos) h.malla.visible = false;
    },
  };
}
