"use client";

import type { CSSProperties } from "react";
import { motion, useTransform, type MotionValue } from "framer-motion";
import { ArrowRight, ChevronDown, File, Mail, Play } from "lucide-react";
import { useTranslations } from "next-intl";

import { Isotipo } from "@/components/brand/isotipo";
import { AnilloLuz, Brillo, ConHalo, Escaneo, Escenario, Esquinas } from "@/components/efectos/luces";
import { Link } from "@/i18n/navigation";
import { cn } from "@/lib/utils";

import {
  Acto,
  DatosDeEjemplo,
  MARCA,
  NarradorActo,
  Punto,
  useEsMovil,
  useTramo,
} from "./comun";
import { Ciudad, Oficina } from "./escena";

/*
 * Actos 1 a 4 del recorrido, en una sola toma:
 *  1. Afuera: la ciudad de noche y una ventana encendida.
 *  2. La cámara entra por la ventana a la oficina: papeles y el celular vibrando.
 *  3. Se acerca a la PC: un Excel caótico.
 *  4. Entra NEWEBD: el núcleo procesa todo y la pantalla se vuelve el sistema;
 *     aparecen el titular y «Contáctanos para cotizar».
 * Los cortes son fracciones del tramo (0–1).
 */
const CORTES_NARRADOR = [0.2, 0.44, 0.62, 0.8];

/** Renglones del resumen del sistema: color del punto y si va resaltado. */
const RESUMEN = [
  { color: MARCA.turquesa, alerta: false },
  { color: MARCA.jade, alerta: false },
  { color: MARCA.cobaltoClaro, alerta: true },
  { color: MARCA.azul, alerta: false },
];

/** Renglones del Excel que se ven duplicados y celdas con error. */
const DUPLICADAS = [0, 2];
const ERRORES: [number, number][] = [
  [3, 2],
  [1, 3],
  [4, 4],
  [7, 3],
];

/** Corriente de datos hacia el núcleo: ángulo, distancia de salida, retraso y tono. */
const PARTICULAS = Array.from({ length: 18 }, (_, i) => ({
  ang: i * 20 + (i % 3) * 7,
  r: 150 + ((i * 37) % 70),
  retraso: ((i * 13) % 10) / 14,
  color: [MARCA.jade, MARCA.cobaltoClaro, MARCA.azul][i % 3],
}));

export function ActoLlegada() {
  return (
    <Acto id="inicio" alto={620} altoMovil={520} quieto={1}>
      {(p, reducido) => <Llegada p={p} reducido={reducido} />}
    </Acto>
  );
}

