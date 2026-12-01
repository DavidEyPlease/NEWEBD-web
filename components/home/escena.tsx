"use client";

import type { ReactNode } from "react";
import { motion, useTransform, type MotionValue } from "framer-motion";

/*
 * Ilustración del recorrido, en SVG: ciudad de noche y oficina. Estilizada,
 * en Cobalto y jade sobre azul tinta: volúmenes simples, líneas finas que
 * brillan y luces. Todo es decorativo (aria-hidden); el texto vive fuera.
 * Coordenadas en un lienzo de 1600 × 1000 que cubre la vista (slice).
 */

const ANCHO = 1600;
const ALTO = 1000;

/** Generador pseudoaleatorio fijo: la ciudad sale igual en el servidor y en el navegador. */
function azar(semilla: number) {
  let s = semilla;
  return () => {
    s = (s * 1664525 + 1013904223) % 4294967296;
    return s / 4294967296;
  };
}

type Edificio = { x: number; w: number; h: number; capa: 0 | 1 | 2 };
type Ventana = { x: number; y: number; w: number; h: number; grupo: number; tono: number };

/** La ventana encendida a la que entra la cámara (centro, en el lienzo). */
export const VENTANA = { x: 1018, y: 531 };

const EDIFICIOS: Edificio[] = (() => {
  const r = azar(7);
  const lista: Edificio[] = [];
  for (const capa of [0, 1, 2] as const) {
    let x = -40 + capa * 23;
    while (x < ANCHO + 40) {
      const w = 70 + Math.round(r() * (capa === 2 ? 120 : 90));
      const h = capa === 0 ? 260 + r() * 240 : capa === 1 ? 200 + r() * 260 : 150 + r() * 230;
      // Hueco para el edificio protagonista (capa 2, al centro-derecha).
      if (!(capa === 2 && x + w > 860 && x < 1180)) lista.push({ x, w, h: Math.round(h), capa });
      x += w + (capa === 0 ? 6 : 18 + Math.round(r() * 30));
    }
  }
  return lista;
})();

const VENTANAS: Ventana[] = (() => {
  const r = azar(11);
  const lista: Ventana[] = [];
  for (const e of EDIFICIOS) {
    if (e.capa === 0) continue;
    const cols = Math.max(2, Math.floor((e.w - 16) / 22));
    const filas = Math.floor((e.h - 30) / 30);
    for (let c = 0; c < cols; c++) {
      for (let f = 0; f < filas; f++) {
        if (r() < 0.35) continue;
        lista.push({
          x: e.x + 10 + c * 22,
          y: ALTO - e.h + 18 + f * 30,
          w: 11,
          h: 15,
          grupo: Math.floor(r() * 6),
          tono: Math.floor(r() * 3),
        });
      }
    }
  }
  return lista;
})();

/** Ventanas del edificio protagonista (5 × 14); la [2, 4] es la encendida. */
const PROTAGONISTA = Array.from({ length: 14 * 5 }, (_, i) => ({
  c: i % 5,
  f: Math.floor(i / 5),
}));

const ESTRELLAS = (() => {
  const r = azar(3);
  return Array.from({ length: 34 }, () => ({
    x: Math.round(r() * ANCHO),
    y: Math.round(r() * 420),
    r: 0.7 + r() * 1.1,
    o: 0.25 + r() * 0.5,
  }));
})();

const TONOS_VENTANA = ["rgb(83 105 242)", "rgb(59 139 221)", "rgb(113 199 164)"];

/** Grupo de 6 tandas de ventanas que se encienden con el progreso (cierre). */
function Tanda({
  grupo,
  encendido,
}: {
  grupo: number;
  encendido: MotionValue<number>;
}) {
  const opacity = useTransform(encendido, [grupo / 6, grupo / 6 + 0.12], [0, 1]);
  return (
    <motion.g style={{ opacity }}>
      {VENTANAS.filter((v) => v.grupo === grupo).map((v) => (
        <rect key={`${v.x}-${v.y}`} x={v.x} y={v.y} width={v.w} height={v.h} rx={1.5} fill={TONOS_VENTANA[v.tono]} opacity={0.55} />
      ))}
    </motion.g>
  );
}

/**
 * Ciudad de noche con una ventana encendida. `zoom` acerca la cámara a esa
 * ventana; `encendido` (0–1) va prendiendo el resto de las ventanas.
 */
