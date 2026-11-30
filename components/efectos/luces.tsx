"use client";

import { useRef, type CSSProperties, type ReactNode } from "react";
import { useInView } from "framer-motion";

import { cn } from "@/lib/utils";

/*
 * Luces de escenario de la marca Cobalto y jade (2026-11-30).
 *
 * David tomó como referencia el cierre del home («¿Tu operación vive en
 * Excel?»): resplandor de color, profundidad y brillo, sin saturar. Esto lo
 * lleva al resto de las pantallas. Reglas:
 *  - Todo es ambiental y automático: nada sigue al mouse (David lo rechazó).
 *  - Solo se anima transform y opacity, sin filtros de desenfoque: las
 *    auroras son degradados radiales y los reflectores, cónicos.
 *  - Fuera de pantalla se pausa; con «reducir movimiento» queda quieto
 *    (las reglas viven en app/globals.css, sección «Luces de escenario»).
 *  - Va detrás del contenido: la sección que lo contiene lleva `isolate` y
 *    el escenario `-z-10`.
 */

/** Los cuatro tonos de la cinta, en RGB para poder darles transparencia. */
const TONO = {
  cobalto: "83 105 242",
  azul: "59 139 221",
  turquesa: "36 159 155",
  jade: "113 199 164",
  blanco: "242 246 252",
} as const;

type Tono = keyof typeof TONO;

type Aurora = {
  tono: Tono;
  /** Posición y ancho, en % de la sección (el alto sale del ancho: es un círculo). */
  x: string;
  y: string;
  ancho: string;
  /** Intensidad en el centro (0–1). */
  fuerza: number;
  mov: "a" | "b" | "c";
  /** Segundos de cada ida (va y viene). */
  dura: number;
  retraso?: number;
  /** En el teléfono sobra: se oculta para no cargar capas. */
  soloEscritorio?: boolean;
};

type Haz = {
  tono: Tono;
  /** Dónde nace el haz, en % del ancho (arriba de la sección). */
  x: string;
  fuerza: number;
  mov: "izq" | "der" | "centro";
  dura: number;
  retraso?: number;
  soloEscritorio?: boolean;
};

/** Destello: [x %, y %, tono, segundos de ciclo, retraso, solo escritorio]. */
type Destello = [number, number, Tono, number, number, boolean?];

type Escena = {
  auroras: Aurora[];
  haces: Haz[];
  destellos: Destello[];
  /** Retícula sutil y hacia dónde se desvanece. */
  reticula?: "arriba" | "centro";
  /** Oscurece las orillas para dar profundidad. */
  vineta?: boolean;
};

