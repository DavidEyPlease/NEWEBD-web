"use client";

import { useState } from "react";
import { motion, useMotionValueEvent, useTransform, type MotionValue } from "framer-motion";
import { ArrowRight } from "lucide-react";
import { useTranslations } from "next-intl";

import { AnilloLuz, Brillo, Escenario, Esquinas } from "@/components/efectos/luces";
import { Decodifica, Narrador } from "@/components/efectos/sistema";
import { Link } from "@/i18n/navigation";
import { medir } from "@/lib/analitica";
import { CASO_VEGEMEX_BORRADOR } from "@/lib/content/caso-vegemex-borrador";
import { cn } from "@/lib/utils";

import {
  Acto,
  GRAD_CIFRAS,
  Pestana,
  irAlActo,
  teclasDePestanas,
  useEsMovil,
  useMenosMovimiento,
} from "./comun";

/*
 * Acto 7 · Casos: la cámara viaja por una calle de empresas y se encienden
 * las de los casos, primero Vegemex y luego Eyplease.
 *
 * Las cifras de Vegemex (259 · 3 de 4 · 98 de 99) NO se publican mientras
 * CASO_VEGEMEX_BORRADOR sea true (falta validarlas y el permiso escrito de
 * Vegemex): ni siquiera viajan en los textos (home.casos.items[0].metricas va
 * vacío) y «Ver el caso» lleva a su ficha del portafolio. Para publicarlas:
 * pasar el interruptor a false y poner en messages/es.json y en.json sus tres
 * cifras ({ valor, label }), las mismas de lib/content/caso-vegemex.ts
 * (V3, V5, V6). Aquí solo se importa el interruptor: el objeto del caso, con
 * sus cifras, no debe llegar al navegador.
 */
const CON_CIFRAS = [!CASO_VEGEMEX_BORRADOR, true];

const ENLACES = [
  CASO_VEGEMEX_BORRADOR
    ? ({ pathname: "/portafolio/[slug]", params: { slug: "vegemex" } } as const)
    : "/casos/vegemex",
  { pathname: "/portafolio/[slug]", params: { slug: "eyplease" } },
] as const;

type Caso = {
  tab: string;
  tag: string;
  titulo: string;
  metricas: { valor: string; label: string }[];
};

/** Mitad del tramo para cada caso. */
const casoDe = (v: number) => (v < 0.5 ? 0 : 1);

export function ActoCasos() {
  const movil = useEsMovil();
  const reducido = useMenosMovimiento();
  if (movil || reducido) return <CasosApilados />;
  return (
    <Acto id="casos" alto={300} quieto={0}>
      {(p) => <CasosFijos p={p} />}
    </Acto>
  );
}

function CasosFijos({ p }: { p: MotionValue<number> }) {
  const t = useTranslations("home.casos");
  const tn = useTranslations("home.narrador");
  const casos = t.raw("items") as Caso[];
  const [caso, setCaso] = useState(() => casoDe(p.get()));
  useMotionValueEvent(p, "change", (v) => {
    const n = casoDe(v);
    if (n !== caso) setCaso(n);
  });
  const elegir = (i: number) => {
    irAlActo("casos", i === 0 ? 0.25 : 0.78);
    medir("caso", { caso: casos[i]?.tab ?? String(i), accion: "pestana" });
  };

  return (
    <>
      <Escenario variante="casos" />
      <Calle p={p} className="absolute inset-x-0 bottom-0 h-[34svh]" />
      <div className="relative mx-auto flex h-full w-full max-w-7xl flex-col justify-start px-6 pt-24 sm:px-8 lg:px-16">
        <div className="mb-[18px] flex flex-wrap items-center gap-x-4 gap-y-3">
          <div
            role="tablist"
            aria-label={t("tabsLabel")}
            onKeyDown={(ev) => teclasDePestanas(ev, casos.length, caso, elegir)}
            className="flex flex-wrap gap-2"
          >
            {casos.map((c, i) => (
              <Pestana key={c.tab} activa={caso === i} controla="casos-panel" onClick={() => elegir(i)}>
                {c.tab}
              </Pestana>
            ))}
          </div>
          <Narrador texto={(tn.raw("casos") as string[])[caso]} className="lg:ml-auto" />
        </div>
        <TarjetaCaso caso={caso} actual={casos[caso]} id="casos-panel" />
      </div>
    </>
  );
}

/** Teléfono y «reducir movimiento»: los dos casos, uno tras otro. */
function CasosApilados() {
  const t = useTranslations("home.casos");
  const tn = useTranslations("home.narrador");
  const casos = t.raw("items") as Caso[];
  return (
    <section id="casos" className="relative isolate overflow-hidden bg-background py-16">
      <Escenario variante="casos" />
      <div className="relative mx-auto flex w-full max-w-3xl flex-col gap-10 px-5">
        {casos.map((c, i) => (
          <div key={c.tab}>
            <Narrador texto={(tn.raw("casos") as string[])[i]} className="mb-4" />
            <TarjetaCaso caso={i} actual={c} />
          </div>
        ))}
      </div>
    </section>
  );
}

