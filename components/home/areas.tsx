"use client";

import { useRef, useState } from "react";
import { useInView } from "framer-motion";
import { CreditCard, Package, TrendingUp } from "lucide-react";
import { useTranslations } from "next-intl";

import { useClock } from "@/lib/hooks/use-clock";
import { cn } from "@/lib/utils";

import {
  Contenedor,
  DatosDeEjemplo,
  Punto,
  Seccion,
  teclasDePestanas,
  useMenosMovimiento,
  type Modo,
} from "./comun";

/** Cada área se queda 6 s (60 ticks) antes de pasar a la siguiente. */
const CICLO = 60;

const AZUL = "linear-gradient(90deg,#6d88ff,#6cbde7)";
const PURPURA = "linear-gradient(90deg,#bd41e0,#6d88ff)";
const MAGENTA = "linear-gradient(90deg,#ff24b8,#bd41e0)";

/** Ancho (%) y color de cada barra; `alerta` pinta el valor en rosa. */
const BARRAS = [
  [
    { ancho: 100, fondo: AZUL },
    { ancho: 43, fondo: PURPURA },
    { ancho: 26, fondo: MAGENTA },
  ],
  [
    { ancho: 82, fondo: AZUL },
    { ancho: 94, fondo: PURPURA },
    { ancho: 18, fondo: "#ff24b8", alerta: true },
  ],
  [
    { ancho: 100, fondo: AZUL },
    { ancho: 64, fondo: PURPURA },
    { ancho: 75, fondo: MAGENTA },
  ],
];

const AREAS = [
  { Icono: TrendingUp, color: "#ff7ad3", aviso: "magenta" },
  { Icono: Package, color: "#9aafff", aviso: "cyan" },
  { Icono: CreditCard, color: "#6cbde7", aviso: "magenta" },
] as const;

type Area = {
  nombre: string;
  periodo: string;
  barras: { label: string; valor: string }[];
  aviso: string;
};

export function HomeAreas({ modo }: { modo: Modo }) {
  const t = useTranslations("home.areas");
  const ref = useRef<HTMLElement>(null);
  const visible = useInView(ref, { amount: 0.25 });
  const reducido = useMenosMovimiento();
  const reloj = useClock(visible && !reducido);
  const [elegida, setElegida] = useState<number | null>(null);
  const area = elegida ?? (reducido ? 0 : Math.floor(reloj / CICLO) % 3);

  const areas = t.raw("items") as Area[];
  const giros = t.raw("giros") as string[];
  const actual = areas[area];

  return (
    <Seccion
      id="areas"
      modo={modo}
      ref={ref}
      className={modo === "apilado" ? "py-14 md:py-24" : undefined}
    >
      <Contenedor
        modo={modo}
        className="grid items-center gap-10 lg:grid-cols-[minmax(0,0.85fr)_minmax(0,1.15fr)]"
      >
        <div className="min-w-0">
          <h2 className="text-[clamp(30px,3.6vw,48px)] leading-[1.1] font-semibold tracking-[-0.025em]">
            {t("title")}
          </h2>
          <div
            role="tablist"
            aria-label={t("tabsLabel")}
            aria-orientation="vertical"
            onKeyDown={(ev) => teclasDePestanas(ev, 3, area, setElegida, true)}
            className={cn("flex flex-col gap-2.5", modo === "slide" ? "mt-6" : "mt-7")}
          >
            {areas.map((a, i) => {
              const { Icono, color } = AREAS[i];
              const activa = area === i;
              return (
                <button
                  key={a.nombre}
                  type="button"
                  role="tab"
                  aria-selected={activa}
                  aria-controls="areas-panel"
                  tabIndex={activa ? 0 : -1}
                  onClick={() => setElegida(i)}
                  className={cn(
                    "flex min-h-[60px] cursor-pointer items-center gap-3.5 rounded-2xl border px-[18px] text-left text-[17px] font-semibold text-foreground transition-colors",
                    activa
                      ? "border-brand-cyan/70 bg-brand-cyan/10"
                      : "border-foreground/10 bg-foreground/[0.03] hover:bg-foreground/[0.06]",
                  )}
                >
                  <Icono aria-hidden size={24} color={color} strokeWidth={1.8} />
                  {a.nombre}
                </button>
              );
            })}
          </div>
        </div>

        <div className="min-w-0">
          <div
            id="areas-panel"
            role="tabpanel"
            aria-label={actual.nombre}
            className="min-h-[320px] rounded-[22px] border border-border-strong bg-ink-900 p-5 sm:p-6"
          >
            <div key={area} className="nw-fade">
              <p className="mb-[18px] text-sm font-semibold">{actual.periodo}</p>
              <div className="flex flex-col gap-4">
                {actual.barras.map((b, i) => {
                  const barra = BARRAS[area][i];
                  const alerta = "alerta" in barra && barra.alerta;
                  return (
                    <div key={b.label}>
                      <div className="mb-1.5 flex justify-between gap-3 text-[13px]">
                        <span>{b.label}</span>
                        <span className={alerta ? "text-[#ff7ad3]" : "text-[#9b93b8]"}>{b.valor}</span>
                      </div>
                      <div className="h-2 rounded bg-foreground/[0.08]">
                        <div
                          className="nw-grow h-full rounded"
                          style={{
                            width: `${barra.ancho}%`,
                            background: barra.fondo,
                            animationDelay: `${0.15 * i}s`,
                          }}
                        />
                      </div>
                    </div>
                  );
                })}
                <div
                  className={cn(
                    "nw-in mt-1 flex items-center gap-2.5 rounded-xl border px-3.5 py-3 text-[13px]",
                    AREAS[area].aviso === "cyan"
                      ? "border-brand-cyan/35 bg-brand-cyan/[0.08]"
                      : "border-brand-magenta/35 bg-brand-magenta/[0.08]",
                  )}
                  style={{ animationDelay: "0.6s" }}
                >
                  <Punto color={AREAS[area].aviso === "cyan" ? "#6cbde7" : "#ff24b8"} pulso />
                  {actual.aviso}
                </div>
              </div>
            </div>
          </div>
          <DatosDeEjemplo className="mt-2.5 text-right" />
        </div>
      </Contenedor>

      <Contenedor modo={modo} className={modo === "slide" ? "mt-8" : "mt-12"}>
        <p className="text-[13px] font-medium text-[#9b93b8]">{t("girosLabel")}</p>
        <ul className="mt-3.5 flex flex-wrap gap-2.5">
          {giros.map((g) => (
            <li
              key={g}
              className="rounded-full border border-foreground/[0.12] px-4 py-2 text-sm text-foreground-muted"
            >
              {g}
            </li>
          ))}
        </ul>
      </Contenedor>
    </Seccion>
  );
}