function Llegada({ p, reducido }: { p: MotionValue<number>; reducido: boolean }) {
  const t = useTranslations("home");
  const movil = useEsMovil();
  const tramo = useTramo(p, CORTES_NARRADOR);
  const lineas = t.raw("recorrido.llegada") as string[];

  // 1 → 2: la cámara se acerca a la ventana y la atraviesa.
  const zoomCiudad = useTransform(p, [0, 0.16, 0.3], [1, 1.4, 5.5]);
  const opCiudad = useTransform(p, [0.24, 0.3], [1, 0]);
  const opPista = useTransform(p, [0, 0.05], [1, 0]);
  // 2 → 3: la oficina aparece desde la ventana y luego la cámara va al monitor.
  const opOficina = useTransform(p, [0.22, 0.3, 0.55, 0.6], [0, 1, 1, 0]);
  const escOficina = useTransform(p, [0.22, 0.34], [0.45, 1]);
  const zoomMonitor = useTransform(p, [0.44, 0.6], [1, 2.9]);
  const opMensajes = useTransform(p, [0.3, 0.36, 0.44, 0.5], [0, 1, 1, 0]);
  // 3 → 4: el Excel llena la pantalla; luego sus renglones viajan al núcleo.
  const opExcel = useTransform(p, [0.52, 0.6, 0.74, 0.8], [0, 1, 1, 0]);
  const escExcel = useTransform(p, [0.48, 0.62], [0.42, 1]);
  const opNucleo = useTransform(p, [0.62, 0.66, 0.78, 0.84], [0, 1, 1, 0]);
  const escNucleo = useTransform(p, [0.62, 0.68, 0.84], [0.6, 1, 1.15]);
  // 4: se arma el sistema y aparece el titular.
  const opSistema = useTransform(p, [0.76, 0.86], [0, 1]);
  const escSistema = useTransform(p, [0.76, 0.86], [0.88, 1]);
  // En el teléfono el sistema se ve armado y luego cede el lugar al titular.
  const opSistemaMovil = useTransform(p, [0.76, 0.84, 0.88, 0.94], [0, 1, 1, 0]);
  const ySistemaMovil = useTransform(p, [0.88, 0.95], [0, 150]);
  const opTitular = useTransform(p, [0.84, 0.94], [0, 1]);
  const yTitular = useTransform(p, [0.84, 0.94], [28, 0]);
  // Mientras el titular no se ve, sus botones no se pueden tocar por accidente.
  const toqueTitular = useTransform(opTitular, (v) => (v < 0.5 ? "none" : "auto"));

  return (
    <>
      {/* Las luces de escenario quedan detrás: se ven cuando la cámara sale a la interfaz. */}
      <Escenario variante="inicio" />

      {reducido ? (
        <Ciudad movil={movil} className="pointer-events-none absolute inset-0 -z-10 h-full w-full opacity-30" />
      ) : (
        <>
          <motion.div aria-hidden className="pointer-events-none absolute inset-0" style={{ opacity: opCiudad }}>
            <Ciudad zoom={zoomCiudad} movil={movil} className="h-full w-full" />
          </motion.div>

          <motion.div
            aria-hidden
            className="pointer-events-none absolute inset-0"
            style={{ opacity: opOficina, scale: escOficina }}
          >
            <Oficina zoom={zoomMonitor} movil={movil} className="h-full w-full" />
            <Mensajes opacidad={opMensajes} />
          </motion.div>

          <motion.div
            aria-hidden
            className="pointer-events-none absolute inset-0 grid place-items-center px-3"
            style={{ opacity: opExcel, scale: escExcel }}
          >
            <Excel p={p} />
          </motion.div>

          <motion.div
            aria-hidden
            className="pointer-events-none absolute inset-0 grid place-items-center"
            style={{ opacity: opNucleo, scale: escNucleo }}
          >
            <Nucleo />
          </motion.div>

          <motion.div
            aria-hidden
            className="pointer-events-none absolute inset-x-0 bottom-[12svh] flex flex-col items-center gap-2 text-foreground-subtle"
            style={{ opacity: opPista }}
          >
            <span className="font-mono text-[11px] tracking-[0.3em] uppercase">{t("recorrido.desliza")}</span>
            <ChevronDown size={18} className="nw-float" />
          </motion.div>
        </>
      )}

      <NarradorActo texto={lineas[reducido ? lineas.length - 1 : tramo]} />

      {/* Acto 4: el titular y el sistema ya ordenado. */}
      <div className="relative mx-auto grid h-full w-full max-w-7xl items-center gap-10 px-6 pt-24 pb-10 sm:px-8 lg:grid-cols-[minmax(0,1.1fr)_minmax(0,1fr)] lg:px-16">
        <motion.div
          className="relative z-10 min-w-0"
          style={{ opacity: opTitular, y: yTitular, pointerEvents: toqueTitular }}
        >
          <h1 className="relative text-[clamp(38px,5.2vw,70px)] leading-[1.04] font-semibold tracking-[-0.03em] text-foreground">
            {t.rich("hero.title", {
              grad: (trozo) => <span className="text-gradient-brand">{trozo}</span>,
            })}
            <Brillo />
          </h1>
          <p className="mt-5 max-w-[520px] text-[clamp(17px,1.5vw,20px)] text-foreground-muted">
            {t("hero.subtitle")}
          </p>
          <div className="mt-7 flex flex-wrap gap-3.5">
            <ConHalo>
              <Link
                href="/contacto"
                className="relative inline-flex min-h-13 items-center gap-2.5 rounded-full bg-action px-7 text-base font-semibold text-on-action shadow-[0_18px_56px_-14px_rgb(83_105_242/0.7)] transition-[translate,background-color] hover:-translate-y-0.5 hover:bg-action-hover active:bg-action-active"
              >
                {t("cta")}
                <ArrowRight aria-hidden size={18} />
              </Link>
            </ConHalo>
            <a
              href="#demo"
              className="inline-flex min-h-13 items-center gap-2.5 rounded-full border border-border-strong bg-foreground/[0.04] px-6 text-base font-medium text-foreground transition-colors hover:bg-foreground/[0.08]"
            >
              <Play aria-hidden size={18} />
              {t("hero.ver")}
            </a>
          </div>
        </motion.div>

        <motion.div
          className="absolute inset-x-4 top-1/2 -translate-y-1/2 sm:static sm:inset-auto sm:translate-y-0 lg:justify-self-end"
          style={movil ? { opacity: opSistemaMovil, y: ySistemaMovil } : { opacity: opSistema, scale: escSistema }}
        >
          <div className="w-full max-w-[520px]">
            <Sistema />
            <DatosDeEjemplo className="mt-2.5 text-center" />
          </div>
        </motion.div>
      </div>
    </>
  );
}