function TarjetaCaso({ caso, actual, id }: { caso: number; actual: Caso; id?: string }) {
  const t = useTranslations("home.casos");
  const cifras = CON_CIFRAS[caso] ? actual.metricas : [];
  return (
    <div
      className="relative rounded-[28px] p-px"
      style={{
        background: "linear-gradient(120deg, rgb(83 105 242 / 0.7), rgb(59 139 221 / 0.35) 50%, rgb(113 199 164 / 0.65))",
      }}
    >
      <AnilloLuz />
      <div
        id={id}
        role={id ? "tabpanel" : "group"}
        aria-label={actual.tab}
        className={cn(
          "relative grid min-h-[260px] items-center gap-8 rounded-[27px] bg-surface p-6 sm:p-[clamp(28px,4.4vw,52px)]",
          cifras.length > 0 && "lg:grid-cols-[minmax(0,0.8fr)_minmax(0,1.2fr)]",
        )}
      >
        <Esquinas />
        <div key={`texto-${caso}`} className="nw-fade min-w-0">
          <p className="text-xs font-semibold tracking-[0.28em] text-accent uppercase">{actual.tag}</p>
          <h2 className="mt-3.5 text-[clamp(28px,3.2vw,42px)] leading-[1.1] font-semibold tracking-[-0.025em]">
            {actual.titulo}
          </h2>
          <Link
            href={ENLACES[caso]}
            onClick={() => medir("caso", { caso: actual.tab, accion: "ver" })}
            className="mt-7 inline-flex min-h-[46px] items-center gap-2 rounded-full bg-foreground px-[22px] text-[15px] font-semibold text-ink-900 transition-transform hover:-translate-y-0.5"
          >
            {t("ver")}
            <ArrowRight aria-hidden size={16} />
          </Link>
        </div>

        {cifras.length > 0 && (
          <ul className="flex min-w-0 flex-wrap gap-3.5">
            {cifras.map((m, i) => (
              <li
                key={`${caso}-${m.label}`}
                className="min-w-0 flex-[1_1_150px] rounded-[18px] border border-foreground/10 bg-raised px-4 py-[22px]"
              >
                <p
                  className="relative bg-clip-text text-[clamp(28px,2.6vw,40px)] leading-tight font-semibold tracking-[-0.02em] whitespace-nowrap text-transparent tabular-nums"
                  style={{ backgroundImage: GRAD_CIFRAS[i] }}
                >
                  <Decodifica valor={m.valor} />
                  <Brillo retraso={2 + i * 0.6} />
                </p>
                <p className="mt-1.5 text-[13px] text-foreground-muted">{m.label}</p>
              </li>
            ))}
          </ul>
        )}
      </div>
    </div>
  );
}

/* Calle de empresas (SVG): la cámara la recorre y se encienden los casos. */
const EMPRESAS = Array.from({ length: 22 }, (_, i) => ({
  x: i * 118 + ((i * 37) % 40),
  w: 70 + ((i * 53) % 60),
  h: 90 + ((i * 71) % 150),
}));
/** Índices de los edificios de los casos (Vegemex y Eyplease). */
const CASOS_EN_CALLE = [6, 14];

function Calle({ p, className }: { p: MotionValue<number>; className?: string }) {
  const x = useTransform(p, [0, 1], ["4%", "-38%"]);
  return (
    <div aria-hidden className={cn("pointer-events-none overflow-hidden", className)}>
      <motion.svg viewBox="0 0 2700 300" preserveAspectRatio="xMinYMax meet" className="h-full w-[200%]" style={{ x }}>
        <defs>
          <linearGradient id="nw-calle-borde" x1="0" y1="0" x2="1" y2="1">
            <stop offset="0" stopColor="#5369f2" />
            <stop offset="1" stopColor="#71c7a4" />
          </linearGradient>
        </defs>
        {EMPRESAS.map((e, i) => (
          <Edificio key={i} e={e} p={p} caso={CASOS_EN_CALLE.indexOf(i)} />
        ))}
        <line x1="0" y1="299" x2="2700" y2="299" stroke="url(#nw-calle-borde)" strokeWidth="1.5" opacity="0.6" />
      </motion.svg>
    </div>
  );
}

/** Ventanas de un edificio de la calle. */
function ventanasDe(e: { x: number; w: number; h: number }) {
  const y = 300 - e.h;
  const lista = [];
  for (let c = 0; c < Math.floor((e.w - 12) / 18); c++) {
    for (let f = 0; f < Math.floor((e.h - 20) / 22); f++) {
      lista.push(<rect key={`${c}-${f}`} x={e.x + 9 + c * 18} y={y + 12 + f * 22} width={9} height={12} rx={1} />);
    }
  }
  return lista;
}

function Edificio({ e, p, caso }: { e: { x: number; w: number; h: number }; p: MotionValue<number>; caso: number }) {
  // Cada caso se enciende en su mitad del tramo; Vegemex baja un poco al pasar a Eyplease.
  const luz = useTransform(
    p,
    caso === 0 ? [0, 0.08, 0.46, 0.56] : [0.44, 0.56],
    caso === 0 ? [0.2, 1, 1, 0.3] : [0.2, 1],
  );
  const y = 300 - e.h;
  if (caso < 0) {
    return (
      <g>
        <rect x={e.x} y={y} width={e.w} height={e.h} fill="#111c31" stroke="rgb(112 131 155 / 0.18)" />
        <g fill="#1b2a43">{ventanasDe(e)}</g>
      </g>
    );
  }
  return (
    <g>
      <rect x={e.x} y={y} width={e.w} height={e.h} fill="#17243c" stroke="url(#nw-calle-borde)" strokeWidth="1.5" />
      <g fill="#1b2a43">{ventanasDe(e)}</g>
      <motion.g style={{ opacity: luz }}>
        <g fill={caso === 0 ? "#71c7a4" : "#8195ff"} opacity="0.85">
          {ventanasDe(e)}
        </g>
        <line x1={e.x + e.w / 2} y1={y} x2={e.x + e.w / 2} y2={y - 40} stroke="#71c7a4" strokeWidth="1.5" />
        <circle cx={e.x + e.w / 2} cy={y - 44} r="16" fill="rgb(113 199 164 / 0.2)" />
        <circle cx={e.x + e.w / 2} cy={y - 44} r="5" fill="#71c7a4" />
      </motion.g>
    </g>
  );
}
