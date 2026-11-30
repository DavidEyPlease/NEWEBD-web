"use client";

import { useEffect, useRef, useState, useSyncExternalStore } from "react";
import { useInView } from "framer-motion";
import { useTranslations } from "next-intl";

import { cn } from "@/lib/utils";

/*
 * La web como un sistema que trabaja frente a ti y NEWEBD lo narra
 * (dirección de David, 2026-11-30). Elegante, sin «hacker de película».
 * Las frases son datos de ejemplo y viven en messages/*.json.
 */

const QUERY_REDUCIDO = "(prefers-reduced-motion: reduce)";

function suscribirReducido(onChange: () => void) {
  const mql = window.matchMedia(QUERY_REDUCIDO);
  mql.addEventListener("change", onChange);
  return () => mql.removeEventListener("change", onChange);
}

/** «Reducir movimiento» del sistema (false en el servidor). */
function useReducido() {
  return useSyncExternalStore(
    suscribirReducido,
    () => window.matchMedia(QUERY_REDUCIDO).matches,
    () => false,
  );
}

/**
 * «NEWEBD ›» escribiendo en vivo lo práctico de lo que pasa en pantalla.
 * El texto completo va para lectores de pantalla; lo que se escribe, oculto.
 * No mueve el diseño: el espacio del texto completo se reserva desde el inicio.
 */
export function Narrador({
  texto,
  className,
  estado = true,
}: {
  texto: string;
  className?: string;
  /** Muestra el chip «IA activa · sincronizado» a la derecha (desde sm). */
  estado?: boolean;
}) {
  const t = useTranslations("narrador");
  const ref = useRef<HTMLParagraphElement>(null);
  const visible = useInView(ref, { amount: 0.6 });
  const reducido = useReducido();
  const [p, setP] = useState({ texto: "", n: 0 });

  useEffect(() => {
    if (!visible || reducido) return;
    const id = window.setInterval(() => {
      setP((prev) => {
        const base = prev.texto === texto ? prev : { texto, n: 0 };
        return base.n >= texto.length ? base : { texto, n: base.n + 1 };
      });
    }, 24);
    return () => window.clearInterval(id);
  }, [texto, visible, reducido]);

  const n = reducido ? texto.length : p.texto === texto ? p.n : 0;
  const escribiendo = n < texto.length;

  return (
    <p
      ref={ref}
      className={cn(
        "inline-flex max-w-full items-start gap-2 rounded-[14px] border border-border bg-ink-950/75 px-3 py-1.5 text-left font-mono text-[11.5px] leading-[18px] text-foreground-muted shadow-[0_0_28px_-10px_rgb(113_199_164/0.45)] sm:items-center sm:rounded-full",
        className,
      )}
    >
      <span className="flex-none font-semibold text-accent">NEWEBD ›</span>
      <span className="sr-only">{texto}</span>
      <span aria-hidden className="grid min-w-0">
        <span className="invisible col-start-1 row-start-1">{texto}</span>
        <span className="col-start-1 row-start-1">
          {texto.slice(0, n)}
          <span
            className={cn(
              "ml-0.5 inline-block h-[12px] w-[6px] translate-y-[2px] bg-accent/80",
              !escribiendo && "nw-caret",
            )}
          />
        </span>
      </span>
      {estado && (
        <span
          aria-hidden
          className="ml-1 hidden flex-none items-center gap-1.5 border-l border-border pl-2.5 text-foreground-subtle sm:inline-flex"
        >
          <span className="relative inline-flex size-1.5">
            <span className="nw-onda bg-accent" />
            <span className="relative inline-block size-1.5 rounded-full bg-accent" />
          </span>
          {t("iaActiva")}
        </span>
      )}
    </p>
  );
}

/** Cambia los dígitos que aún no se fijan por otros al azar (solo desde el temporizador, nunca al pintar). */
function revolver(valor: string, f: number) {
  const total = valor.replace(/\D/g, "").length;
  let i = 0;
  return valor.replace(/\d/g, (d) => {
    i += 1;
    // Cada dígito se fija en orden, de izquierda a derecha.
    return f >= i / (total + 1) + 0.25 ? d : String(Math.floor(Math.random() * 10));
  });
}

/**
 * Cifra que se «decodifica»: cada dígito pasa rápido por otros antes de
 * fijarse, cada vez que entra en pantalla. Sin movimiento, se ve fija.
 */
export function Decodifica({ valor }: { valor: string }) {
  const ref = useRef<HTMLSpanElement>(null);
  const visible = useInView(ref, { amount: 0.6 });
  const reducido = useReducido();
  const [e, setE] = useState({ valor, texto: valor });

  useEffect(() => {
    if (!visible || reducido || !/\d/.test(valor)) return;
    let paso = 0;
    const pasos = 18;
    const id = window.setInterval(() => {
      paso += 1;
      setE({ valor, texto: paso >= pasos ? valor : revolver(valor, paso / pasos) });
      if (paso >= pasos) window.clearInterval(id);
    }, 50);
    return () => window.clearInterval(id);
  }, [visible, reducido, valor]);

  return (
    <span ref={ref}>
      <span className="sr-only">{valor}</span>
      <span aria-hidden>{e.valor === valor ? e.texto : valor}</span>
    </span>
  );
}
