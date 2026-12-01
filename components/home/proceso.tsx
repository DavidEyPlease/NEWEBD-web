"use client";

import { useRef, useState } from "react";
import { motion, useInView, useMotionValueEvent, useScroll, useTransform, type MotionValue } from "framer-motion";
import { useTranslations } from "next-intl";

import { Escenario, Esquinas } from "@/components/efectos/luces";
import { Narrador } from "@/components/efectos/sistema";
import { cn } from "@/lib/utils";

import { Acto, GRAD_MARCA, useEsMovil, useMenosMovimiento } from "./comun";

/*
 * Acto 8 · «Cómo trabajamos»: un camino de luz que la cámara recorre; los
 * cuatro pasos se encienden al pasar.
 */
type Paso = { titulo: string; texto: string };

const pasoDe = (v: number) => Math.min(3, Math.floor(v * 4));

export function ActoCamino() {
  const movil = useEsMovil();
  const reducido = useMenosMovimiento();
  if (movil || reducido) return <CaminoApilado reducido={reducido} />;
  return (
    <Acto id="como" alto={320} quieto={1}>
      {(p) => <CaminoFijo p={p} />}
    </Acto>
  );
}

function CaminoFijo({ p }: { p: MotionValue<number> }) {
  const t = useTranslations("home.como");
  const tn = useTranslations("home.narrador");
  const pasos = t.raw("pasos") as Paso[];
  const [actual, setActual] = useState(() => pasoDe(p.get()));
  useMotionValueEvent(p, "change", (v) => {
    const n = pasoDe(v);
    if (n !== actual) setActual(n);
  });
  // La cámara avanza por el camino: la pista se desliza y la luz la va llenando.
  const x = useTransform(p, [0, 1], ["9%", "-9%"]);

  return (
    <>
      <Escenario variante="como" />
      <div className="relative mx-auto flex h-full w-full max-w-7xl flex-col justify-center px-6 pt-20 pb-8 sm:px-8 lg:px-16">
        <h2 className="text-center text-[clamp(30px,3.6vw,48px)] leading-[1.1] font-semibold tracking-[-0.025em] text-balance">
          {t("title")}
        </h2>
        <div className="mt-5 flex justify-center">
          <Narrador texto={(tn.raw("como") as string[])[actual]} />
        </div>
        <motion.div className="mt-12" style={{ x }}>
          <div aria-hidden className="relative h-[3px] rounded-[3px] bg-foreground/10">
            <motion.div className="absolute inset-0 origin-left rounded-[3px]" style={{ scaleX: p, background: GRAD_MARCA }} />
            {pasos.map((paso, i) => (
              <span
                key={paso.titulo}
                className={cn(
                  "absolute top-1/2 size-3 -translate-x-1/2 -translate-y-1/2 rounded-full ring-4 ring-background transition-colors duration-500",
                  i <= actual ? "bg-accent shadow-[0_0_18px_4px_rgb(113_199_164/0.55)]" : "bg-foreground/25",
                )}
                style={{ left: `${(i + 0.5) * 25}%` }}
              />
            ))}
          </div>
          <ol className="mt-8 grid grid-cols-4 gap-5">
            {pasos.map((paso, i) => (
              <li key={paso.titulo} aria-current={i === actual ? "step" : undefined} className="min-w-0">
                <TarjetaPaso paso={paso} i={i} encendido={i <= actual} actual={i === actual} />
              </li>
            ))}
          </ol>
        </motion.div>
      </div>
    </>
  );
}

/** Teléfono y «reducir movimiento»: el camino en vertical; la luz baja con el scroll. */
function CaminoApilado({ reducido }: { reducido: boolean }) {
  const t = useTranslations("home.como");
  const pasos = t.raw("pasos") as Paso[];
  const lista = useRef<HTMLOListElement>(null);
  const { scrollYProgress } = useScroll({ target: lista, offset: ["start 0.75", "end 0.55"] });
  // Derivado en JavaScript: evita la «aceleración» nativa de Framer (ver comun.tsx).
  const luz = useTransform(scrollYProgress, (v) => v);
  return (
    <section id="como" className="relative isolate overflow-hidden bg-background py-16">
      <Escenario variante="como" />
      <div className="relative mx-auto w-full max-w-3xl px-5">
        <h2 className="text-[clamp(30px,8vw,48px)] leading-[1.1] font-semibold tracking-[-0.025em] text-balance">
          {t("title")}
        </h2>
        <ol ref={lista} className="relative mt-8 flex flex-col gap-4 pl-7">
          <span aria-hidden className="absolute top-2 bottom-2 left-[5px] w-[3px] rounded-[3px] bg-foreground/10">
            <motion.span
              className="absolute inset-0 origin-top rounded-[3px]"
              style={{ scaleY: reducido ? 1 : luz, background: GRAD_MARCA }}
            />
          </span>
          {pasos.map((paso, i) => (
            <PasoApilado key={paso.titulo} paso={paso} i={i} reducido={reducido} />
          ))}
        </ol>
      </div>
    </section>
  );
}

function PasoApilado({ paso, i, reducido }: { paso: Paso; i: number; reducido: boolean }) {
  const tn = useTranslations("home.narrador");
  const ref = useRef<HTMLLIElement>(null);
  const visto = useInView(ref, { amount: 0.6, once: true });
  const encendido = reducido || visto;
  return (
    <li ref={ref} aria-current={encendido ? "step" : undefined} className="relative">
      <span
        aria-hidden
        className={cn(
          "absolute top-6 -left-[27px] size-3 rounded-full ring-4 ring-background transition-colors duration-500",
          encendido ? "bg-accent shadow-[0_0_18px_4px_rgb(113_199_164/0.55)]" : "bg-foreground/25",
        )}
      />
      <TarjetaPaso paso={paso} i={i} encendido={encendido} actual={encendido} />
      {/* Siempre ocupa su lugar; se ve al encenderse el paso (sin empujar la página). */}
      <Narrador
        texto={(tn.raw("como") as string[])[i]}
        estado={false}
        className={cn("mt-2.5 transition-opacity duration-500", !encendido && "invisible opacity-0")}
      />
    </li>
  );
}

function TarjetaPaso({ paso, i, encendido, actual }: { paso: Paso; i: number; encendido: boolean; actual: boolean }) {
  return (
    <div
      className={cn(
        "relative min-w-0 rounded-[18px] border p-[22px] transition-[border-color,background-color,opacity] duration-500",
        actual ? "border-accent/70 bg-accent/[0.08]" : encendido ? "border-border-strong bg-foreground/[0.04]" : "border-border bg-foreground/[0.02] opacity-60",
      )}
    >
      {actual && <Esquinas />}
      <span className="text-[13px] font-bold text-accent">{String(i + 1).padStart(2, "0")}</span>
      <h3 className="mt-2.5 text-xl font-semibold">{paso.titulo}</h3>
      <p className="mt-1.5 text-sm text-foreground-muted">{paso.texto}</p>
    </div>
  );
}
