"use client";

import { useState } from "react";
import { motion, useMotionValue, useMotionValueEvent, useTransform, type MotionValue } from "framer-motion";
import { CreditCard, Package, TrendingUp } from "lucide-react";
import { useTranslations } from "next-intl";

import { Isotipo } from "@/components/brand/isotipo";
import { Escenario, Esquinas } from "@/components/efectos/luces";
import { Narrador } from "@/components/efectos/sistema";
import { cn } from "@/lib/utils";

import {
  Acto,
  DatosDeEjemplo,
  MARCA,
  Punto,
  irAlActo,
  teclasDePestanas,
  useEsMovil,
  useMenosMovimiento,
} from "./comun";

/*
 * Acto 6 · «Cada área de tu empresa, en un solo lugar»: la cámara se aleja del
 * sistema y se ve la empresa conectada. Ventas y cobranza, operación e
 * inventario, administración y pagos se encienden como zonas unidas por
 * líneas de luz al núcleo. El scroll enciende una zona tras otra.
 */
/** Del tramo, la primera parte es el alejamiento; lo demás se reparte entre las tres zonas. */
const ALEJAR = 0.2;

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

/** Dónde va cada zona alrededor del núcleo (en % del mapa). */
const LUGAR = [
  { x: 20, y: 22 },
  { x: 80, y: 22 },
  { x: 50, y: 84 },
];

type Area = {
  nombre: string;
  periodo: string;
  barras: { label: string; valor: string }[];
  aviso: string;
};

function zonaDe(v: number) {
  return Math.min(2, Math.max(0, Math.floor(((v - ALEJAR) / (1 - ALEJAR)) * 3)));
}

export function ActoEmpresa() {
  const movil = useEsMovil();
  const reducido = useMenosMovimiento();
  if (movil || reducido) return <EmpresaApilada />;
  return (
    <Acto id="areas" alto={340} quieto={1}>
      {(p) => <EmpresaFija p={p} />}
    </Acto>
  );
}

function EmpresaFija({ p }: { p: MotionValue<number> }) {
  const t = useTranslations("home.areas");
  const tn = useTranslations("home.narrador");
  const areas = t.raw("items") as Area[];
  const [area, setArea] = useState(() => zonaDe(p.get()));
  useMotionValueEvent(p, "change", (v) => {
    const n = zonaDe(v);
    if (n !== area) setArea(n);
  });
  // La cámara se aleja: del sistema a la empresa completa.
  const escala = useTransform(p, [0, ALEJAR], [1.35, 1]);
  const opacidad = useTransform(p, [0, ALEJAR * 0.7], [0.3, 1]);
  const elegir = (i: number) => irAlActo("areas", ALEJAR + ((i + 0.5) / 3) * (1 - ALEJAR));

  return (
    <>
      <Escenario variante="areas" />
      <div className="relative mx-auto grid h-full w-full max-w-7xl items-center gap-12 px-6 pt-20 pb-8 sm:px-8 lg:grid-cols-[minmax(0,0.8fr)_minmax(0,1.2fr)] lg:px-16">
        <div className="min-w-0">
          <h2 className="text-[clamp(30px,3.6vw,48px)] leading-[1.1] font-semibold tracking-[-0.025em]">{t("title")}</h2>
          <Narrador texto={(tn.raw("areas") as string[])[area]} className="mt-5" />
          <ListaAreas areas={areas} activa={area} elegir={elegir} />
          <Giros className="mt-7" />
        </div>
        <div className="min-w-0">
          <motion.div style={{ scale: escala, opacity: opacidad }}>
            <Mapa areas={areas} p={p} activa={area} elegir={elegir} />
          </motion.div>
          <PanelArea area={area} actual={areas[area]} />
        </div>
      </div>
    </>
  );
}