export function Ciudad({
  zoom,
  encendido,
  movil = false,
  className,
}: {
  zoom?: MotionValue<number>;
  encendido?: MotionValue<number>;
  /** En el teléfono el encuadre se centra en el edificio de la ventana. */
  movil?: boolean;
  className?: string;
}) {
  return (
    <svg
      aria-hidden
      viewBox={movil ? `560 0 900 ${ALTO}` : `0 0 ${ANCHO} ${ALTO}`}
      preserveAspectRatio="xMidYMid slice"
      className={className}
    >
      <defs>
        <linearGradient id="nw-cielo" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#060b17" />
          <stop offset="0.65" stopColor="#0b1324" />
          <stop offset="1" stopColor="#111c31" />
        </linearGradient>
        <linearGradient id="nw-borde" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor="#5369f2" />
          <stop offset="1" stopColor="#71c7a4" />
        </linearGradient>
        <linearGradient id="nw-ventana" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor="#a1e6c5" />
          <stop offset="1" stopColor="#8195ff" />
        </linearGradient>
        <radialGradient id="nw-resplandor">
          <stop offset="0" stopColor="rgb(113 199 164 / 0.55)" />
          <stop offset="0.45" stopColor="rgb(83 105 242 / 0.18)" />
          <stop offset="1" stopColor="rgb(83 105 242 / 0)" />
        </radialGradient>
        <linearGradient id="nw-suelo" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="rgb(83 105 242 / 0.22)" />
          <stop offset="1" stopColor="rgb(11 19 36 / 0)" />
        </linearGradient>
      </defs>

      <motion.g style={zoom ? { scale: zoom, originX: VENTANA.x / ANCHO, originY: VENTANA.y / ALTO } : undefined}>
        {/* Marco completo: fija la caja del grupo para que el origen del zoom sea exacto. */}
        <rect width={ANCHO} height={ALTO} fill="url(#nw-cielo)" />
        {ESTRELLAS.map((e) => (
          <circle key={`${e.x}-${e.y}`} cx={e.x} cy={e.y} r={e.r} fill="#f2f6fc" opacity={e.o} />
        ))}

        {/* Tres capas de edificios: más lejos, más oscuro. */}
        {[0, 1, 2].map((capa) => (
          <g key={capa}>
            {EDIFICIOS.filter((e) => e.capa === capa).map((e) => (
              <rect
                key={`${capa}-${e.x}`}
                x={e.x}
                y={ALTO - e.h}
                width={e.w}
                height={e.h}
                fill={["#0d1628", "#111c31", "#152138"][capa]}
                stroke={capa === 2 ? "rgb(83 105 242 / 0.28)" : "rgb(112 131 155 / 0.12)"}
                strokeWidth={1}
              />
            ))}
          </g>
        ))}

        {/* Ventanas apagadas (o casi). */}
        <g>
          {VENTANAS.map((v) => (
            <rect key={`a-${v.x}-${v.y}`} x={v.x} y={v.y} width={v.w} height={v.h} rx={1.5} fill="#1b2a43" opacity={0.7} />
          ))}
        </g>
        {encendido && [0, 1, 2, 3, 4, 5].map((g) => <Tanda key={g} grupo={g} encendido={encendido} />)}

        {/* Edificio protagonista, con orillas que brillan. */}
        <g>
          <rect x={880} y={290} width={276} height={710} fill="#17243c" />
          <rect x={880} y={290} width={276} height={710} fill="none" stroke="url(#nw-borde)" strokeWidth={6} opacity={0.12} />
          <rect x={880} y={290} width={276} height={710} fill="none" stroke="url(#nw-borde)" strokeWidth={1.4} opacity={0.75} />
          <line x1={1018} y1={290} x2={1018} y2={236} stroke="#70839b" strokeWidth={1.4} />
          <circle className="nw-pulse" cx={1018} cy={232} r={3.5} fill="#71c7a4" />
          {PROTAGONISTA.map(({ c, f }) => {
            const encendida = c === 2 && f === 4;
            return (
              <rect
                key={`${c}-${f}`}
                x={902 + c * 50}
                y={316 + f * 48}
                width={32}
                height={30}
                rx={2}
                fill={encendida ? "url(#nw-ventana)" : "#0f1a2d"}
                stroke={encendida ? "none" : "rgb(112 131 155 / 0.18)"}
              />
            );
          })}
          <circle cx={VENTANA.x} cy={VENTANA.y} r={120} fill="url(#nw-resplandor)" />
        </g>

        {/* Suelo con reflejo y línea de horizonte. */}
        <rect y={958} width={ANCHO} height={42} fill="url(#nw-suelo)" />
        <line x1={0} y1={958} x2={ANCHO} y2={958} stroke="url(#nw-borde)" strokeWidth={1} opacity={0.55} />
      </motion.g>
    </svg>
  );
}

