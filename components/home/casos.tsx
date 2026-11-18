"use client";

import { useRef, useState } from "react";
import { useInView } from "framer-motion";
import { ArrowRight } from "lucide-react";
import { useTranslations } from "next-intl";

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
  useEnNavegador,
  useMenosMovimiento,
  type Modo,
} from "./comun";

/** Cada caso se queda 8 s (80 ticks); las cifras suben en 1.8 s (18 ticks). */
const CICLO = 80;
const SUBIDA = 18;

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

/** Pinta el primer número de la cifra a la fracción `f` (0 → 1): «3 de 4» → «2 de 4». */
function contar(valor: string, f: number) {
  return valor.replace(/\d+/, (n) => String(Math.round(Number(n) * f)));
}

export function HomeCasos({ modo }: { modo: Modo }) {
  const t = useTranslations("home.casos");
  const ref = useRef<HTMLElement>(null);
  const visible = useInView(ref, { amount: 0.35 });
  const reducido = useMenosMovimiento();
  const enNavegador = useEnNavegador();
  // El reloj arranca la primera vez que la sección entra en pantalla.
  const reloj = useClock(visible && !reducido);
  const [elegido, setElegido] = useState<{ caso: number; desde: number } | null>(null);

  const caso = elegido
    ? elegido.caso
    : reducido || !ROTAR
      ? INICIAL
      : Math.floor(reloj / CICLO) % 2;

  // Fracción de la subida de las cifras (curva que frena al final).
  // En el HTML del servidor van completas; en el navegador arrancan en 0.
  let fraccion = 1;
  if (enNavegador && !reducido) {
    const desde = elegido ? reloj - elegido.desde : ROTAR ? reloj % CICLO : reloj;
    const p = Math.min(1, Math.max(0, desde) / SUBIDA);
    fraccion = 1 - Math.pow(1 - p, 3);
  }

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
      <Contenedor modo={modo}>
        <div
          role="tablist"
          aria-label={t("tabsLabel")}
          onKeyDown={(ev) => teclasDePestanas(ev, casos.length, caso, elegir)}
          className="mb-[18px] flex flex-wrap gap-2"
        >
          {casos.map((c, i) => (
            <Pestana key={c.tab} activa={caso === i} controla="casos-panel" onClick={() => elegir(i)}>
              {c.tab}
            </Pestana>
          ))}
        </div>

        <div
          className="rounded-[28px] p-px"
          style={{
            background:
              "linear-gradient(120deg, rgba(255,36,184,0.65), rgba(109,136,255,0.35) 50%, rgba(108,189,231,0.65))",
          }}
        >
          <div
            id="casos-panel"
            role="tabpanel"
            aria-label={actual.tab}
            className={cn(
              "grid min-h-[260px] items-center gap-10 rounded-[27px] bg-[#140530] p-6 sm:p-[clamp(28px,5vw,56px)]",
              cifras.length > 0 && "lg:grid-cols-[minmax(0,0.8fr)_minmax(0,1.2fr)]",
            )}
          >
            <div key={`texto-${caso}`} className="nw-fade min-w-0">
              <p className="text-xs font-semibold tracking-[0.28em] text-brand-cyan uppercase">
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
                    className="min-w-0 flex-[1_1_150px] rounded-[18px] border border-foreground/10 bg-ink-900 px-4 py-[22px]"
                  >
                    <p
                      className={cn(
                        "text-[clamp(28px,2.6vw,40px)] leading-tight font-semibold tracking-[-0.02em] whitespace-nowrap tabular-nums",
                        "bg-clip-text text-transparent",
                      )}
                      style={{ backgroundImage: GRAD_CIFRAS[i] }}
                    >
                      {contar(m.valor, fraccion)}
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