/** Teléfono y «reducir movimiento»: el mapa encendido y cada área a un toque. */
function EmpresaApilada() {
  const t = useTranslations("home.areas");
  const tn = useTranslations("home.narrador");
  const areas = t.raw("items") as Area[];
  const [area, setArea] = useState(0);
  const encendido = useMotionValue(1);
  return (
    <section id="areas" className="relative isolate overflow-hidden bg-background py-16">
      <Escenario variante="areas" />
      <div className="relative mx-auto w-full max-w-3xl px-5">
        <h2 className="text-[clamp(30px,8vw,48px)] leading-[1.1] font-semibold tracking-[-0.025em]">{t("title")}</h2>
        <Narrador texto={(tn.raw("areas") as string[])[area]} className="mt-5" />
        <div className="mt-6">
          <Mapa areas={areas} p={encendido} activa={area} elegir={setArea} />
        </div>
        <ListaAreas areas={areas} activa={area} elegir={setArea} />
        <PanelArea area={area} actual={areas[area]} />
        <Giros className="mt-8" />
      </div>
    </section>
  );
}

function ListaAreas({ areas, activa, elegir }: { areas: Area[]; activa: number; elegir: (i: number) => void }) {
  const t = useTranslations("home.areas");
  return (
    <div
      role="tablist"
      aria-label={t("tabsLabel")}
      aria-orientation="vertical"
      onKeyDown={(ev) => teclasDePestanas(ev, 3, activa, elegir, true)}
      className="mt-6 flex flex-col gap-2.5"
    >
      {areas.map((a, i) => {
        const { Icono, color } = AREAS[i];
        const encendida = activa === i;
        return (
          <button
            key={a.nombre}
            type="button"
            role="tab"
            aria-selected={encendida}
            aria-controls="areas-panel"
            tabIndex={encendida ? 0 : -1}
            onClick={() => elegir(i)}
            className={cn(
              "flex min-h-[56px] cursor-pointer items-center gap-3.5 rounded-2xl border px-[18px] text-left text-[16px] font-semibold text-foreground transition-colors",
              encendida ? "border-accent/70 bg-accent/10" : "border-foreground/10 bg-foreground/[0.03] hover:bg-foreground/[0.06]",
            )}
          >
            <Icono aria-hidden size={22} color={color} strokeWidth={1.8} />
            {a.nombre}
          </button>
        );
      })}
    </div>
  );
}

/** La empresa conectada: tres zonas unidas al núcleo por líneas de luz. */
function Mapa({
  areas,
  p,
  activa,
  elegir,
}: {
  areas: Area[];
  p: MotionValue<number>;
  activa: number;
  elegir: (i: number) => void;
}) {
  return (
    <div aria-hidden className="relative mx-auto aspect-[16/10] w-full max-w-[560px]">
      {/* Planta de la oficina, en líneas finas. */}
      <svg viewBox="0 0 160 100" preserveAspectRatio="none" className="absolute inset-0 h-full w-full">
        <rect x="2" y="2" width="156" height="96" rx="6" fill="rgb(19 30 51 / 0.55)" stroke="rgb(112 131 155 / 0.35)" vectorEffect="non-scaling-stroke" />
        <line x1="80" y1="2" x2="80" y2="36" stroke="rgb(112 131 155 / 0.2)" vectorEffect="non-scaling-stroke" />
        <line x1="2" y1="62" x2="56" y2="62" stroke="rgb(112 131 155 / 0.2)" vectorEffect="non-scaling-stroke" />
        <line x1="104" y1="62" x2="158" y2="62" stroke="rgb(112 131 155 / 0.2)" vectorEffect="non-scaling-stroke" />
        {LUGAR.map((l, i) => (
          <Linea key={i} i={i} p={p} activa={activa === i} x={l.x * 1.6} y={l.y} />
        ))}
      </svg>
      <div className="absolute top-1/2 left-1/2 grid size-[74px] -translate-x-1/2 -translate-y-1/2 place-items-center rounded-full bg-ink-950/90 ring-1 ring-border">
        <span
          className="nw-halo -inset-8"
          style={{ background: "radial-gradient(closest-side, rgb(113 199 164 / 0.4), rgb(83 105 242 / 0.18) 60%, transparent)" }}
        />
        <span className="nw-orbita" />
        <Isotipo size={44} ariaLabel="" className="relative" />
      </div>
      {areas.map((a, i) => (
        <Zona key={a.nombre} i={i} area={a} p={p} activa={activa === i} elegir={elegir} />
      ))}
    </div>
  );
}

