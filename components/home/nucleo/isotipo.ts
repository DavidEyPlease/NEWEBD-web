/*
 * Isotipo NEWEBD en 3D: los trazos «cinta-frontal» y «cinta-posterior» del
 * SVG del kit Cobalto y jade (public/brand/isotipo.svg), extruidos con bisel,
 * en vidrio iluminado por dentro (cobalto → jade).
 */

import * as THREE from "three";
import { SVGLoader } from "three/examples/jsm/loaders/SVGLoader.js";

/** Trazos del kit (viewBox 19 19 234 182). Si cambia la marca, cambiar aquí y en public/brand/isotipo.svg. */
const TRAZO_POSTERIOR =
  "M 20.5 87.8 L 142 154 L 137 162.2 L 85.1 193.5 C 56.4 210.9 20.5 190.5 20.5 156.1 Z M 129 61.8 L 185.8 26.4 C 214.4 8.5 251.8 28.8 251.8 62.7 V 131.7 Z";
const TRAZO_FRONTAL =
  "M 20.5 63 C 20.5 29.4 57.7 8.6 86.4 25.9 L 251.8 128.2 V 157.4 C 251.8 190.7 215.7 210.4 187.2 193.1 L 20.5 89.6 Z";

const CENTRO = { x: 136, y: 110 };
export const ESCALA_SVG = 0.0102;
/** Ancho del isotipo en unidades de mundo con escala 1. */
export const ANCHO_ISOTIPO = 234 * ESCALA_SVG;

type Degradado = { a: [number, number]; b: [number, number]; paradas: [number, string][] };

const FRONTAL: Degradado = {
  a: [42, 37],
  b: [236, 194],
  paradas: [
    [0, "#5369f2"],
    [0.31, "#3b8bdd"],
    [0.71, "#249f9b"],
    [1, "#71c7a4"],
  ],
};
const POSTERIOR: Degradado = {
  a: [-44, 146],
  b: [294, 135],
  paradas: [
    [0, "#3f438e"],
    [0.22, "#334da1"],
    [0.72, "#29677d"],
    [1, "#37877a"],
  ],
};

const BLANCO = new THREE.Color(1, 1, 1);

function aMundo(x: number, y: number) {
  return new THREE.Vector2((x - CENTRO.x) * ESCALA_SVG, -(y - CENTRO.y) * ESCALA_SVG);
}

function limpiar(puntos: THREE.Vector2[]) {
  const salida: THREE.Vector2[] = [];
  for (const p of puntos) {
    const q = aMundo(p.x, p.y);
    if (!salida.length || salida[salida.length - 1].distanceTo(q) > 1e-5) salida.push(q);
  }
  if (salida.length > 2 && salida[0].distanceTo(salida[salida.length - 1]) < 1e-5) salida.pop();
  return salida;
}

function formasDe(d: string) {
  const datos = new SVGLoader().parse(`<svg xmlns="http://www.w3.org/2000/svg"><path d="${d}"/></svg>`);
  return datos.paths.flatMap((path) =>
    SVGLoader.createShapes(path).map((forma) => {
      const { shape, holes } = forma.extractPoints(32);
      const s = new THREE.Shape(limpiar(shape));
      s.holes = holes.map((h) => new THREE.Path(limpiar(h)));
      return s;
    }),
  );
}

function colorEn(paradas: [number, THREE.Color][], t: number, destino: THREE.Color) {
  for (let i = 0; i < paradas.length - 1; i++) {
    const [t0, c0] = paradas[i];
    const [t1, c1] = paradas[i + 1];
    if (t <= t1 || i === paradas.length - 2) return destino.copy(c0).lerp(c1, THREE.MathUtils.clamp((t - t0) / (t1 - t0), 0, 1));
  }
  return destino;
}

/** Color por vértice según el degradado del SVG: `color` (tinte del vidrio) y `aGlow` (luz interior). */
function colorear(geo: THREE.BufferGeometry, degradado: Degradado, aclarar: number) {
  const paradas = degradado.paradas.map(([t, hex]) => [t, new THREE.Color(hex)] as [number, THREE.Color]);
  const [ax, ay] = degradado.a;
  const [bx, by] = degradado.b;
  const dx = bx - ax;
  const dy = by - ay;
  const l2 = dx * dx + dy * dy;
  const pos = geo.attributes.position;
  const tinte = new Float32Array(pos.count * 3);
  const luz = new Float32Array(pos.count * 3);
  const c = new THREE.Color();
  for (let i = 0; i < pos.count; i++) {
    const x = pos.getX(i) / ESCALA_SVG + CENTRO.x;
    const y = -pos.getY(i) / ESCALA_SVG + CENTRO.y;
    colorEn(paradas, THREE.MathUtils.clamp(((x - ax) * dx + (y - ay) * dy) / l2, 0, 1), c);
    luz.set([c.r, c.g, c.b], i * 3);
    c.lerp(BLANCO, aclarar);
    tinte.set([c.r, c.g, c.b], i * 3);
  }
  geo.setAttribute("color", new THREE.BufferAttribute(tinte, 3));
  geo.setAttribute("aGlow", new THREE.BufferAttribute(luz, 3));
}