/* Cada pantalla tiene su propia composición para que no se repitan. */
const ESCENAS = {
  /* Inicio: dos haces que se cruzan desde las esquinas de arriba. */
  inicio: {
    auroras: [
      { tono: "azul", x: "6%", y: "-38%", ancho: "64%", fuerza: 0.42, mov: "a", dura: 26 },
      { tono: "cobalto", x: "60%", y: "-14%", ancho: "50%", fuerza: 0.36, mov: "b", dura: 31, retraso: -6 },
      { tono: "jade", x: "-16%", y: "52%", ancho: "52%", fuerza: 0.26, mov: "c", dura: 34, retraso: -12 },
    ],
    haces: [
      { tono: "cobalto", x: "16%", fuerza: 0.2, mov: "izq", dura: 18 },
      { tono: "jade", x: "84%", fuerza: 0.14, mov: "der", dura: 22, retraso: -7, soloEscritorio: true },
    ],
    destellos: [
      [12, 24, "blanco", 6, 0], [27, 72, "jade", 7, -2], [44, 12, "cobalto", 8, -4], [57, 86, "blanco", 6.5, -1],
      [73, 30, "jade", 7.5, -3, true], [89, 64, "blanco", 6, -5, true], [36, 46, "cobalto", 9, -6, true], [83, 10, "blanco", 7, -2.5, true],
    ],
    reticula: "arriba",
    vineta: true,
  },
  /* Demo: un reflector central sobre el título y luz que sube desde abajo. */
  demo: {
    auroras: [
      { tono: "cobalto", x: "24%", y: "-46%", ancho: "54%", fuerza: 0.34, mov: "b", dura: 29 },
      { tono: "turquesa", x: "64%", y: "52%", ancho: "44%", fuerza: 0.22, mov: "a", dura: 33, retraso: -9 },
      { tono: "azul", x: "-12%", y: "40%", ancho: "38%", fuerza: 0.2, mov: "c", dura: 27, retraso: -4, soloEscritorio: true },
    ],
    haces: [{ tono: "azul", x: "50%", fuerza: 0.17, mov: "centro", dura: 16 }],
    destellos: [
      [8, 30, "blanco", 7, -1], [92, 22, "jade", 6.5, -3], [18, 84, "cobalto", 8, -5, true], [84, 78, "blanco", 7.5, -2, true],
      [64, 8, "jade", 6, -4, true],
    ],
    reticula: "centro",
    vineta: true,
  },
  /* Áreas: luz que entra desde la esquina derecha hacia el panel. */
  areas: {
    auroras: [
      { tono: "jade", x: "-14%", y: "4%", ancho: "48%", fuerza: 0.26, mov: "c", dura: 30 },
      { tono: "azul", x: "60%", y: "-30%", ancho: "50%", fuerza: 0.32, mov: "a", dura: 26, retraso: -8 },
    ],
    haces: [
      { tono: "cobalto", x: "88%", fuerza: 0.18, mov: "der", dura: 19 },
      { tono: "jade", x: "28%", fuerza: 0.1, mov: "centro", dura: 23, retraso: -10, soloEscritorio: true },
    ],
    destellos: [
      [6, 16, "jade", 7, -2], [48, 90, "blanco", 6, -4], [94, 46, "cobalto", 8, -1, true], [38, 6, "blanco", 7.5, -5, true],
    ],
    reticula: "arriba",
    vineta: true,
  },
  /* Casos: el caso al centro de dos reflectores, como en un escenario. */
  casos: {
    auroras: [
      { tono: "cobalto", x: "18%", y: "6%", ancho: "62%", fuerza: 0.3, mov: "a", dura: 30 },
      { tono: "jade", x: "66%", y: "56%", ancho: "38%", fuerza: 0.22, mov: "b", dura: 25, retraso: -7 },
    ],
    haces: [
      { tono: "azul", x: "6%", fuerza: 0.17, mov: "izq", dura: 17 },
      { tono: "jade", x: "94%", fuerza: 0.14, mov: "der", dura: 21, retraso: -6, soloEscritorio: true },
    ],
    destellos: [
      [10, 12, "blanco", 6.5, -1], [90, 10, "jade", 7, -3], [50, 94, "cobalto", 8, -5, true], [96, 70, "blanco", 6, -2, true],
    ],
    vineta: true,
  },
  /* Cómo trabajamos: una franja de luz turquesa a lo largo del recorrido. */
  como: {
    auroras: [
      { tono: "turquesa", x: "14%", y: "-6%", ancho: "72%", fuerza: 0.2, mov: "b", dura: 32 },
      { tono: "cobalto", x: "68%", y: "-40%", ancho: "40%", fuerza: 0.26, mov: "c", dura: 27, retraso: -5 },
      { tono: "jade", x: "-10%", y: "60%", ancho: "34%", fuerza: 0.18, mov: "a", dura: 29, retraso: -11, soloEscritorio: true },
    ],
    haces: [{ tono: "jade", x: "40%", fuerza: 0.13, mov: "centro", dura: 20 }],
    destellos: [
      [14, 30, "jade", 7, -2], [32, 76, "blanco", 6, -4], [68, 22, "blanco", 7.5, -1, true], [86, 80, "jade", 6.5, -3, true],
      [52, 10, "cobalto", 8, -6, true],
    ],
    reticula: "centro",
    vineta: true,
  },
  /* Por qué NEWEBD: luz desde la izquierda y jade abajo, bajo las cifras. */
  porQue: {
    auroras: [
      { tono: "azul", x: "-12%", y: "-34%", ancho: "52%", fuerza: 0.32, mov: "a", dura: 28 },
      { tono: "jade", x: "58%", y: "36%", ancho: "50%", fuerza: 0.22, mov: "c", dura: 33, retraso: -10 },
    ],
    haces: [
      { tono: "cobalto", x: "58%", fuerza: 0.16, mov: "der", dura: 18 },
      { tono: "azul", x: "10%", fuerza: 0.11, mov: "izq", dura: 24, retraso: -8, soloEscritorio: true },
    ],
    destellos: [
      [8, 70, "blanco", 6, -2], [36, 12, "jade", 7, -4], [72, 18, "blanco", 6.5, -1, true], [94, 88, "cobalto", 8, -5, true],
    ],
    vineta: true,
  },
  /* Cierre: ya tiene sus auroras (la referencia de David); solo destellos y un haz suave. */
  cierre: {
    auroras: [],
    haces: [{ tono: "azul", x: "50%", fuerza: 0.12, mov: "centro", dura: 21 }],
    destellos: [
      [20, 24, "blanco", 6, -1], [78, 18, "jade", 7, -3], [14, 70, "cobalto", 8, -5], [86, 66, "blanco", 6.5, -2, true],
      [34, 88, "jade", 7.5, -4, true], [64, 84, "blanco", 6, -6, true],
    ],
  },
  /* Contacto · canales. */
  contacto: {
    auroras: [
      { tono: "azul", x: "12%", y: "-40%", ancho: "56%", fuerza: 0.38, mov: "a", dura: 27 },
      { tono: "jade", x: "56%", y: "46%", ancho: "48%", fuerza: 0.26, mov: "b", dura: 31, retraso: -8 },
      { tono: "cobalto", x: "70%", y: "-22%", ancho: "34%", fuerza: 0.24, mov: "c", dura: 25, retraso: -4, soloEscritorio: true },
    ],
    haces: [
      { tono: "cobalto", x: "20%", fuerza: 0.18, mov: "izq", dura: 18 },
      { tono: "jade", x: "80%", fuerza: 0.13, mov: "der", dura: 22, retraso: -9, soloEscritorio: true },
    ],
    destellos: [
      [10, 20, "blanco", 6, -1], [88, 30, "jade", 7, -3], [22, 82, "cobalto", 8, -5], [70, 90, "blanco", 6.5, -2, true],
      [52, 8, "jade", 7.5, -4, true],
    ],
    reticula: "centro",
    vineta: true,
  },
  /* Contacto · formulario: luz cálida detrás de la tarjeta, sin distraer. */
  formulario: {
    auroras: [
      { tono: "azul", x: "22%", y: "4%", ancho: "56%", fuerza: 0.24, mov: "b", dura: 30 },
      { tono: "cobalto", x: "-14%", y: "56%", ancho: "40%", fuerza: 0.2, mov: "a", dura: 26, retraso: -7 },
      { tono: "jade", x: "74%", y: "-20%", ancho: "36%", fuerza: 0.18, mov: "c", dura: 29, retraso: -3, soloEscritorio: true },
    ],
    haces: [{ tono: "jade", x: "50%", fuerza: 0.1, mov: "centro", dura: 22 }],
    destellos: [[6, 40, "blanco", 7, -2], [94, 60, "jade", 6.5, -4], [80, 12, "cobalto", 8, -1, true]],
    vineta: true,
  },
  /* Contacto · listo: más destellos, de celebración discreta. */
  listo: {
    auroras: [
      { tono: "jade", x: "22%", y: "8%", ancho: "56%", fuerza: 0.3, mov: "a", dura: 26 },
      { tono: "cobalto", x: "64%", y: "-30%", ancho: "42%", fuerza: 0.26, mov: "b", dura: 30, retraso: -6 },
    ],
    haces: [
      { tono: "jade", x: "50%", fuerza: 0.14, mov: "centro", dura: 18 },
      { tono: "cobalto", x: "12%", fuerza: 0.1, mov: "izq", dura: 23, retraso: -5, soloEscritorio: true },
    ],
    destellos: [
      [14, 22, "jade", 5.5, -1], [84, 18, "blanco", 6, -3], [24, 78, "blanco", 6.5, -2], [74, 80, "jade", 5, -4],
      [50, 10, "cobalto", 7, -5, true], [8, 54, "blanco", 6, -6, true], [92, 50, "jade", 5.5, -0.5, true],
    ],
    vineta: true,
  },
  /* Encabezados de /servicios y /portafolio: lo mismo, más ligero. */
  pagina: {
    auroras: [
      { tono: "azul", x: "20%", y: "-52%", ancho: "60%", fuerza: 0.32, mov: "a", dura: 28 },
      { tono: "jade", x: "66%", y: "-18%", ancho: "34%", fuerza: 0.2, mov: "b", dura: 31, retraso: -9, soloEscritorio: true },
    ],
    haces: [{ tono: "cobalto", x: "50%", fuerza: 0.13, mov: "centro", dura: 20 }],
    destellos: [[18, 30, "blanco", 7, -2], [82, 40, "jade", 6.5, -4, true], [60, 14, "cobalto", 8, -1, true]],
    reticula: "arriba",
  },
  paginaJade: {
    auroras: [
      { tono: "jade", x: "22%", y: "-52%", ancho: "58%", fuerza: 0.26, mov: "b", dura: 29 },
      { tono: "cobalto", x: "-10%", y: "-24%", ancho: "36%", fuerza: 0.22, mov: "c", dura: 26, retraso: -7, soloEscritorio: true },
    ],
    haces: [{ tono: "azul", x: "50%", fuerza: 0.12, mov: "centro", dura: 21 }],
    destellos: [[14, 40, "jade", 7, -3], [84, 26, "blanco", 6.5, -1, true], [46, 12, "cobalto", 8, -5, true]],
    reticula: "arriba",
  },
} satisfies Record<string, Escena>;

