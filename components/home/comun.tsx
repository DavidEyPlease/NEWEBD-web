"use client";

import {
  useRef,
  useState,
  useSyncExternalStore,
  type CSSProperties,
  type KeyboardEvent,
  type ReactNode,
} from "react";
import {
  useMotionValue,
  useMotionValueEvent,
  useScroll,
  useTransform,
  type MotionValue,
} from "framer-motion";
import { useTranslations } from "next-intl";

import { Narrador } from "@/components/efectos/sistema";
import { cn } from "@/lib/utils";

/*
 * Piezas comunes del recorrido del home (2026-11-30): una sola toma de cámara
 * continua donde el scroll mueve la escena. Cada tramo es un «acto»: un
 * contenedor alto con una vista fija (sticky) que avanza con el scroll y luego
 * suelta. El scroll es nativo: no se bloquea la rueda ni el trackpad, se puede
 * subir y bajar a cualquier velocidad. Solo se anima transform y opacity.
 */

/**
 * Colores de la marca Cobalto y jade para estilos en línea (puntos, barras,
 * íconos). Salen del tema (app/cobalto-jade.css): no repetir HEX aquí.
 * Los cuatro de la cinta van de cobalto a jade; `cobaltoClaro` y `enlace` son
 * los tonos de acción y enlace que se leen sobre el azul tinta.
 */
export const MARCA = {
  cobalto: "var(--color-brand-cobalt)",
  azul: "var(--color-brand-azure)",
  turquesa: "var(--color-brand-teal)",
  jade: "var(--color-brand-jade)",
  cobaltoClaro: "var(--color-action)",
  enlace: "var(--color-link)",
} as const;

/** Degradado completo de la cinta, horizontal (barras de avance y franjas). */
export const GRAD_MARCA = `linear-gradient(90deg, ${MARCA.cobalto}, ${MARCA.azul} 31%, ${MARCA.turquesa} 71%, ${MARCA.jade})`;

/** Degradados de las cifras grandes, en orden (de cobalto a jade, legibles sobre el azul tinta). */
export const GRAD_CIFRAS = [
  `linear-gradient(90deg, ${MARCA.cobaltoClaro}, ${MARCA.azul})`,
  `linear-gradient(90deg, ${MARCA.azul}, ${MARCA.turquesa})`,
  `linear-gradient(90deg, ${MARCA.turquesa}, ${MARCA.jade})`,
];

/**
 * Un acto del recorrido. `alto` y `altoMovil` son el largo del tramo en svh
 * (lo que se scrollea mientras la vista queda fija es eso menos una pantalla).
 * Con «reducir movimiento» no hay tramo largo ni vista fija: se ve quieto en
 * `quieto` (0–1), legible y completo.
 */
export function Acto({
  id,
  alto,
  altoMovil = alto,
  quieto = 1,
  className,
  vista,
  children,
}: {
  id: string;
  alto: number;
  altoMovil?: number;
  quieto?: number;
  className?: string;
  /** Clases de la vista fija. */
  vista?: string;
  children: (progreso: MotionValue<number>, reducido: boolean) => ReactNode;
}) {
  const ref = useRef<HTMLElement>(null);
  const reducido = useMenosMovimiento();
  const { scrollYProgress } = useScroll({ target: ref, offset: ["start start", "end end"] });
  // Derivado en JavaScript a propósito: si no, Framer «acelera» algunas
  // animaciones con líneas de tiempo nativas del navegador que, dentro de una
  // vista sticky, calculan mal el avance (la ciudad no se iba).
  const avance = useTransform(scrollYProgress, (v) => v);
  const fijo = useMotionValue(quieto);
  const progreso = reducido ? fijo : avance;

  return (
    <section
      ref={ref}
      id={id}
      className={cn("relative", !reducido && "h-[var(--alto-movil)] sm:h-[var(--alto)]", className)}
      style={{ "--alto": `${alto}svh`, "--alto-movil": `${altoMovil}svh` } as CSSProperties}
    >
      <div
        className={cn(
          "isolate w-full overflow-hidden bg-background",
          reducido ? "relative min-h-svh py-24" : "sticky top-0 h-svh",
          vista,
        )}
      >
        {children(progreso, reducido)}
      </div>
    </section>
  );
}

/**
 * En qué tramo va el progreso: con cortes [0.2, 0.5] devuelve 0, 1 o 2.
 * Solo cambia de estado al cruzar un corte (no en cada píxel de scroll).
 */
export function useTramo(progreso: MotionValue<number>, cortes: number[]) {
  const calcular = (v: number) => cortes.filter((c) => v >= c).length;
  const [estado, setEstado] = useState(() => ({ fuente: progreso, tramo: calcular(progreso.get()) }));
  // Si cambia la fuente (p. ej. «reducir movimiento» la vuelve fija), se recalcula.
  if (estado.fuente !== progreso) setEstado({ fuente: progreso, tramo: calcular(progreso.get()) });
  useMotionValueEvent(progreso, "change", (v) => {
    const t = calcular(v);
    if (t !== estado.tramo) setEstado({ fuente: progreso, tramo: t });
  });
  return estado.fuente === progreso ? estado.tramo : calcular(progreso.get());
}