/** Centro del monitor de la oficina, en el lienzo. */
export const MONITOR = { x: 800, y: 412 };

/* La oficina se dibuja más grande que el lienzo: en el teléfono se ve completa
 * (encuadre «meet») y las orillas siguen siendo muro y escritorio. */
const OFICINA = { x: -1000, y: -1000, w: 3600, h: 3000 };

/**
 * Oficina vista desde la ventana: escritorio, monitor con un Excel, papeles y
 * el celular que no deja de vibrar. `zoom` acerca la cámara al monitor.
 */
export function Oficina({
  zoom,
  movil = false,
  className,
  extra,
}: {
  zoom?: MotionValue<number>;
  movil?: boolean;
  className?: string;
  extra?: ReactNode;
}) {
  return (
    <svg
      aria-hidden
      viewBox={movil ? "470 180 900 840" : `0 0 ${ANCHO} ${ALTO}`}
      preserveAspectRatio={movil ? "xMidYMid meet" : "xMidYMid slice"}
      overflow="visible"
      className={className}
    >
      <defs>
        <linearGradient id="nw-muro" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#0a1222" />
          <stop offset="1" stopColor="#121d33" />
        </linearGradient>
        <linearGradient id="nw-mesa" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#16233b" />
          <stop offset="1" stopColor="#0b1324" />
        </linearGradient>
        <linearGradient id="nw-filo" x1="0" y1="0" x2="1" y2="0">
          <stop offset="0" stopColor="rgb(83 105 242 / 0)" />
          <stop offset="0.25" stopColor="#5369f2" />
          <stop offset="0.75" stopColor="#71c7a4" />
          <stop offset="1" stopColor="rgb(113 199 164 / 0)" />
        </linearGradient>
        <linearGradient id="nw-pantalla" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor="#13213a" />
          <stop offset="1" stopColor="#0e1830" />
        </linearGradient>
        <linearGradient id="nw-cono" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="rgb(113 199 164 / 0.28)" />
          <stop offset="1" stopColor="rgb(113 199 164 / 0)" />
        </linearGradient>
        <radialGradient id="nw-brillo-pantalla">
          <stop offset="0" stopColor="rgb(59 139 221 / 0.35)" />
          <stop offset="1" stopColor="rgb(59 139 221 / 0)" />
        </radialGradient>
      </defs>

      <motion.g
        style={
          zoom
            ? { scale: zoom, originX: (MONITOR.x - OFICINA.x) / OFICINA.w, originY: (MONITOR.y - OFICINA.y) / OFICINA.h }
            : undefined
        }
      >
        <rect x={OFICINA.x} y={OFICINA.y} width={OFICINA.w} height={OFICINA.h} fill="#0a1222" />
        <rect width={ANCHO} height={ALTO} fill="url(#nw-muro)" />

        {/* La ventana por la que entramos: la ciudad sigue afuera. */}
        <g opacity={0.9}>
          <rect x={110} y={110} width={430} height={400} rx={6} fill="#070d1a" stroke="#33445b" strokeWidth={2} />
          {[0, 1, 2, 3, 4, 5, 6].map((i) => (
            <rect key={i} x={130 + i * 58} y={300 - (i % 3) * 50} width={42} height={210 + (i % 3) * 50} fill="#111c31" />
          ))}
          {[0, 1, 2, 3, 4, 5, 6, 7, 8].map((i) => (
            <rect key={`v${i}`} x={140 + (i * 47) % 380} y={330 + ((i * 31) % 140)} width={6} height={8} fill={TONOS_VENTANA[i % 3]} opacity={0.6} />
          ))}
          <line x1={325} y1={110} x2={325} y2={510} stroke="#33445b" strokeWidth={2} />
          <line x1={110} y1={310} x2={540} y2={310} stroke="#33445b" strokeWidth={2} />
        </g>

        {/* Lámpara de escritorio con su cono de luz. */}
        <polygon points="1300,330 1360,330 1500,690 1160,690" fill="url(#nw-cono)" />
        <path d="M1330 690 L1330 420 L1290 330" stroke="#70839b" strokeWidth={4} fill="none" strokeLinecap="round" />
        <rect x={1268} y={312} width={84} height={22} rx={8} fill="#1b2a43" stroke="#70839b" strokeWidth={1.5} />

        {/* Escritorio. */}
        <polygon points="110,690 1490,690 2600,2000 -1000,2000" fill="url(#nw-mesa)" />
        <line x1={110} y1={690} x2={1490} y2={690} stroke="url(#nw-filo)" strokeWidth={6} opacity={0.18} />
        <line x1={110} y1={690} x2={1490} y2={690} stroke="url(#nw-filo)" strokeWidth={1.6} />

        {/* Monitor. */}
        <circle cx={MONITOR.x} cy={MONITOR.y} r={360} fill="url(#nw-brillo-pantalla)" />
        <path d="M770 586 L830 586 L852 668 L748 668 Z" fill="#16233a" stroke="#33445b" />
        <rect x={700} y={664} width={200} height={14} rx={7} fill="#1b2a43" />
        <rect x={536} y={244} width={528} height={344} rx={20} fill="#0a111f" stroke="#33445b" strokeWidth={2} />
        <rect x={552} y={260} width={496} height={306} rx={10} fill="url(#nw-pantalla)" />
        {/* Excel en miniatura. */}
        <rect x={552} y={260} width={496} height={26} rx={10} fill="#1b2a43" />
        {[0, 1, 2, 3, 4, 5, 6, 7, 8].map((f) => (
          <line key={`f${f}`} x1={564} y1={302 + f * 29} x2={1036} y2={302 + f * 29} stroke="rgb(112 131 155 / 0.35)" />
        ))}
        {[0, 1, 2, 3, 4].map((c) => (
          <line key={`c${c}`} x1={640 + c * 90} y1={292} x2={640 + c * 90} y2={556} stroke="rgb(112 131 155 / 0.3)" />
        ))}
        <rect x={642} y={334} width={88} height={26} fill="rgb(83 105 242 / 0.35)" />
        <rect x={642} y={392} width={88} height={26} fill="rgb(83 105 242 / 0.35)" />
        <rect x={822} y={421} width={88} height={26} fill="rgb(251 113 133 / 0.35)" />
        <rect x={912} y={479} width={88} height={26} fill="rgb(251 113 133 / 0.25)" />

        {/* Teclado y ratón. */}
        <rect x={622} y={722} width={356} height={42} rx={9} fill="#16233a" stroke="#33445b" />
        {Array.from({ length: 30 }, (_, i) => (
          <rect key={i} x={636 + (i % 15) * 22.5} y={732 + Math.floor(i / 15) * 14} width={16} height={9} rx={2} fill="#22324d" />
        ))}
        <rect x={1010} y={728} width={42} height={58} rx={20} fill="#16233a" stroke="#33445b" />

        {/* Facturas en papel y notas. */}
        <g>
          <rect x={250} y={712} width={190} height={130} rx={4} fill="#c9d4e0" transform="rotate(-9 345 777)" opacity={0.85} />
          <rect x={268} y={726} width={190} height={130} rx={4} fill="#dde5ee" transform="rotate(4 363 791)" />
          {[0, 1, 2, 3, 4].map((i) => (
            <rect key={i} x={288} y={748 + i * 16} width={i === 0 ? 90 : 140 - i * 12} height={5} rx={2} fill="#8a9bb0" transform="rotate(4 363 791)" />
          ))}
          <rect x={470} y={758} width={56} height={56} rx={3} fill="#71c7a4" opacity={0.85} transform="rotate(-6 498 786)" />
          <rect x={430} y={700} width={48} height={48} rx={3} fill="#8195ff" opacity={0.8} transform="rotate(8 454 724)" />
        </g>

        {/* Taza. */}
        <rect x={1090} y={700} width={52} height={62} rx={10} fill="#1b2a43" stroke="#33445b" />
        <path d="M1142 716 q22 0 22 18 q0 18 -22 18" stroke="#33445b" strokeWidth={5} fill="none" />

        {/* Celular que vibra con los mensajes. */}
        <g className="nw-vibra">
          <rect x={1196} y={744} width={104} height={186} rx={18} fill="#0a111f" stroke="#70839b" strokeWidth={2} transform="rotate(-12 1248 837)" />
          <rect x={1206} y={758} width={84} height={150} rx={10} fill="#13213a" transform="rotate(-12 1248 837)" />
          <circle cx={1246} cy={818} r={18} fill="rgb(113 199 164 / 0.35)" transform="rotate(-12 1248 837)" />
        </g>

        {extra}
      </motion.g>
    </svg>
  );
}