export type VarianteEscenario = keyof typeof ESCENAS;

function rgba(tono: Tono, alfa: number) {
  return `rgb(${TONO[tono]} / ${Math.round(alfa * 1000) / 1000})`;
}

/** Fondo de una aurora: degradado radial con caída suave (sustituye al blur). */
function fondoAurora(tono: Tono, f: number) {
  return `radial-gradient(closest-side, ${rgba(tono, f)}, ${rgba(tono, f * 0.55)} 40%, ${rgba(tono, f * 0.18)} 70%, transparent)`;
}

/** Haz de reflector: sector cónico que nace arriba, al centro de la capa, y apunta hacia abajo. */
function fondoHaz(tono: Tono, f: number) {
  return `conic-gradient(from 162deg at 50% 0%, transparent 0deg, ${rgba(tono, 0)} 2deg, ${rgba(tono, f)} 18deg, ${rgba(tono, 0)} 34deg, transparent 36deg)`;
}

/**
 * Capa de luces de una pantalla. Va como primer hijo de una sección con
 * `relative isolate` (overflow oculto) y queda detrás del contenido.
 */
export function Escenario({
  variante,
  className,
}: {
  variante: VarianteEscenario;
  className?: string;
}) {
  const ref = useRef<HTMLDivElement>(null);
  const visible = useInView(ref, { margin: "160px" });
  const escena: Escena = ESCENAS[variante];

  return (
    <div
      ref={ref}
      aria-hidden
      data-pausa={visible ? undefined : ""}
      className={cn("pointer-events-none absolute inset-0 -z-10 overflow-hidden", className)}
    >
      {escena.auroras.map((a, i) => (
        <span
          key={`a${i}`}
          data-mov={a.mov}
          className={cn("nw-aurora", a.soloEscritorio && "max-sm:hidden")}
          style={{
            left: a.x,
            top: a.y,
            width: a.ancho,
            background: fondoAurora(a.tono, a.fuerza),
            animationDuration: `${a.dura}s`,
            animationDelay: `${a.retraso ?? 0}s`,
          }}
        />
      ))}

      {escena.reticula && (
        <span
          className={cn(
            "absolute inset-0 bg-grid opacity-30",
            escena.reticula === "arriba"
              ? "[mask-image:radial-gradient(ellipse_70%_55%_at_50%_0%,black,transparent)]"
              : "[mask-image:radial-gradient(ellipse_60%_55%_at_50%_50%,black,transparent)]",
          )}
        />
      )}

      {escena.haces.map((h, i) => (
        <span
          key={`h${i}`}
          data-mov={h.mov}
          className={cn("nw-haz", h.soloEscritorio && "max-sm:hidden")}
          style={{
            left: `calc(${h.x} - 60%)`,
            width: "120%",
            background: fondoHaz(h.tono, h.fuerza),
            animationDuration: `${h.dura}s`,
            animationDelay: `${h.retraso ?? 0}s`,
          }}
        />
      ))}

      {escena.destellos.map(([x, y, tono, dura, retraso, soloEscritorio], i) => (
        <span
          key={`d${i}`}
          className={cn("nw-destello", soloEscritorio && "max-sm:hidden")}
          style={{
            left: `${x}%`,
            top: `${y}%`,
            background: rgba(tono, 0.95),
            boxShadow: `0 0 10px 2px ${rgba(tono, 0.55)}`,
            animationDuration: `${dura}s`,
            animationDelay: `${retraso}s`,
          }}
        />
      ))}

      {escena.vineta && <span className="nw-vineta" />}
    </div>
  );
}

