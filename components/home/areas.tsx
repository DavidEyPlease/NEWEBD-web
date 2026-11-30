"use client";

import { useEffect, useRef, useState, type RefObject } from "react";
import { useInView } from "framer-motion";
import { CreditCard, Package, TrendingUp } from "lucide-react";
import { useTranslations } from "next-intl";

import { Escenario, Esquinas } from "@/components/efectos/luces";
import { Narrador } from "@/components/efectos/sistema";
import { useClock } from "@/lib/hooks/use-clock";
import { cn } from "@/lib/utils";

import {
  Contenedor,
  DatosDeEjemplo,
  MARCA,
  Punto,
  Seccion,
  teclasDePestanas,
  useMenosMovimiento,
  type Modo,
} from "./comun";

/** Cada área se queda 6 s (60 ticks) antes de pasar a la siguiente. */
const CICLO = 60;

/* Tres tramos de la cinta, de jade a cobalto (antes azul, púrpura y magenta). */
const JADE = `linear-gradient(90deg, ${MARCA.turquesa}, ${MARCA.jade})`;
const AZUL = `linear-gradient(90deg, ${MARCA.azul}, ${MARCA.turquesa})`;
const COBALTO = `linear-gradient(90deg, ${MARCA.cobalto}, ${MARCA.azul})`;

/** Ancho (%) y color de cada barra; `alerta` pinta el valor en cobalto claro. */
const BARRAS = [
  [
    { ancho: 100, fondo: JADE },
    { ancho: 43, fondo: AZUL },
    { ancho: 26, fondo: COBALTO },
  ],
  [
    { ancho: 82, fondo: JADE },
    { ancho: 94, fondo: AZUL },
    { ancho: 18, fondo: MARCA.cobaltoClaro, alerta: true },
  ],
  [
    { ancho: 100, fondo: JADE },
    { ancho: 64, fondo: AZUL },
    { ancho: 75, fondo: COBALTO },
  ],
];

const AREAS = [
  { Icono: TrendingUp, color: MARCA.enlace, aviso: "cobalto" },
  { Icono: Package, color: MARCA.azul, aviso: "jade" },
  { Icono: CreditCard, color: MARCA.jade, aviso: "cobalto" },
] as const;

type Area = {
  nombre: string;
  periodo: string;
  barras: { label: string; valor: string }[];
  aviso: string;
};

export function HomeAreas({ modo }: { modo: Modo }) {
  const t = useTranslations("home.areas");
  const tn = useTranslations("home.narrador");
  const ref = useRef<HTMLElement>(null);
  const red = useRef<HTMLDivElement>(null);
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
      <Escenario variante="areas" />
      <Contenedor
        modo={modo}
        className="grid items-center gap-10 lg:grid-cols-[minmax(0,0.85fr)_minmax(0,1.15fr)]"
      >
        <RedAreas contenedor={red} activa={area} reducido={reducido} />
        <div ref={red} className="contents">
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
                      ? "border-accent/70 bg-accent/10"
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
          <Narrador texto={(tn.raw("areas") as string[])[area]} className="mb-3" />
          <div
            id="areas-panel"
            role="tabpanel"
            aria-label={actual.nombre}
            className="relative min-h-[320px] rounded-[22px] border border-border bg-ink-900 p-5 sm:p-6"
          >
            <Esquinas />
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
                        <span className={alerta ? "text-link" : "text-foreground-subtle"}>{b.valor}</span>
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
                    AREAS[area].aviso === "jade"
                      ? "border-accent/40 bg-accent/[0.08]"
                      : "border-brand-cobalt/50 bg-brand-cobalt/[0.12]",
                  )}
                  style={{ animationDelay: "0.6s" }}
                >
                  <Punto color={AREAS[area].aviso === "jade" ? MARCA.jade : MARCA.cobaltoClaro} pulso />
                  {actual.aviso}
                </div>
              </div>
            </div>
          </div>
          <DatosDeEjemplo className="mt-2.5 text-right" />
        </div>
        </div>
      </Contenedor>

      <Contenedor modo={modo} className={modo === "slide" ? "mt-8" : "mt-12"}>
        <p className="text-[13px] font-medium text-foreground-subtle">{t("girosLabel")}</p>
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

type Ruta = { d: string; x1: number; y1: number; x2: number; y2: number };

/**
 * Red de nodos (escritorio): cada área se conecta con el panel por una línea
 * de luz por la que viajan datos. Se mide sola al cambiar de tamaño; si el
 * panel queda debajo de las áreas (teléfono, tableta) no se dibuja.
 */
function RedAreas({
  contenedor,
  activa,
  reducido,
}: {
  contenedor: RefObject<HTMLDivElement | null>;
  activa: number;
  reducido: boolean;
}) {
  const svg = useRef<SVGSVGElement>(null);
  const [rutas, setRutas] = useState<Ruta[]>([]);

  useEffect(() => {
    const c = contenedor.current;
    const lienzo = svg.current;
    if (!c || !lienzo) return;
    const medir = () => {
      const base = lienzo.getBoundingClientRect();
      const panel = c.querySelector<HTMLElement>("#areas-panel")?.getBoundingClientRect();
      const tabs = [...c.querySelectorAll<HTMLElement>('[role="tab"]')].map((el) => el.getBoundingClientRect());
      if (!panel || tabs.length === 0 || panel.left < tabs[0].right + 16) {
        setRutas([]);
        return;
      }
      setRutas(
        tabs.map((tab, i) => {
          const x1 = tab.right - base.left;
          const y1 = tab.top + tab.height / 2 - base.top;
          const x2 = panel.left - base.left;
          const y2 = panel.top - base.top + panel.height * (0.3 + 0.2 * i);
          const mx = (x1 + x2) / 2;
          return { d: `M ${x1} ${y1} C ${mx} ${y1}, ${mx} ${y2}, ${x2} ${y2}`, x1, y1, x2, y2 };
        }),
      );
    };
    // El observador avisa la primera vez en cuanto hay medidas.
    const ro = new ResizeObserver(medir);
    ro.observe(c.parentElement ?? c);
    return () => ro.disconnect();
  }, [contenedor]);

  return (
    <svg
      ref={svg}
      aria-hidden
      className="pointer-events-none absolute inset-0 hidden h-full w-full overflow-visible lg:block"
    >
      {rutas.map((r, i) => {
        const encendida = i === activa;
        const color = encendida ? "rgb(113 199 164 / 0.7)" : "rgb(112 131 155 / 0.35)";
        return (
          <g key={i}>
            <path d={r.d} fill="none" stroke={color} strokeWidth={1} />
            <circle cx={r.x1} cy={r.y1} r={2.5} fill={color} />
            <circle cx={r.x2} cy={r.y2} r={2.5} fill={color} />
            {!reducido && (
              <circle r={encendida ? 2.6 : 1.8} fill={encendida ? "#71C7A4" : "#8195FF"} opacity={encendida ? 1 : 0.7}>
                <animateMotion dur={`${1.6 + i * 0.35}s`} repeatCount="indefinite" path={r.d} />
              </circle>
            )}
          </g>
        );
      })}
    </svg>
  );
}