/** Mensajes sueltos alrededor del escritorio: el celular no para. */
function Mensajes({ opacidad }: { opacidad: MotionValue<number> }) {
  const t = useTranslations("home.hero.caos");
  const piezas = [
    { pos: "right-[6%] top-[30%] sm:right-[10%] sm:top-[34%]", giro: 3, de: "waVentasDe", texto: "waVentas" },
    { pos: "left-[5%] top-[24%] sm:left-[16%] sm:top-[22%]", giro: -3, texto: "factura", Icono: File },
    { pos: "right-[4%] bottom-[24%] sm:right-[16%] sm:bottom-[30%]", giro: -2, de: "waAlmacenDe", texto: "waAlmacen" },
    { pos: "left-[6%] bottom-[22%] max-sm:hidden sm:left-[22%] sm:bottom-[34%]", giro: 2, texto: "correo", Icono: Mail },
  ];
  return (
    <motion.div className="absolute inset-0" style={{ opacity: opacidad }}>
      {piezas.map((m) => (
        <div key={m.texto} className={cn("absolute", m.pos)} style={{ transform: `rotate(${m.giro}deg)` }}>
          <div
            className={cn(
              "nw-float max-w-[220px] border border-border bg-ink-900/95 px-3.5 py-2.5 text-xs text-foreground shadow-[0_18px_40px_-18px_rgba(0,0,0,0.9)] sm:max-w-[260px] sm:text-[13px]",
              m.de ? "rounded-[14px_14px_14px_4px]" : "flex items-center gap-2 rounded-[12px]",
            )}
          >
            {m.de ? (
              <>
                <span className="block text-[11px] font-semibold text-accent">{t(m.de)}</span>
                {t(m.texto)}
              </>
            ) : (
              <>
                {m.Icono && <m.Icono aria-hidden size={16} color={MARCA.enlace} strokeWidth={1.8} />}
                {t(m.texto)}
              </>
            )}
          </div>
        </div>
      ))}
    </motion.div>
  );
}

/** El Excel de la empresa en la pantalla; sus renglones viajan al núcleo. */
function Excel({ p }: { p: MotionValue<number> }) {
  const t = useTranslations("home");
  const columnas = t.raw("recorrido.excel.columnas") as string[];
  const filas = t.raw("recorrido.excel.filas") as string[][];
  return (
    <div className="w-full max-w-[920px] overflow-hidden rounded-[16px] border border-border-strong bg-[#0e1830] shadow-[0_40px_120px_-40px_rgba(0,0,0,0.9)]">
      <div className="flex items-center gap-2 border-b border-border bg-ink-800 px-4 py-2.5">
        <span className="size-2.5 rounded-full bg-foreground/20" />
        <span className="size-2.5 rounded-full bg-foreground/20" />
        <span className="size-2.5 rounded-full bg-foreground/20" />
        <span className="ml-3 truncate font-mono text-xs text-foreground-muted">{t("hero.caos.excel")}</span>
      </div>
      <div className="relative px-2 py-2 sm:px-3">
        <div className={cn(COLUMNAS, "h-8 border-b border-border text-foreground-subtle")}>
          {columnas.map((c, i) => (
            <span key={c} className={cn("truncate", i === 5 && "max-sm:hidden")}>
              {c}
            </span>
          ))}
        </div>
        {filas.map((fila, i) => (
          <Renglon key={i} p={p} i={i} total={filas.length} fila={fila} />
        ))}
      </div>
    </div>
  );
}