/**
 * Borde con luz que gira lento. Se pone como hijo de una tarjeta con
 * `relative` y esquinas redondas (hereda el radio). Con `alPasar` solo se
 * enciende al pasar el cursor o enfocar la tarjeta (que debe llevar `group`).
 */
export function AnilloLuz({ alPasar = false }: { alPasar?: boolean }) {
  const ref = useRef<HTMLSpanElement>(null);
  const visible = useInView(ref, { margin: "160px" });
  return (
    <span
      ref={ref}
      aria-hidden
      className="nw-anillo"
      data-al-pasar={alPasar ? "" : undefined}
      data-pausa={visible || alPasar ? undefined : ""}
    >
      <span />
    </span>
  );
}

/**
 * Halo que respira detrás de un botón principal o del isotipo. El hijo debe
 * llevar `relative` para quedar encima del halo.
 */
export function ConHalo({
  children,
  className,
  tamano = "-inset-3",
  tono = "cobalto",
}: {
  children: ReactNode;
  className?: string;
  /** Cuánto sobresale el halo (clase inset de Tailwind). */
  tamano?: string;
  tono?: "cobalto" | "jade";
}) {
  const color =
    tono === "jade"
      ? "radial-gradient(closest-side, rgb(113 199 164 / 0.55), rgb(36 159 155 / 0.22) 60%, transparent)"
      : "radial-gradient(closest-side, rgb(83 105 242 / 0.62), rgb(59 139 221 / 0.24) 60%, transparent)";
  return (
    <span className={cn("relative inline-flex", className)}>
      <span aria-hidden className={cn("nw-halo", tamano)} style={{ background: color }} />
      {children}
    </span>
  );
}

