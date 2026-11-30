"use client";

import { useRef, useState } from "react";
import { useInView } from "framer-motion";
import { ArrowRight } from "lucide-react";
import { useTranslations } from "next-intl";

import { AnilloLuz, Brillo, Escenario, Esquinas } from "@/components/efectos/luces";
import { Decodifica, Narrador } from "@/components/efectos/sistema";
import { Link } from "@/i18n/navigation";
import { medir } from "@/lib/analitica";
import { CASO_VEGEMEX_BORRADOR } from "@/lib/content/caso-vegemex-borrador";
import { useClock } from "@/lib/hooks/use-clock";
import { cn } from "@/lib/utils";

import {
  Contenedor,
  GRAD_CIFRAS,
  Pestana,
  Seccion,
  teclasDePestanas,
  useMenosMovimiento,
  type Modo,
} from "./comun";

/** Cada caso se queda 8 s (80 ticks); sus cifras se «decodifican» al aparecer. */
const CICLO = 80;

/*
 * Pestañas en el orden de home.casos.items.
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

/*
 * Solo alterna sola si todos los casos traen cifras: si no, la tarjeta cambia
 * mucho de alto y la página brinca en el teléfono. Mientras tanto arranca en
 * el primer caso con cifras (así los contadores suben al entrar).
 */
const ROTAR = CON_CIFRAS.every(Boolean);
const INICIAL = Math.max(0, CON_CIFRAS.indexOf(true));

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

export function HomeCasos({ modo }: { modo: Modo }) {
  const t = useTranslations("home.casos");
  const tn = useTranslations("home.narrador");
  const ref = useRef<HTMLElement>(null);
  const visible = useInView(ref, { amount: 0.35 });
  const reducido = useMenosMovimiento();
  // El reloj arranca la primera vez que la sección entra en pantalla.
  const reloj = useClock(visible && !reducido);
  const [elegido, setElegido] = useState<{ caso: number; desde: number } | null>(null);

  const caso = elegido
    ? elegido.caso
    : reducido || !ROTAR
      ? INICIAL
      : Math.floor(reloj / CICLO) % 2;

  const casos = t.raw("items") as Caso[];
  const actual = casos[caso];
  const cifras = CON_CIFRAS[caso] ? actual.metricas : [];
  const elegir = (i: number) => {
    setElegido({ caso: i, desde: reloj });
    medir("caso", { caso: casos[i]?.tab ?? String(i), accion: "pestana" });
  };

  return (
    <Seccion
      id="casos"
      modo={modo}
      borde={false}
      ref={ref}
      className={modo === "apilado" ? "py-10 md:py-[72px]" : undefined}
    >
      <Escenario variante="casos" />
      <Contenedor modo={modo}>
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

        <div
          className="relative rounded-[28px] p-px"
          style={{
            background:
              "linear-gradient(120deg, rgb(83 105 242 / 0.7), rgb(59 139 221 / 0.35) 50%, rgb(113 199 164 / 0.65))",
          }}
        >
          <AnilloLuz />
          <div
            id="casos-panel"
            role="tabpanel"
            aria-label={actual.tab}
            className={cn(
              "relative grid min-h-[260px] items-center gap-10 rounded-[27px] bg-surface p-6 sm:p-[clamp(28px,5vw,56px)]",
              cifras.length > 0 && "lg:grid-cols-[minmax(0,0.8fr)_minmax(0,1.2fr)]",
            )}
          >
            <Esquinas />
            <div key={`texto-${caso}`} className="nw-fade min-w-0">
              <p className="text-xs font-semibold tracking-[0.28em] text-accent uppercase">
                {actual.tag}
              </p>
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
                      className={cn(
                        "relative text-[clamp(28px,2.6vw,40px)] leading-tight font-semibold tracking-[-0.02em] whitespace-nowrap tabular-nums",
                        "bg-clip-text text-transparent",
                      )}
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
      </Contenedor>
    </Seccion>
  );
}