function umbral(i: number) {
  return ALEJAR + (i / 3) * (1 - ALEJAR);
}

function Linea({ i, p, activa, x, y }: { i: number; p: MotionValue<number>; activa: boolean; x: number; y: number }) {
  const opacity = useTransform(p, [umbral(i) - 0.04, umbral(i) + 0.04], [0.15, 1]);
  return (
    <motion.g style={{ opacity }}>
      <line x1="80" y1="50" x2={x} y2={y} stroke="rgb(83 105 242 / 0.35)" strokeWidth={4} vectorEffect="non-scaling-stroke" />
      <line
        x1="80"
        y1="50"
        x2={x}
        y2={y}
        className="nw-flujo"
        stroke={activa ? "#71c7a4" : "#8195ff"}
        strokeWidth={1.6}
        vectorEffect="non-scaling-stroke"
      />
    </motion.g>
  );
}

function Zona({
  i,
  area,
  p,
  activa,
  elegir,
}: {
  i: number;
  area: Area;
  p: MotionValue<number>;
  activa: boolean;
  elegir: (i: number) => void;
}) {
  const { Icono, color } = AREAS[i];
  const opacity = useTransform(p, [umbral(i) - 0.04, umbral(i) + 0.04], [0.35, 1]);
  return (
    <motion.div
      className="absolute -translate-x-1/2 -translate-y-1/2"
      style={{ left: `${LUGAR[i].x}%`, top: `${LUGAR[i].y}%`, opacity }}
    >
      <button
        type="button"
        tabIndex={-1}
        onClick={() => elegir(i)}
        className={cn(
          "pointer-events-auto flex cursor-pointer items-center gap-2 rounded-xl border px-3 py-2 text-xs font-semibold whitespace-nowrap text-foreground transition-colors sm:text-[13px]",
          activa
            ? "border-accent/70 bg-ink-900 shadow-[0_0_32px_-6px_rgb(113_199_164/0.55)]"
            : "border-border bg-ink-900/90",
        )}
      >
        <Icono aria-hidden size={16} color={color} strokeWidth={1.8} />
        {area.nombre}
      </button>
    </motion.div>
  );
}

function PanelArea({ area, actual }: { area: number; actual: Area }) {
  return (
    <div className="mt-5">
      <div
        id="areas-panel"
        role="tabpanel"
        aria-label={actual.nombre}
        className="relative rounded-[22px] border border-border bg-ink-900 p-5 sm:p-6"
      >
        <Esquinas />
        <div key={area} className="nw-fade">
          <p className="mb-4 text-sm font-semibold">{actual.periodo}</p>
          <div className="flex flex-col gap-3.5">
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
                      style={{ width: `${barra.ancho}%`, background: barra.fondo, animationDelay: `${0.15 * i}s` }}
                    />
                  </div>
                </div>
              );
            })}
            <div
              className={cn(
                "nw-in mt-1 flex items-center gap-2.5 rounded-xl border px-3.5 py-3 text-[13px]",
                AREAS[area].aviso === "jade" ? "border-accent/40 bg-accent/[0.08]" : "border-brand-cobalt/50 bg-brand-cobalt/[0.12]",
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
  );
}

/** «El mismo método funciona en cualquier giro» y la fila de giros. */
function Giros({ className }: { className?: string }) {
  const t = useTranslations("home.areas");
  const giros = t.raw("giros") as string[];
  return (
    <div className={className}>
      <p className="text-[13px] font-medium text-foreground-subtle">{t("girosLabel")}</p>
      <ul className="mt-3 flex flex-wrap gap-2">
        {giros.map((g) => (
          <li key={g} className="rounded-full border border-foreground/[0.12] px-3.5 py-1.5 text-[13px] text-foreground-muted">
            {g}
          </li>
        ))}
      </ul>
    </div>
  );
}