/**
 * Brillo que cruza un titular o una cifra en degradado. Va dentro del
 * elemento de texto, que debe llevar `relative`.
 */
export function Brillo({ retraso }: { retraso?: number }) {
  return (
    <span
      aria-hidden
      className="nw-brillo"
      style={retraso != null ? ({ "--retraso": `${retraso}s` } as CSSProperties) : undefined}
    />
  );
}

/** Esquinas en corchete, como el marco de una interfaz de sistema. Van dentro de una tarjeta con `relative`. */
export function Esquinas({ className }: { className?: string }) {
  const brazo = "absolute size-3.5 border-accent/55";
  return (
    <span aria-hidden className={cn("pointer-events-none absolute inset-2.5", className)}>
      <span className={cn(brazo, "top-0 left-0 rounded-tl-[5px] border-t border-l")} />
      <span className={cn(brazo, "top-0 right-0 rounded-tr-[5px] border-t border-r")} />
      <span className={cn(brazo, "bottom-0 left-0 rounded-bl-[5px] border-b border-l")} />
      <span className={cn(brazo, "right-0 bottom-0 rounded-br-[5px] border-r border-b")} />
    </span>
  );
}

/** Línea de escaneo que baja despacio por un panel (con `relative`). */
export function Escaneo() {
  return <span aria-hidden className="nw-escaneo" />;
}
