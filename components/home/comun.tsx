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

/** Degradado de las pestañas seleccionadas (diseño aprobado). */
export const GRAD_PESTANA = "linear-gradient(90deg,#ff24b8,#bd41e0,#6d88ff)";

/** Degradados de las cifras grandes, en orden. */
export const GRAD_CIFRAS = [
  "linear-gradient(90deg,#ff24b8,#bd41e0)",
  "linear-gradient(90deg,#bd41e0,#6d88ff)",
  "linear-gradient(90deg,#6d88ff,#6cbde7)",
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
        "relative w-full overflow-hidden bg-background",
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
  return <p className={cn("text-xs text-[#9b93b8]", className)}>{t("ejemplo")}</p>;
}

/** Punto de color; con `pulso` late como en el diseño. */
export function Punto({
  color,
  pulso = false,
  className,
}: {
  color: string;
  pulso?: boolean;
  className?: string;
}) {
  return (
    <span
      aria-hidden
      className={cn("inline-block size-2 flex-none rounded-full", pulso && "nw-pulse", className)}
      style={{ background: color }}
    />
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
          ? "border-transparent text-white"
          : "border-border-strong bg-foreground/[0.04] text-foreground-muted hover:text-foreground",
      )}
      style={activa ? { backgroundImage: GRAD_PESTANA } : undefined}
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
