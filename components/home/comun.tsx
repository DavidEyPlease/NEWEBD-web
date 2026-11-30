"use client";

import type { KeyboardEvent, ReactNode, Ref } from "react";
import { useSyncExternalStore } from "react";
import { useTranslations } from "next-intl";

import { cn } from "@/lib/utils";

/**
 * Cada sección del home se pinta de dos formas:
 *  - "slide": pantalla completa dentro del scroll por slides (escritorio).
 *  - "apilado": una sección más del scroll normal (teléfono, tableta,
 *    laptops con poca altura y «reducir movimiento»).
 */
export type Modo = "slide" | "apilado";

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

type SeccionProps = {
  id: string;
  modo: Modo;
  /** Línea fina arriba, solo en el modo apilado. */
  borde?: boolean;
  className?: string;
  children: ReactNode;
  ref?: Ref<HTMLElement>;
};

export function Seccion({ id, modo, borde = true, className, children, ref }: SeccionProps) {
  return (
    <section
      ref={ref}
      id={id}
      className={cn(
        // isolate: las luces de escenario (-z-10) quedan sobre el fondo y bajo el contenido.
        "relative isolate w-full overflow-hidden bg-background",
        modo === "slide"
          ? "flex h-full flex-col justify-center pt-20 pb-8"
          : cn("scroll-mt-16", borde && "border-t border-border"),
        className,
      )}
    >
      {children}
    </section>
  );
}

/** Contenedor de cada sección. En slides deja aire a la derecha para los puntos de navegación. */
export function Contenedor({
  modo,
  className,
  children,
}: {
  modo: Modo;
  className?: string;
  children: ReactNode;
}) {
  return (
    <div
      className={cn(
        "relative mx-auto w-full max-w-7xl",
        modo === "slide" ? "px-16" : "px-6 sm:px-8",
        className,
      )}
    >
      {children}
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
 * Detiene el evento para que el scroll por slides no lo tome como «siguiente».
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

const sinSuscripcion = () => () => {};

/** false en el servidor y al hidratar; true ya en el navegador. */
export function useEnNavegador() {
  return useSyncExternalStore(
    sinSuscripcion,
    () => true,
    () => false,
  );
}