/**
 * Lleva el scroll al punto `f` (0–1) de un acto. Para pestañas y botones que
 * eligen un momento de la escena: la escena la sigue mandando el scroll.
 */
export function irAlActo(id: string, f: number) {
  const el = document.getElementById(id);
  if (!el) return;
  const tope = el.getBoundingClientRect().top + window.scrollY;
  const recorrido = Math.max(0, el.offsetHeight - window.innerHeight);
  const reducido = window.matchMedia(QUERY_REDUCIDO).matches;
  window.scrollTo({ top: tope + recorrido * f, behavior: reducido ? "auto" : "smooth" });
}

/** Narrador arriba de la vista de un acto, bajo el encabezado. */
export function NarradorActo({ texto, className }: { texto: string; className?: string }) {
  return (
    <div
      className={cn(
        "pointer-events-none absolute inset-x-4 top-[78px] z-20 flex justify-center sm:top-24",
        className,
      )}
    >
      <Narrador texto={texto} className="pointer-events-auto" />
    </div>
  );
}

/** Leyenda obligatoria en cada demo. */
export function DatosDeEjemplo({ className }: { className?: string }) {
  const t = useTranslations("home");
  return <p className={cn("text-xs text-foreground-subtle", className)}>{t("ejemplo")}</p>;
}

/** Punto de color; con `pulso` late como en el diseño y suelta una onda suave («en vivo»). */
export function Punto({
  color,
  pulso = false,
  className,
}: {
  color: string;
  pulso?: boolean;
  className?: string;
}) {
  if (!pulso) {
    return (
      <span
        aria-hidden
        className={cn("inline-block size-2 flex-none rounded-full", className)}
        style={{ background: color }}
      />
    );
  }
  return (
    <span aria-hidden className={cn("relative inline-flex size-2 flex-none", className)}>
      <span className="nw-onda" style={{ background: color }} />
      <span className="nw-pulse relative inline-block size-2 rounded-full" style={{ background: color }} />
    </span>
  );
}

/** Pestaña redonda (demo y casos). */
export function Pestana({
  activa,
  onClick,
  controla,
  children,
}: {
  activa: boolean;
  onClick: () => void;
  controla: string;
  children: ReactNode;
}) {
  return (
    <button
      type="button"
      role="tab"
      aria-selected={activa}
      aria-controls={controla}
      tabIndex={activa ? 0 : -1}
      onClick={onClick}
      className={cn(
        "min-h-11 cursor-pointer rounded-full border px-5 text-sm font-semibold transition-colors",
        activa
          ? "border-transparent bg-action text-on-action hover:bg-action-hover"
          : "border-border-strong bg-foreground/[0.04] text-foreground-muted hover:text-foreground",
      )}
    >
      {children}
    </button>
  );
}

/**
 * Flechas, Inicio y Fin para moverse entre pestañas (patrón ARIA de tabs).
 * Detiene el evento para que las flechas no muevan también la página.
 */
export function teclasDePestanas(
  e: KeyboardEvent<HTMLElement>,
  total: number,
  actual: number,
  elegir: (i: number) => void,
  vertical = false,
) {
  const siguiente = vertical ? ["ArrowDown", "ArrowRight"] : ["ArrowRight"];
  const anterior = vertical ? ["ArrowUp", "ArrowLeft"] : ["ArrowLeft"];
  let i: number | null = null;
  if (siguiente.includes(e.key)) i = (actual + 1) % total;
  else if (anterior.includes(e.key)) i = (actual - 1 + total) % total;
  else if (e.key === "Home") i = 0;
  else if (e.key === "End") i = total - 1;
  if (i === null) return;
  e.preventDefault();
  e.stopPropagation();
  elegir(i);
  e.currentTarget.querySelectorAll<HTMLElement>('[role="tab"]')[i]?.focus();
}

const QUERY_REDUCIDO = "(prefers-reduced-motion: reduce)";

function suscribirReducido(onChange: () => void) {
  const mql = window.matchMedia(QUERY_REDUCIDO);
  mql.addEventListener("change", onChange);
  return () => mql.removeEventListener("change", onChange);
}

/** «Reducir movimiento» del sistema. En el servidor es false (sin desajustes al hidratar). */
export function useMenosMovimiento() {
  return useSyncExternalStore(
    suscribirReducido,
    () => window.matchMedia(QUERY_REDUCIDO).matches,
    () => false,
  );
}

const QUERY_MOVIL = "(max-width: 639px)";

function suscribirMovil(onChange: () => void) {
  const mql = window.matchMedia(QUERY_MOVIL);
  mql.addEventListener("change", onChange);
  return () => mql.removeEventListener("change", onChange);
}

/** Pantalla de teléfono (menos de 640 px). Las escenas usan otro encuadre y menos capas. */
export function useEsMovil() {
  return useSyncExternalStore(
    suscribirMovil,
    () => window.matchMedia(QUERY_MOVIL).matches,
    () => false,
  );
}