/** Máscara suave de la forma (trazo desenfocado): luz interior más fuerte al centro de la cinta. */
function mascaraDe(d: string) {
  const k = 2;
  const c = document.createElement("canvas");
  c.width = 234 * k;
  c.height = 182 * k;
  const ctx = c.getContext("2d") as CanvasRenderingContext2D;
  ctx.scale(k, k);
  ctx.translate(-19, -19);
  ctx.filter = "blur(13px)";
  ctx.fillStyle = "#fff";
  ctx.fill(new Path2D(d));
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.NoColorSpace;
  return tex;
}

type Uniformes = { uLuz: { value: number }; uTiempo: { value: number } };

function materialVidrio(u: Uniformes, iridiscencia: number, mascara: THREE.Texture, ligero: boolean) {
  const m = new THREE.MeshPhysicalMaterial({
    vertexColors: true,
    color: 0xffffff,
    metalness: 0,
    roughness: 0.15,
    transmission: 1,
    thickness: 0.8,
    ior: 1.48,
    dispersion: ligero ? 0 : 0.4,
    attenuationColor: new THREE.Color("#c9d6ff"),
    attenuationDistance: 3,
    clearcoat: 1,
    clearcoatRoughness: 0.05,
    iridescence: ligero ? 0 : iridiscencia,
    iridescenceIOR: 1.32,
    iridescenceThicknessRange: [140, 460],
    specularIntensity: 1,
    envMapIntensity: 0.7,
  });
  m.onBeforeCompile = (shader) => {
    shader.uniforms.uLuz = u.uLuz;
    shader.uniforms.uTiempo = u.uTiempo;
    shader.uniforms.uMascara = { value: mascara };
    shader.vertexShader = shader.vertexShader
      .replace("#include <common>", "#include <common>\nattribute vec3 aGlow;\nvarying vec3 vGlow;\nvarying vec2 vPlano;")
      .replace("#include <color_vertex>", "#include <color_vertex>\nvGlow = aGlow;\nvPlano = position.xy;");
    shader.fragmentShader = shader.fragmentShader
      .replace(
        "#include <common>",
        "#include <common>\nuniform float uLuz;\nuniform float uTiempo;\nuniform sampler2D uMascara;\nvarying vec3 vGlow;\nvarying vec2 vPlano;",
      )
      .replace(
        "#include <emissivemap_fragment>",
        `#include <emissivemap_fragment>
        vec2 svg = vec2(vPlano.x / ${ESCALA_SVG.toFixed(4)} + ${CENTRO.x.toFixed(1)}, -vPlano.y / ${ESCALA_SVG.toFixed(4)} + ${CENTRO.y.toFixed(1)});
        float interior = texture2D(uMascara, vec2((svg.x - 19.0) / 234.0, 1.0 - (svg.y - 19.0) / 182.0)).r;
        float onda = 0.5 + 0.5 * sin(dot(vPlano, vec2(0.85, -0.53)) * 2.6 - uTiempo * 1.4);
        float bordeN = 1.0 - abs(dot(normalize(normal), normalize(vViewPosition)));
        totalEmissiveRadiance += vGlow * uLuz * (0.06 + pow(interior, 1.8) * (1.25 + 0.6 * pow(onda, 3.0)) + 2.0 * pow(bordeN, 2.0));`,
      );
  };
  m.customProgramCacheKey = () => `vidrio-newebd-${ligero ? "l" : "c"}`;
  return m;
}

function centroide(forma: THREE.Shape) {
  const pts = forma.getPoints();
  const c = new THREE.Vector2();
  pts.forEach((p) => c.add(p));
  return c.divideScalar(pts.length);
}

function reducir(forma: THREE.Shape, k: number) {
  const c = centroide(forma);
  return new THREE.Shape(forma.getPoints().map((p) => p.clone().sub(c).multiplyScalar(k).add(c)));
}

export type Isotipo = ReturnType<typeof crearIsotipo>;