/** Rejilla de columnas del Excel (en el teléfono sin «Notas»). */
const COLUMNAS =
  "grid grid-cols-[1.6fr_1fr_1fr_0.8fr_1.2fr] items-center gap-2 px-2 font-mono text-[11px] sm:grid-cols-[1.6fr_0.9fr_1fr_0.8fr_1.1fr_1.4fr] sm:text-xs";

/** Altura de cada renglón del Excel (px): sirve para calcular cuánto viaja al centro. */
const ALTO_RENGLON = 36;

function Renglon({ p, i, total, fila }: { p: MotionValue<number>; i: number; total: number; fila: string[] }) {
  const inicio = 0.64 + (i % 4) * 0.012;
  const destino = (total / 2 - i - 0.5) * ALTO_RENGLON;
  const y = useTransform(p, [inicio, inicio + 0.09], [0, destino]);
  const scaleX = useTransform(p, [inicio, inicio + 0.09], [1, 0.08]);
  const opacity = useTransform(p, [inicio + 0.05, inicio + 0.1], [1, 0]);
  return (
    <motion.div
      className={cn(
        COLUMNAS,
        "h-9 rounded-md text-foreground-muted",
        DUPLICADAS.includes(i) && "bg-brand-cobalt/[0.14] text-foreground",
      )}
      style={{ y, scaleX, opacity }}
    >
      {fila.map((celda, c) => {
        const error = ERRORES.some(([f, col]) => f === i && col === c);
        return (
          <span
            key={c}
            className={cn("truncate", c === 5 && "max-sm:hidden", error && "rounded bg-rose-400/15 px-1 text-rose-300")}
          >
            {celda}
          </span>
        );
      })}
    </motion.div>
  );
}

/** El núcleo: el isotipo recibe la corriente de datos y la procesa. */
function Nucleo() {
  return (
    <div className="relative grid place-items-center">
      <span
        className="nw-halo -inset-16"
        style={{
          background: "radial-gradient(closest-side, rgb(113 199 164 / 0.45), rgb(83 105 242 / 0.22) 60%, transparent)",
        }}
      />
      {PARTICULAS.map((q) => (
        <span
          key={q.ang}
          className="nw-particula"
          style={
            {
              "--ang": `${q.ang}deg`,
              "--r": `${q.r}px`,
              animationDelay: `${q.retraso}s`,
              background: `linear-gradient(90deg, ${q.color}, transparent)`,
            } as CSSProperties
          }
        />
      ))}
      <span className="relative grid size-[104px] place-items-center rounded-full bg-ink-950/85 ring-1 ring-border">
        <span className="nw-orbita" />
        <Isotipo size={64} ariaLabel="" />
      </span>
    </div>
  );
}

/** El sistema ya ordenado: el resumen del día. */
function Sistema() {
  const t = useTranslations("home.hero.resumen");
  const items = t.raw("items") as { texto: string; accion: string }[];
  return (
    <div className="relative w-full overflow-hidden rounded-[20px] border border-border bg-ink-900 shadow-[0_40px_120px_-40px_rgba(0,0,0,0.85)]">
      <AnilloLuz />
      <Escaneo />
      <Esquinas />
      <div className="flex items-center justify-between border-b border-border px-[18px] py-3.5">
        <span className="inline-flex items-center gap-2 text-[13px] font-semibold">
          <Punto color={MARCA.jade} pulso />
          {t("sistema")}
        </span>
        <span className="text-xs text-foreground-subtle">{t("hora")}</span>
      </div>
      <div className="flex flex-col gap-2.5 p-4 sm:p-5">
        <p className="mb-1.5 text-lg font-semibold">{t("saludo")}</p>
        {items.map((item, i) => (
          <div
            key={item.texto}
            className={cn(
              "flex items-center gap-3 rounded-xl border px-3.5 py-3 text-sm",
              RESUMEN[i].alerta ? "border-brand-cobalt/50 bg-brand-cobalt/[0.12]" : "border-border bg-foreground/[0.04]",
            )}
          >
            <Punto color={RESUMEN[i].color} />
            <span className="flex-1">{item.texto}</span>
            <span className={cn("text-xs font-semibold", RESUMEN[i].alerta ? "text-link" : "text-accent")}>
              {item.accion}
            </span>
          </div>
        ))}
      </div>
    </div>
  );
}
