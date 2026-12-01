"use client";

import { useSyncExternalStore } from "react";
import { useTranslations } from "next-intl";

import { cn } from "@/lib/utils";

/*
 * Piezas comunes del home (colores de marca para estilos en línea, leyenda de
 * datos de ejemplo, punto «en vivo» y las preferencias del dispositivo). El
 * scroll es nativo: no se bloquea la rueda ni el trackpad.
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
