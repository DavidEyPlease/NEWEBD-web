/*
 * Motor 3D del home (Three.js r170). Un solo lienzo fijo detrás de todo el
 * home: en la entrada hace la coreografía completa (núcleo, piezas,
 * absorción, despliegue); después el núcleo acompaña cada capítulo como hilo
 * conductor, con hilos de luz hacia los paneles, y en el cierre vuelve al
 * centro y estalla. Lo mueven el scroll y el tiempo; nada sigue al mouse.
 *
 * Se carga después del contenido (import dinámico desde nucleo-lienzo.tsx).
 */

import * as THREE from "three";
import { EffectComposer } from "three/examples/jsm/postprocessing/EffectComposer.js";
import { OutputPass } from "three/examples/jsm/postprocessing/OutputPass.js";
import { RenderPass } from "three/examples/jsm/postprocessing/RenderPass.js";
import { UnrealBloomPass } from "three/examples/jsm/postprocessing/UnrealBloomPass.js";

import { crearAbsorcion } from "./absorcion";
import { crearEstallido } from "./estallido";
import { crearFondo } from "./fondo";
import { crearHilos, type DestinoHilo } from "./hilos";
import { ANCHO_ISOTIPO, crearIsotipo } from "./isotipo";
import {
  campana,
  clamp,
  entradaSalida,
  mezcla,
  salida,
  salidaExpo,
  suave,
  tramo,
  ventanaAbsorcion,
  ventanaEntrada,
} from "./linea";
import { dibujarPiezas } from "./piezas";

// Curva de tono propia: deja intactos los colores de marca (hasta 0.72) y solo
// comprime las luces altas. Las curvas de serie oscurecen el azul tinta.
const CURVA = "vec3 CustomToneMapping( vec3 color ) { return color; }";
if (THREE.ShaderChunk.tonemapping_pars_fragment.includes(CURVA)) {
  THREE.ShaderChunk.tonemapping_pars_fragment = THREE.ShaderChunk.tonemapping_pars_fragment.replace(
    CURVA,
    `vec3 CustomToneMapping( vec3 color ) {
      color *= toneMappingExposure;
      vec3 alto = max( color - 0.72, 0.0 );
      return min( color, 0.72 ) + 0.28 * ( 1.0 - exp( -alto / 0.28 ) );
    }`,
  );
}

const FOV = 30;
const Z_DETRAS = -1.6;

/** Acomodo de las piezas en la entrada: [x, y, z] y [rotX, rotY, rotZ]. */
const HORIZONTAL = [
  { pos: [-3.1, 0.98, -0.45], rot: [0.06, 0.32, -0.03] },
  { pos: [2.95, 1.52, 0.35], rot: [0.04, -0.28, 0.02] },
  { pos: [3.35, 0.6, -0.35], rot: [0.02, -0.3, -0.015] },
  { pos: [2.75, -1.35, -1.1], rot: [-0.05, -0.36, 0.07] },
  { pos: [-2.95, -1.5, 0.45], rot: [-0.06, 0.3, 0.02] },
];
const VERTICAL = [
  { pos: [-0.42, 2.05, -0.5], rot: [0.12, 0.18, -0.03] },
  { pos: [0.62, 1.12, 0.55], rot: [0.06, -0.2, 0.025] },
  { pos: [-0.55, -1.2, 0.45], rot: [-0.04, 0.2, -0.02] },
  { pos: [0.85, -2.3, -0.6], rot: [-0.1, -0.22, 0.07] },
  { pos: [-0.62, -3.12, 0.3], rot: [-0.12, 0.16, 0.02] },
];

export type RectPx = { cx: number; cy: number; w: number; h: number };

export type EstadoMotor = {
  t: number;
  /** Progreso de la entrada (0–1). */
  entrada: number;
  /** La entrada está fija en pantalla: manda la coreografía de la entrada. */
  enEntrada: boolean;
  /** Panel del sistema de la entrada, en pantalla. */
  panel: RectPx | null;
  /** Fuera de la entrada: dónde va el núcleo (centro en px) y qué tan ancho. */
  ancla: { x: number; y: number; tam: number };
  hilos: DestinoHilo[];
  /** Progreso del estallido del cierre (0–1). */
  cierre: number;
};