export function crearIsotipo({ ligero }: { ligero: boolean }) {
  const u: Uniformes = { uLuz: { value: 0.6 }, uTiempo: { value: 0 } };
  const extrusion: THREE.ExtrudeGeometryOptions = {
    depth: 0.12,
    bevelEnabled: true,
    bevelThickness: 0.06,
    bevelSize: 0.04,
    bevelSegments: ligero ? 4 : 8,
    curveSegments: 1,
  };
  const grupo = new THREE.Group();
  const filamentos: THREE.Mesh<THREE.BufferGeometry, THREE.MeshBasicMaterial>[] = [];
  const mascaraFrontal = mascaraDe(TRAZO_FRONTAL);
  const mascaraPosterior = mascaraDe(TRAZO_POSTERIOR);

  function capa(forma: THREE.Shape, degradado: Degradado, z: number, aclarar: number, luzInterior: number, irid: number, mascara: THREE.Texture) {
    const geo = new THREE.ExtrudeGeometry(forma, extrusion);
    geo.translate(0, 0, -(extrusion.depth as number) / 2);
    colorear(geo, degradado, aclarar);
    const malla = new THREE.Mesh(geo, materialVidrio(u, irid, mascara, ligero));
    malla.position.z = z;
    malla.userData.zBase = z;
    grupo.add(malla);
    if (!luzInterior) return malla;

    // Filamento emisivo: la «luz de adentro» que se ve refractada a través del vidrio.
    const geoF = new THREE.ExtrudeGeometry(reducir(forma, 0.55), { depth: 0.02, bevelEnabled: false, curveSegments: 1 });
    geoF.translate(0, 0, -0.01);
    colorear(geoF, degradado, 0);
    geoF.setAttribute("color", geoF.attributes.aGlow);
    const matF = new THREE.MeshBasicMaterial({ vertexColors: true, color: new THREE.Color().setScalar(luzInterior) });
    matF.userData.base = luzInterior;
    // Pulsos que recorren la cinta en diagonal: la energía «fluye» por dentro.
    matF.onBeforeCompile = (shader) => {
      shader.uniforms.uTiempo = u.uTiempo;
      shader.vertexShader = shader.vertexShader
        .replace("#include <common>", "#include <common>\nvarying vec2 vPlano;")
        .replace("#include <begin_vertex>", "#include <begin_vertex>\nvPlano = position.xy;");
      shader.fragmentShader = shader.fragmentShader
        .replace("#include <common>", "#include <common>\nuniform float uTiempo;\nvarying vec2 vPlano;")
        .replace(
          "#include <color_fragment>",
          `#include <color_fragment>
          float onda = 0.5 + 0.5 * sin(dot(vPlano, vec2(0.85, -0.53)) * 2.6 - uTiempo * 1.4);
          diffuseColor.rgb *= 0.72 + 0.7 * pow(onda, 4.0);`,
        );
    };
    matF.customProgramCacheKey = () => "filamento-newebd";
    const fil = new THREE.Mesh(geoF, matF);
    malla.add(fil);
    filamentos.push(fil);
    return malla;
  }

  const frontal = capa(formasDe(TRAZO_FRONTAL)[0], FRONTAL, 0.15, 0.22, 1.25, 0.45, mascaraFrontal);
  frontal.renderOrder = 2;
  const posteriores = formasDe(TRAZO_POSTERIOR)
    .map((f) => ({ f, cx: centroide(f).x }))
    .sort((a, b) => a.cx - b.cx)
    .map(({ f }) => capa(f, POSTERIOR, -0.15, 0.12, 0, 0.3, mascaraPosterior));

  return {
    grupo,
    /** Intensidad de la luz interior (respira con el tiempo y crece al absorber). */
    luz(valor: number) {
      u.uLuz.value = valor * 0.42;
      for (const f of filamentos) f.material.color.setScalar((f.material.userData.base as number) * valor);
    },
    tiempo(t: number) {
      u.uTiempo.value = t;
    },
    /** Separa las capas: 0 = cinta cerrada, 1 = abierta. */
    abrir(s: number) {
      frontal.position.set(0, 0, frontal.userData.zBase + s * 0.6);
      frontal.rotation.z = s * 0.1;
      posteriores[0].position.set(-s * 0.5, -s * 0.16, posteriores[0].userData.zBase - s * 0.55);
      posteriores[0].rotation.z = -s * 0.14;
      posteriores[1].position.set(s * 0.5, s * 0.16, posteriores[1].userData.zBase - s * 0.55);
      posteriores[1].rotation.z = -s * 0.14;
    },
  };
}
