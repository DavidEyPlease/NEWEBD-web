"use client";

import { useRef } from "react";
import { useInView } from "framer-motion";
import { useTranslations } from "next-intl";

import { Escenario } from "@/components/efectos/luces";
import { Narrador } from "@/components/efectos/sistema";
import { useClock } from "@/lib/hooks/use-clock";
import { cn } from "@/lib/utils";

import { Contenedor, GRAD_MARCA, Seccion, useMenosMovimiento, type Modo } from "./comun";

/** Cada paso se ilumina 1.6 s (16 ticks), en secuencia. */
const PASO = 16;

export function HomeProceso({ modo }: { modo: Modo }) {
  const t = useTranslations("home.como");
  const tn = useTranslations("home.narrador");
  const ref = useRef<HTMLElement>(null);
  const visible = useInView(ref, { amount: 0.3 });
  const reducido = useMenosMovimiento();
  const reloj = useClock(visible && !reducido);
  const pasos = t.raw("pasos") as { titulo: string; texto: string }[];
  // Con «reducir movimiento» se ve el recorrido completo, sin secuencia.
  const actual = reducido ? pasos.length - 1 : Math.floor(reloj / PASO) % pasos.length;

  return (
    <Seccion
      id="como"
      modo={modo}
      ref={ref}
      className={modo === "apilado" ? "py-14 md:py-24" : undefined}
    >
      <Escenario variante="como" />
      <Contenedor modo={modo}>
        <h2 className="text-center text-[clamp(30px,3.6vw,48px)] leading-[1.1] font-semibold tracking-[-0.025em] text-balance">
          {t("title")}
        </h2>
        <div className="mt-5 flex justify-center">
          <Narrador texto={(tn.raw("como") as string[])[actual]} />
        </div>
        <div aria-hidden className="mt-6 h-[3px] overflow-hidden rounded-[3px] bg-foreground/10">
          <div
            className="h-full transition-[width] duration-700 ease-[cubic-bezier(.22,1,.36,1)]"
            style={{
              width: `${((actual + 1) / pasos.length) * 100}%`,
              background: GRAD_MARCA,
            }}
          />
        </div>
        <ol className="mt-6 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
          {pasos.map((p, i) => (
            <li
              key={p.titulo}
              aria-current={i === actual ? "step" : undefined}
              className={cn(
                "min-w-0 rounded-[18px] border p-[22px] transition-colors duration-500",
                i === actual
                  ? "border-accent/70 bg-accent/[0.08]"
                  : "border-border bg-foreground/[0.03]",
              )}
            >
              <span className="text-[13px] font-bold text-accent">
                {String(i + 1).padStart(2, "0")}
              </span>
              <h3 className="mt-2.5 text-xl font-semibold">{p.titulo}</h3>
              <p className="mt-1.5 text-sm text-foreground-muted">{p.texto}</p>
            </li>
          ))}
        </ol>
      </Contenedor>
    </Seccion>
  );
}