export type Etiqueta = { x: number; y: number; opacidad: number; listo: boolean };

export type Motor = Awaited<ReturnType<typeof crearMotor>>;

/** Entorno de estudio para los reflejos: cuarto azul tinta con tiras de luz finas. */
function crearEstudio() {
  const estudio = new THREE.Scene();
  estudio.add(
    new THREE.Mesh(
      new THREE.SphereGeometry(20, 32, 16),
      new THREE.MeshBasicMaterial({ color: new THREE.Color(0x0b1324).multiplyScalar(1.4), side: THREE.BackSide }),
    ),
  );
  const tira = (ancho: number, alto: number, color: number, intensidad: number, x: number, y: number, z: number) => {
    const m = new THREE.Mesh(
      new THREE.PlaneGeometry(ancho, alto),
      new THREE.MeshBasicMaterial({ color: new THREE.Color(color).multiplyScalar(intensidad), side: THREE.DoubleSide }),
    );
    m.position.set(x, y, z);
    m.lookAt(0, 0, 0);
    estudio.add(m);
  };
  tira(16, 0.45, 0xffffff, 4, 0, 9, 5);
  tira(0.5, 14, 0x7d90ff, 3.6, -10, 0, 4);
  tira(0.5, 14, 0x71c7a4, 3, 10, -1, 3);
  tira(7, 0.35, 0xdfe8ff, 1.6, 5, -7, 7);
  tira(12, 6, 0x6f84ff, 0.22, 0, 2, -12);
  tira(3, 3, 0xffffff, 0.5, -6, 5, 9);
  return estudio;
}

export async function crearMotor({
  lienzo,
  ligero,
  locale,
  capturable = false,
}: {
  lienzo: HTMLCanvasElement;
  /** Celular: menos partículas, bloom suave, sin MSAA. */
  ligero: boolean;
  locale: string;
  capturable?: boolean;
}) {
  const renderer = new THREE.WebGLRenderer({
    canvas: lienzo,
    antialias: false,
    alpha: false,
    powerPreference: "high-performance",
    preserveDrawingBuffer: capturable,
  });
  // Tope de 2; arranca en 1.5 (el HTML sigue nítido) y baja hasta 1 si el equipo no da.
  let pixelRatio = Math.min(window.devicePixelRatio || 1, 2, 1.5);
  renderer.setPixelRatio(pixelRatio);
  renderer.toneMapping = THREE.CustomToneMapping;
  renderer.setClearColor(0x0b1324, 1);

  const escena = new THREE.Scene();
  const camara = new THREE.PerspectiveCamera(FOV, 1, 0.1, 80);

  const pmrem = new THREE.PMREMGenerator(renderer);
  escena.environment = pmrem.fromScene(crearEstudio(), 0.02).texture;
  pmrem.dispose();

  const luzClave = new THREE.DirectionalLight(0xdfe8ff, 0.7);
  luzClave.position.set(3, 4, 6);
  const luzContra = new THREE.DirectionalLight(0x5369f2, 2.2);
  luzContra.position.set(-5, 2, -4);
  const luzJade = new THREE.DirectionalLight(0x71c7a4, 1.4);
  luzJade.position.set(5, -3, -3);
  escena.add(luzClave, luzContra, luzJade);

  const fondo = crearFondo({ ligero, pixelRatio });
  escena.add(fondo.fondo, fondo.polvo);

  const isotipo = crearIsotipo({ ligero });
  const nucleo = new THREE.Group();
  nucleo.add(isotipo.grupo);
  escena.add(nucleo);

  if (document.fonts) await document.fonts.ready;
  const piezas = dibujarPiezas(locale, ligero ? 1 : 1.25);
  const absorcion = crearAbsorcion({
    piezas,
    particulas: ligero ? 2200 : 8200,
    pixelRatio,
    anisotropia: renderer.capabilities.getMaxAnisotropy(),
  });
  escena.add(absorcion.grupo);

  const hilos = crearHilos(ligero ? 4 : 6);
  escena.add(hilos.grupo);

  const estallido = crearEstallido({ chispas: ligero ? 420 : 1400, pixelRatio });
  escena.add(estallido.grupo);

  // Destello al desplegarse el sistema en la entrada.
  const uDestello = { uR: { value: 0 }, uA: { value: 0 }, uColA: { value: new THREE.Color("#8fa2ff") }, uColB: { value: new THREE.Color("#71C7A4") } };
  const destello = new THREE.Mesh(
    new THREE.PlaneGeometry(1, 1),
    new THREE.ShaderMaterial({
      uniforms: uDestello,
      vertexShader: "varying vec2 vUv; void main(){ vUv = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }",
      fragmentShader: `
        uniform float uR; uniform float uA; uniform vec3 uColA; uniform vec3 uColB; varying vec2 vUv;
        void main() {
          vec2 q = vUv - 0.5;
          float r = length(q) * 2.0;
          float ang = atan(q.y, q.x);
          float anillo = exp(-pow((r - uR) / 0.01, 2.0)) + 0.3 * exp(-pow((r - uR * 0.88) / 0.05, 2.0));
          vec3 c = mix(uColA, uColB, 0.5 + 0.5 * sin(ang + 1.2));
          gl_FragColor = vec4(c * 3.2, anillo * uA * (1.0 - smoothstep(0.9, 1.0, r)));
        }`,
      transparent: true,
      depthWrite: false,
      depthTest: false,
      blending: THREE.AdditiveBlending,
    }),
  );
  destello.renderOrder = 5;
  destello.visible = false;
  escena.add(destello);

  const objetivo = new THREE.WebGLRenderTarget(1, 1, { type: THREE.HalfFloatType, samples: ligero || pixelRatio >= 1.5 ? 0 : 4 });
  const composer = new EffectComposer(renderer, objetivo);
  composer.addPass(new RenderPass(escena, camara));
  const bloomBase = ligero ? 0.45 : 0.7;
  const bloom = new UnrealBloomPass(new THREE.Vector2(1, 1), bloomBase, 0.6, 0.88);
  // El bloom es un resplandor suave: basta con un cuarto de resolución (un octavo en celular).
  const tamOriginal = bloom.setSize.bind(bloom);
  const divisor = ligero ? 4 : 2;
  bloom.setSize = (w: number, h: number) => tamOriginal(Math.max(2, w / divisor), Math.max(2, h / divisor));
  composer.addPass(bloom);
  composer.addPass(new OutputPass());

  // ── Medidas ─────────────────────────────────────────────────────────────────
  const tam = { w: 1, h: 1, aspecto: 1, dist: 11, vertical: 0 };
  const acomodo = piezas.map(() => ({ pos: new THREE.Vector3(), rot: new THREE.Euler(), escala: 1 }));
  let escalaNucleo = 1;

  function redimensionar() {
    const w = lienzo.clientWidth || window.innerWidth;
    const h = lienzo.clientHeight || window.innerHeight;
    tam.w = w;
    tam.h = h;
    tam.aspecto = w / h;
    tam.vertical = 1 - clamp((tam.aspecto - 0.62) / (1.15 - 0.62));
    const tanMedio = Math.tan(THREE.MathUtils.degToRad(FOV / 2));
    tam.dist = Math.max(11, mezcla(9.4, 4.5, tam.vertical) / 2 / (tanMedio * tam.aspecto));
    camara.aspect = tam.aspecto;
    camara.updateProjectionMatrix();
    renderer.setPixelRatio(pixelRatio);
    renderer.setSize(w, h, false);
    composer.setPixelRatio(pixelRatio);
    composer.setSize(w, h);
    fondo.uniformes.uAspecto.value = tam.aspecto;
    const abrir = clamp(tam.aspecto / 1.6, 0.78, 1.15);
    acomodo.forEach((a, i) => {
      const H = HORIZONTAL[i];
      const V = VERTICAL[i];
      a.pos.set(mezcla(H.pos[0] * abrir, V.pos[0], tam.vertical), mezcla(H.pos[1], V.pos[1], tam.vertical), mezcla(H.pos[2], V.pos[2], tam.vertical));
      a.rot.set(mezcla(H.rot[0], V.rot[0], tam.vertical), mezcla(H.rot[1], V.rot[1], tam.vertical), mezcla(H.rot[2], V.rot[2], tam.vertical));
      a.escala = mezcla(1, 0.94, tam.vertical);
    });
    escalaNucleo = mezcla(1, 0.88, tam.vertical);
  }
  redimensionar();

  // ── Proyecciones ────────────────────────────────────────────────────────────
  const v = new THREE.Vector3();
  const dir = new THREE.Vector3();
  function aPantalla(punto: THREE.Vector3) {
    v.copy(punto).project(camara);
    return { x: (v.x * 0.5 + 0.5) * tam.w, y: (-v.y * 0.5 + 0.5) * tam.h };
  }
  function aMundo(x: number, y: number, z: number, destino: THREE.Vector3) {
    v.set((x / tam.w) * 2 - 1, -(y / tam.h) * 2 + 1, 0.5).unproject(camara);
    dir.copy(v).sub(camara.position).normalize();
    return destino.copy(camara.position).addScaledVector(dir, (z - camara.position.z) / dir.z);
  }
  function unidadesPorPixel(z: number) {
    return (2 * (camara.position.z - z) * Math.tan(THREE.MathUtils.degToRad(FOV / 2))) / tam.h;
  }

  // ── Cuadro ──────────────────────────────────────────────────────────────────
  const centro = new THREE.Vector3();
  const destino = new THREE.Vector3();
  const esquina = new THREE.Vector3();
  const etiquetas: Etiqueta[] = piezas.map(() => ({ x: 0, y: 0, opacidad: 0, listo: false }));

  function actualizar(e: EstadoMotor) {
    const { t } = e;
    const p = e.enEntrada ? e.entrada : 1;
    const respira = 0.5 + 0.5 * Math.sin(t * 1.5);

    // Cámara: en la entrada se acerca y gira un poco; después queda de frente.
    const giro = e.enEntrada ? Math.sin(Math.PI * tramo(p, 0.16, 0.72)) * 0.1 * (1 - tam.vertical * 0.6) : 0;
    const cerca = mezcla(1.07, 1, salida(tramo(p, 0, 0.2))) * mezcla(1, 0.95, suave(tramo(p, 0.45, 0.7)));
    const d = tam.dist * cerca;
    camara.position.set(Math.sin(giro) * d + Math.sin(t * 0.11) * 0.06, Math.sin(t * 0.09) * 0.05 + giro * 0.6, Math.cos(giro) * d);
    camara.lookAt(0, 0, 0);
    camara.updateMatrixWorld();

    let absorbido = 0;
    let pulso = 0;
    const absorciones = piezas.map((_, i) => {
      const [a0, a1] = ventanaAbsorcion(i);
      const k = tramo(p, a0, a1);
      absorbido += k / piezas.length;
      pulso += campana(p, a1 - 0.035, a1 + 0.02);
      return k;
    });

    // ── Núcleo
    const u = tramo(p, 0.7, 0.775);
    const apertura = e.enEntrada ? Math.sin(Math.PI * u) : 0;
    const vuelta = entradaSalida(u);
    const giroAbs = entradaSalida(tramo(p, 0.45, 0.7));
    const k = e.cierre;
    const pum = Math.exp(-Math.pow((k - 0.17) / 0.12, 2));

    let rotX: number;
    let rotY: number;
    let rotZ: number;
    let escala: number;
    if (e.enEntrada) {
      const va = entradaSalida(tramo(p, 0.748, 0.85));
      rotY = Math.sin(t * 0.32) * 0.3 + Math.sin(p * Math.PI) * 0.25 + giroAbs * Math.PI * 2 - apertura * 0.35;
      rotX = -0.12 + Math.sin(t * 0.47) * 0.05 + apertura * 0.3;
      rotZ = Math.sin(t * 0.21) * 0.04 - vuelta * Math.PI * 2;
      escala = escalaNucleo * (1 + 0.06 * absorbido + 0.22 * apertura);
      centro.set(0, Math.sin(t * 0.7) * 0.05, 0);
      if (e.panel && va > 0) {
        const anchoPx = e.panel.w * (tam.vertical > 0.5 ? 0.6 : 0.4);
        const sy = tam.vertical > 0.5 ? e.panel.cy : e.panel.cy - e.panel.h / 2 - anchoPx * 0.06;
        aMundo(e.panel.cx, sy, Z_DETRAS, destino);
        const escFinal = (anchoPx * unidadesPorPixel(Z_DETRAS)) / ANCHO_ISOTIPO;
        centro.lerp(destino, va);
        escala = mezcla(escala, escFinal * (1 + 0.04 * Math.sin(t * 1.5)), va);
        rotY = mezcla(rotY - giroAbs * Math.PI * 2, 0.22 + Math.sin(t * 0.32) * 0.2, va);
        rotX = mezcla(rotX, -0.1 + Math.sin(t * 0.47) * 0.04, va);
        rotZ = mezcla(rotZ, -Math.PI * 2 + Math.sin(t * 0.21) * 0.04, va);
      }
    } else {
      // Hilo conductor: el núcleo va a la ancla del capítulo que se está leyendo.
      aMundo(e.ancla.x, e.ancla.y, Z_DETRAS, centro);
      escala = (e.ancla.tam * unidadesPorPixel(Z_DETRAS)) / ANCHO_ISOTIPO;
      rotY = 0.22 + Math.sin(t * 0.32) * 0.2 + entradaSalida(tramo(k, 0.02, 0.4)) * Math.PI * 2;
      rotX = -0.1 + Math.sin(t * 0.47) * 0.04;
      rotZ = Math.sin(t * 0.21) * 0.04;
      escala *= 1 + 0.16 * pum;
    }
    nucleo.position.copy(centro);
    nucleo.rotation.set(rotX, rotY, rotZ);
    nucleo.scale.setScalar(escala);
    isotipo.abrir(e.enEntrada ? apertura : 0.55 * campana(k, 0.04, 0.42));
    isotipo.tiempo(t);
    isotipo.luz(0.95 + 0.25 * respira + absorbido * 0.55 * (e.enEntrada ? 1 : 0) + pulso * 0.35 + apertura * 0.6 + pum * 0.7 + k * 0.25);
    escena.environmentRotation.set(0.2, t * 0.12, 0);

    // Fondo
    fondo.uniformes.uTiempo.value = t;
    fondo.uniformes.uNucleo.value = 0.35 + 0.25 * respira + (e.enEntrada ? absorbido * 0.8 + apertura * 0.7 : 0.3) + pum * 1.0 + k * 0.7;
    fondo.uniformes.uFinal.value = salida(tramo(k, 0.05, 0.6));
    const cp = aPantalla(centro);
    fondo.uniformes.uCentro.value.set(cp.x / tam.w, 1 - cp.y / tam.h);

    // Destello del despliegue (entrada)
    const kd = tramo(p, 0.708, 0.78);
    destello.visible = e.enEntrada && kd > 0 && kd < 1;
    if (destello.visible) {
      destello.position.set(0, 0, 0.5);
      destello.quaternion.copy(camara.quaternion);
      destello.scale.setScalar(mezcla(7.5, 13, tam.vertical));
      uDestello.uR.value = mezcla(0.08, 0.95, salida(kd));
      uDestello.uA.value = 0.45 * (1 - kd) * Math.min(1, kd * 8);
    }

    // Piezas (solo mientras la entrada está en pantalla)
    if (e.enEntrada && p > 0.18 && p < 0.72) {
      piezas.forEach((pieza, i) => {
        const it = absorcion.items[i];
        const base = acomodo[i];
        const [e0, e1] = ventanaEntrada(i);
        const ent = salidaExpo(tramo(p, e0, e1));
        const [a0] = ventanaAbsorcion(i);
        const plano = it.plano;
        plano.position.copy(base.pos);
        plano.position.x += base.pos.x * 0.55 * (1 - ent);
        plano.position.y += base.pos.y * 0.35 * (1 - ent) + Math.sin(t * 0.6 + i * 1.7) * 0.06;
        plano.position.z += -6 * (1 - ent);
        plano.position.x += Math.cos(t * 0.45 + i) * 0.03;
        plano.position.lerp(centro, suave(tramo(p, a0 - 0.07, a0 + 0.03)) * 0.1);
        plano.rotation.set(
          base.rot.x + Math.sin(t * 0.4 + i) * 0.035 + (1 - ent) * 0.35,
          base.rot.y + Math.cos(t * 0.35 + i * 2) * 0.045 - (1 - ent) * Math.sign(base.pos.x || 1) * 0.5,
          base.rot.z,
        );
        plano.scale.setScalar(base.escala * mezcla(0.82, 1, ent));
        absorcion.actualizar(i, ent, absorciones[i], centro);

        const et = etiquetas[i];
        et.opacidad = tramo(p, a0 - 0.04, a0 - 0.008) * (1 - tramo(p, a0 + 0.062, a0 + 0.088));
        if (et.opacidad > 0) {
          esquina.set(-pieza.ancho / 2 + 0.02, pieza.alto / 2 + 0.06, 0).applyMatrix4(plano.matrixWorld);
          const s = aPantalla(esquina);
          et.x = s.x;
          et.y = clamp(s.y - 6, 150, tam.h - 20);
          et.listo = absorciones[i] > 0.32;
        }
      });
    } else {
      absorcion.ocultar();
      for (const et of etiquetas) et.opacidad = 0;
    }

    // Hilos de luz hacia los capítulos
    if (!e.enEntrada && e.hilos.length) {
      hilos.actualizar(e.hilos, centro, cp, aMundo, unidadesPorPixel(centro.z - 0.25) * (ligero ? 2.4 : 2.2), t);
    } else {
      hilos.ocultar();
    }

    estallido.actualizar(e.enEntrada ? 0 : k, t, centro, escala * ANCHO_ISOTIPO * 1.05, camara);

    bloom.strength = bloomBase + (e.enEntrada ? absorbido * 0.15 + apertura * 0.25 : 0) + pum * 0.4 + k * 0.1;
    return etiquetas;
  }

  async function compilar() {
    actualizar({ t: 0, entrada: 0, enEntrada: true, panel: null, ancla: { x: 0, y: 0, tam: 100 }, hilos: [], cierre: 0 });
    // Forzar la compilación de todo lo que aparece después (piezas, partículas, hilos, estallido).
    absorcion.items.forEach((it) => (it.plano.visible = it.puntos.visible = it.estelas.visible = true));
    destello.visible = true;
    estallido.grupo.visible = true;
    hilos.grupo.children.forEach((m) => (m.visible = true));
    await renderer.compileAsync(escena, camara);
    composer.render();
  }

  return {
    actualizar,
    compilar,
    redimensionar,
    render: () => composer.render(),
    info: () => ({ particulas: absorcion.total, pixelRatio }),
    /** Baja la resolución si el equipo no aguanta (mínimo 1); al final apaga el bloom. */
    bajarCalidad() {
      if (pixelRatio > 1) {
        pixelRatio = Math.max(1, pixelRatio - 0.25);
        redimensionar();
        return true;
      }
      if (bloom.enabled) {
        bloom.enabled = false;
        return true;
      }
      return false;
    },
    destruir() {
      composer.dispose();
      renderer.dispose();
      escena.traverse((o) => {
        const m = o as THREE.Mesh;
        m.geometry?.dispose();
        const mat = m.material as THREE.Material | THREE.Material[] | undefined;
        if (Array.isArray(mat)) mat.forEach((x) => x.dispose());
        else mat?.dispose();
      });
    },
  };
}
