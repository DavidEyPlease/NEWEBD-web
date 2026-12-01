"use client";

import { useRef, useState, type ReactNode } from "react";
import { useInView, useMotionValueEvent, useScroll, motion, type MotionValue } from "framer-motion";
import { Check, TriangleAlert } from "lucide-react";
import { useTranslations } from "next-intl";

import { Isotipo } from "@/components/brand/isotipo";
import { AnilloLuz, Escaneo, Escenario, Esquinas } from "@/components/efectos/luces";
import { Narrador } from "@/components/efectos/sistema";
import { DEMO_PESTANAS, DEMO_PREGUNTAS, medir } from "@/lib/analitica";
import { useClock } from "@/lib/hooks/use-clock";
import { cn } from "@/lib/utils";

import {
  Acto,
  DatosDeEjemplo,
  GRAD_MARCA,
  MARCA,
  Pestana,
  Punto,
  irAlActo,
  teclasDePestanas,
  useEsMovil,
  useMenosMovimiento,
} from "./comun";

/*
 * Acto 5 · «Mira a la IA trabajar»: adentro del sistema, la demo avanza con el
 * scroll en cuatro tiempos (factura, plan del día, pago duplicado, chat).
 * La línea de tiempo de cada tiempo va en ticks (como el diseño aprobado del
 * 2026-11-03); aquí los ticks los pone el scroll. Los botones siguen sirviendo.
 */
/** Momento en que aparece cada campo de la factura. */
const T_CAMPOS = [8, 13, 18, 23, 28];
/** Momento en que aparece cada renglón del plan del día. */
const T_PLAN = [6, 13, 20, 27];
/** Fondo de cada número del plan, de cobalto a jade (con número oscuro, legible en los cuatro). */
const COLOR_PLAN = [MARCA.cobaltoClaro, MARCA.azul, MARCA.turquesa, MARCA.jade];
/** Renglones de pago que son el mismo pago repetido. */
const DUPLICADO = [true, false, false, true];
/** Pausa de «pensando» antes de que la IA escriba. */
const PENSAR = 8;
/** Letras por tick al escribir la respuesta. */
const LETRAS = 3;
/** Ticks que recorre cada tiempo de la demo a lo largo de su tramo de scroll. */
const TICKS = [40, 32, 30, 60];
/** Fracción de cada tramo en la que ya se ve completo (lo demás es pausa para leer). */
const LLENO = 0.8;

type Estado = {
  confirmado: boolean;
  duplicado: null | "detenido" | "correcto";
  pregunta: number | null;
  desde: number;
};

const INICIAL: Estado = { confirmado: false, duplicado: null, pregunta: null, desde: 0 };

/** En qué tiempo va la demo y cuántos ticks lleva, según el progreso del tramo. */
function pasoDe(v: number) {
  const pestana = Math.min(3, Math.floor(v * 4));
  const local = Math.min(1, Math.max(0, v * 4 - pestana) / LLENO);
  return { pestana, tiempo: Math.round(local * TICKS[pestana]) };
}

export function ActoDemo() {
  const movil = useEsMovil();
  const reducido = useMenosMovimiento();
  // En el teléfono (y sin movimiento) los cuatro tiempos van uno tras otro.
  if (movil || reducido) return <DemoApilada reducido={reducido} />;
  return (
    <Acto id="demo" alto={480} quieto={0}>
      {(p) => <DemoFija p={p} />}
    </Acto>
  );
}

/** Estado compartido de lo que la persona toca en la demo. */
function useInteraccion(reloj: number) {
  const [e, setE] = useState<Estado>(INICIAL);
  return {
    e,
    confirmar: () => {
      setE((s) => ({ ...s, confirmado: true }));
      medir("demo-confirmar");
    },
    resolver: (r: "detenido" | "correcto") => {
      setE((s) => ({ ...s, duplicado: r }));
      medir("demo-pago", { accion: r === "detenido" ? "detener" : "es-correcto" });
    },
    preguntar: (i: number) => {
      setE((s) => ({ ...s, pregunta: i, desde: reloj }));
      medir("demo-pregunta", { pregunta: DEMO_PREGUNTAS[i] ?? String(i) });
    },
  };
}

/** Escritorio: vista fija; el scroll avanza los cuatro tiempos. */
function DemoFija({ p }: { p: MotionValue<number> }) {
  const t = useTranslations("home.demo");
  const tn = useTranslations("home.narrador");
  const tabs = t.raw("tabs") as string[];
  const [paso, setPaso] = useState(() => pasoDe(p.get()));
  useMotionValueEvent(p, "change", (v) => {
    const n = pasoDe(v);
    if (n.pestana !== paso.pestana || n.tiempo !== paso.tiempo) setPaso(n);
  });
  const reloj = useClock(paso.pestana === 3);
  const { e, confirmar, resolver, preguntar } = useInteraccion(reloj);

  // Elegir una pestaña lleva el scroll a ese tiempo (y se cuenta).
  const elegir = (i: number) => {
    irAlActo("demo", (i + LLENO) / 4);
    medir("demo-pestana", { pestana: DEMO_PESTANAS[i] ?? String(i) });
  };

  return (
    <>
      <Escenario variante="demo" />
      <div className="relative mx-auto flex h-full w-full max-w-7xl flex-col justify-center px-6 pt-20 pb-6 sm:px-8 lg:px-16">
        <h2 className="text-center text-[clamp(30px,3.6vw,48px)] leading-[1.1] font-semibold tracking-[-0.025em]">
          {t("title")}
        </h2>
        <div
          role="tablist"
          aria-label={t("tabsLabel")}
          onKeyDown={(ev) => teclasDePestanas(ev, 4, paso.pestana, elegir)}
          className="mx-auto mt-6 flex flex-wrap justify-center gap-2"
        >
          {tabs.map((nombre, i) => (
            <Pestana key={nombre} activa={paso.pestana === i} controla="demo-panel" onClick={() => elegir(i)}>
              {nombre}
            </Pestana>
          ))}
        </div>
        <div aria-hidden className="mx-auto mt-3.5 h-[3px] w-full max-w-[360px] overflow-hidden rounded-[3px] bg-foreground/[0.08]">
          <motion.div className="h-full origin-left" style={{ scaleX: p, background: GRAD_MARCA }} />
        </div>

        <Panel
          id="demo-panel"
          etiqueta={tabs[paso.pestana]}
          narrador={(tn.raw("demo") as string[])[paso.pestana]}
          className="mt-6 min-h-[410px]"
        >
          <Momento
            pestana={paso.pestana}
            tiempo={paso.tiempo}
            reloj={reloj}
            reducido={false}
            e={e}
            confirmar={confirmar}
            resolver={resolver}
            preguntar={preguntar}
          />
        </Panel>
      </div>
    </>
  );
}

/** Teléfono y «reducir movimiento»: los cuatro tiempos, uno tras otro, en scroll normal. */
function DemoApilada({ reducido }: { reducido: boolean }) {
  const t = useTranslations("home.demo");
  const tabs = t.raw("tabs") as string[];
  return (
    <section id="demo" className="relative isolate overflow-hidden bg-background py-16">
      <Escenario variante="demo" />
      <div className="relative mx-auto w-full max-w-3xl px-5">
        <h2 className="text-center text-[clamp(30px,8vw,48px)] leading-[1.1] font-semibold tracking-[-0.025em]">
          {t("title")}
        </h2>
        <div className="mt-8 flex flex-col gap-10">
          {tabs.map((nombre, i) => (
            <MomentoApilado key={nombre} i={i} nombre={nombre} reducido={reducido} />
          ))}
        </div>
      </div>
    </section>
  );
}

function MomentoApilado({ i, nombre, reducido }: { i: number; nombre: string; reducido: boolean }) {
  const tn = useTranslations("home.narrador");
  const ref = useRef<HTMLDivElement>(null);
  const visible = useInView(ref, { amount: 0.3 });
  // El tiempo avanza mientras el panel cruza la pantalla.
  const { scrollYProgress } = useScroll({ target: ref, offset: ["start 0.95", "start 0.3"] });
  const [tiempo, setTiempo] = useState(0);
  useMotionValueEvent(scrollYProgress, "change", (v) => {
    const n = Math.round(Math.min(1, v) * TICKS[i]);
    if (n !== tiempo) setTiempo(n);
  });
  const reloj = useClock(visible && i === 3 && !reducido);
  const { e, confirmar, resolver, preguntar } = useInteraccion(reloj);

  return (
    <div ref={ref}>
      <p className="mb-3 flex items-center gap-2 font-mono text-xs tracking-[0.2em] text-accent uppercase">
        <span>{String(i + 1).padStart(2, "0")}</span>
        <span className="text-foreground-muted">{nombre}</span>
      </p>
      <Panel etiqueta={nombre} narrador={(tn.raw("demo") as string[])[i]}>
        <Momento
          pestana={i}
          tiempo={reducido ? 999 : tiempo}
          reloj={reloj}
          reducido={reducido}
          e={e}
          confirmar={confirmar}
          resolver={resolver}
          preguntar={preguntar}
        />
      </Panel>
    </div>
  );
}

/** El panel del sistema con su borde de luz, escaneo, esquinas y el narrador. */
function Panel({
  id,
  etiqueta,
  narrador,
  className,
  children,
}: {
  id?: string;
  etiqueta: string;
  narrador: string;
  className?: string;
  children: ReactNode;
}) {
  return (
    <div
      id={id}
      role={id ? "tabpanel" : "group"}
      aria-label={etiqueta}
      className={cn(
        "relative mx-auto w-full max-w-[940px] overflow-hidden rounded-3xl border border-border bg-surface p-5 sm:p-[clamp(20px,3vw,36px)]",
        className,
      )}
    >
      <AnilloLuz />
      <Escaneo />
      <Esquinas />
      {/* NEWEBD narra lo que pasa; en escritorio va arriba, en el margen del panel. */}
      <Narrador texto={narrador} className="relative mb-4 lg:absolute lg:top-2 lg:left-9 lg:mb-0 lg:py-0.5" />
      {children}
      {/* Arriba a la derecha: abajo lo tapa el botón del chat en pantallas bajas. */}
      <DatosDeEjemplo className="mt-6 text-right text-[11px] sm:absolute sm:top-3.5 sm:right-5 sm:mt-0" />
    </div>
  );
}

/** Uno de los cuatro tiempos de la demo. */
function Momento({
  pestana,
  tiempo,
  reloj,
  reducido,
  e,
  confirmar,
  resolver,
  preguntar,
}: {
  pestana: number;
  tiempo: number;
  reloj: number;
  reducido: boolean;
  e: Estado;
  confirmar: () => void;
  resolver: (r: "detenido" | "correcto") => void;
  preguntar: (i: number) => void;
}) {
  if (pestana === 0) return <Captura tiempo={tiempo} confirmado={e.confirmado} onConfirmar={confirmar} />;
  if (pestana === 1) return <Plan tiempo={tiempo} />;
  if (pestana === 2) return <Pagos tiempo={tiempo} resultado={e.duplicado} onResolver={resolver} />;
  return (
    <Chat
      tiempo={tiempo}
      reloj={reloj}
      reducido={reducido}
      pregunta={e.pregunta}
      inicioPregunta={e.desde}
      onPreguntar={preguntar}
    />
  );
}

/* ---------- 1. Captura por ti: la IA lee la factura y llena los campos ---------- */

function Captura({
  tiempo,
  confirmado,
  onConfirmar,
}: {
  tiempo: number;
  confirmado: boolean;
  onConfirmar: () => void;
}) {
  const t = useTranslations("home.demo.captura");
  const campos = t.raw("campos") as { label: string; valor: string }[];
  const escaneando = tiempo < 30;
  const lista = tiempo >= 32 && !confirmado;
  const estado = confirmado ? t("guardada") : escaneando ? t("leyendo") : t("lista");

  return (
    <div className="nw-fade flex flex-wrap items-stretch gap-5 sm:gap-7">
      <div
        data-newebd-surface="light"
        className="relative min-w-0 flex-[1_1_280px] overflow-hidden rounded-[14px] bg-surface p-5 text-foreground sm:p-6"
      >
        <p className="text-[11px] font-bold tracking-[0.2em] text-foreground-muted">{t("documento")}</p>
        <p className="mt-1 text-xl font-bold">{t("folio")}</p>
        <p className="mt-3.5 text-[13px] font-semibold">{t("proveedor")}</p>
        <p className="mt-0.5 text-xs text-foreground-muted">{t("fecha")}</p>
        <div className="mt-[18px] flex justify-between gap-3 border-t border-border pt-3 text-xs">
          <span>{t("concepto")}</span>
          <span>{t("importe")}</span>
        </div>
        <div className="mt-2 flex justify-between text-xs text-foreground-muted">
          <span>{t("iva")}</span>
          <span>{t("ivaMonto")}</span>
        </div>
        <div className="mt-3 flex justify-between border-t border-border pt-3 text-sm font-bold">
          <span>{t("total")}</span>
          <span>{t("totalMonto")}</span>
        </div>
        <div aria-hidden className="mt-[18px] hidden flex-col gap-1.5 sm:flex">
          <span className="h-1.5 w-[90%] rounded-[3px] bg-raised" />
          <span className="h-1.5 w-[70%] rounded-[3px] bg-raised" />
        </div>
        {escaneando && (
          <div
            aria-hidden
            className="nw-scan absolute inset-x-0 h-[3px]"
            style={{
              background: `linear-gradient(90deg, transparent, ${MARCA.cobalto}, ${MARCA.jade}, transparent)`,
              boxShadow: "0 0 24px 6px rgb(59 139 221 / 0.45)",
            }}
          />
        )}
      </div>

      <div className="flex min-w-0 flex-[1_1_320px] flex-col gap-2.5">
        <p className="mb-1 inline-flex items-center gap-2 text-[13px] font-semibold text-foreground-muted">
          <Punto color={MARCA.cobaltoClaro} pulso />
          {estado}
        </p>
        {campos.map((c, i) => {
          const listo = tiempo >= T_CAMPOS[i];
          return (
            <div
              key={c.label}
              className="flex min-h-11 items-center gap-3 rounded-xl border border-foreground/10 bg-foreground/[0.03] px-3.5 py-2.5"
            >
              <span className="w-[76px] flex-none text-xs text-foreground-subtle sm:w-[92px]">{c.label}</span>
              {listo ? (
                <span className="nw-in flex-1 text-sm font-medium">{c.valor}</span>
              ) : (
                <span aria-hidden className="nw-pulse h-2 max-w-[140px] flex-1 rounded bg-foreground/[0.12]" />
              )}
            </div>
          );
        })}
        {!lista && !confirmado && <span aria-hidden className="mt-1.5 block min-h-11" />}
        {lista && (
          <button
            type="button"
            onClick={onConfirmar}
            className="nw-in mt-1.5 inline-flex min-h-11 cursor-pointer items-center gap-2 self-start rounded-full bg-action px-[22px] text-sm font-semibold text-on-action transition-colors hover:bg-action-hover active:bg-action-active"
          >
            {t("confirmar")}
          </button>
        )}
        {confirmado && (
          <p className="nw-in mt-1.5 inline-flex items-center gap-2.5 text-sm font-semibold text-accent">
            <Check aria-hidden size={18} strokeWidth={2.4} />
            {t("confirmado")}
          </p>
        )}
      </div>
    </div>
  );
}

/* ---------- 2. Qué toca hoy: la IA arma el plan del día ---------- */

function Plan({ tiempo }: { tiempo: number }) {
  const t = useTranslations("home.demo.plan");
  const items = t.raw("items") as { texto: string; accion: string }[];
  return (
    <div className="nw-fade mx-auto max-w-[620px]">
      <p className="inline-flex items-center gap-2 text-[13px] font-semibold text-foreground-muted">
        <Punto color={MARCA.jade} pulso />
        {t("estado")}
      </p>
      <p className="mt-3 mb-[18px] text-[22px] font-semibold">{t("saludo")}</p>
      <div className="flex flex-col gap-2.5">
        {/* Los renglones guardan su lugar antes de aparecer: la página no brinca. */}
        {items.map((item, i) =>
          tiempo >= T_PLAN[i] ? (
            <div
              key={item.texto}
              className="nw-in flex items-center gap-3.5 rounded-[14px] border border-foreground/10 bg-foreground/[0.04] px-4 py-3.5"
            >
              <span
                aria-hidden
                className="inline-flex size-[30px] flex-none items-center justify-center rounded-[9px] text-[13px] font-bold text-ink-950"
                style={{ background: COLOR_PLAN[i] }}
              >
                {i + 1}
              </span>
              <span className="flex-1 text-[15px]">{item.texto}</span>
              <span className="text-xs font-semibold text-accent">{item.accion}</span>
            </div>
          ) : (
            <div key={item.texto} aria-hidden className="invisible flex items-center gap-3.5 rounded-[14px] border px-4 py-3.5">
              <span className="size-[30px] flex-none" />
              <span className="flex-1 text-[15px]">{item.texto}</span>
              <span className="text-xs">{item.accion}</span>
            </div>
          ),
        )}
      </div>
    </div>
  );
}

/* ---------- 3. Lo que no cuadra: la IA detecta un pago duplicado ---------- */

function Pagos({
  tiempo,
  resultado,
  onResolver,
}: {
  tiempo: number;
  resultado: null | "detenido" | "correcto";
  onResolver: (r: "detenido" | "correcto") => void;
}) {
  const t = useTranslations("home.demo.pagos");
  const filas = t.raw("filas") as { dia: string; folio: string; proveedor: string; monto: string }[];
  const resaltar = tiempo >= 15;
  const alerta = tiempo >= 22 && !resultado;

  return (
    <div className="nw-fade mx-auto max-w-[680px]">
      <p className="mb-4 text-[13px] font-semibold text-foreground-muted">{t("titulo")}</p>
      <div className="flex flex-col gap-2">
        {filas.map((f, i) => {
          const marcado = DUPLICADO[i] && resaltar;
          return (
            <div
              key={`${f.dia}-${f.folio}`}
              className={cn(
                "flex items-center gap-2.5 rounded-xl border px-3.5 py-3 text-sm transition-colors duration-[400ms] sm:gap-3 sm:px-4",
                marcado
                  ? "border-brand-cobalt/60 bg-brand-cobalt/[0.14]"
                  : "border-border bg-foreground/[0.03]",
              )}
            >
              <span className="w-9 flex-none text-xs text-foreground-subtle sm:w-11">{f.dia}</span>
              <span className="w-[60px] flex-none font-semibold sm:w-16">{f.folio}</span>
              <span className="min-w-0 flex-1 truncate text-foreground-muted">{f.proveedor}</span>
              <span className="flex-none font-semibold">{f.monto}</span>
            </div>
          );
        })}
      </div>

      <div className="min-h-[150px] sm:min-h-[92px]">
        {alerta && (
          <div className="nw-in mt-[18px] flex flex-wrap items-center gap-3.5 rounded-[14px] border border-brand-cobalt/60 bg-brand-cobalt/[0.14] px-[18px] py-4">
            <TriangleAlert aria-hidden size={22} color={MARCA.enlace} strokeWidth={2} />
            <span className="min-w-[200px] flex-1 text-sm font-medium">{t("alerta")}</span>
            <button
              type="button"
              onClick={() => onResolver("detenido")}
              className="min-h-10 cursor-pointer rounded-full bg-action px-4 text-[13px] font-semibold text-on-action transition-colors hover:bg-action-hover active:bg-action-active"
            >
              {t("detener")}
            </button>
            <button
              type="button"
              onClick={() => onResolver("correcto")}
              className="min-h-10 cursor-pointer rounded-full border border-foreground/25 bg-transparent px-4 text-[13px] font-semibold text-foreground"
            >
              {t("correcto")}
            </button>
          </div>
        )}
        {resultado && (
          <p className="nw-in mt-[18px] inline-flex items-center gap-2.5 text-sm font-semibold text-accent">
            <Check aria-hidden size={18} strokeWidth={2.4} />
            {resultado === "detenido" ? t("detenido") : t("marcado")}
          </p>
        )}
      </div>
    </div>
  );
}

/* ---------- 4. Pregúntale: chat con respuestas que se escriben ---------- */

function Chat({
  tiempo,
  reloj,
  reducido,
  pregunta,
  inicioPregunta,
  onPreguntar,
}: {
  tiempo: number;
  reloj: number;
  reducido: boolean;
  pregunta: number | null;
  inicioPregunta: number;
  onPreguntar: (i: number) => void;
}) {
  const t = useTranslations("home.demo.chat");
  const preguntas = t.raw("preguntas") as { q: string; a: string }[];

  // Sin que nadie toque, a los 0.6 s se hace sola la primera pregunta.
  const actual = pregunta ?? (tiempo >= 6 ? 0 : null);
  const transcurrido = reducido ? 999 : pregunta != null ? reloj - inicioPregunta : tiempo - 6;
  const pensando = actual != null && transcurrido >= 0 && transcurrido < PENSAR;
  const completa = actual != null ? preguntas[actual].a : "";
  const letras = Math.max(0, (transcurrido - PENSAR) * LETRAS);
  const escribiendo = letras < completa.length;

  return (
    <div className="nw-fade mx-auto flex max-w-[680px] flex-col gap-3.5">
      <div className="flex flex-wrap gap-2">
        {preguntas.map((p, i) => {
          const activa = actual === i;
          return (
            <button
              key={p.q}
              type="button"
              aria-pressed={activa}
              onClick={() => onPreguntar(i)}
              className={cn(
                "min-h-10 cursor-pointer rounded-full border px-4 py-2 text-left text-[13px] font-medium text-foreground transition-colors",
                activa
                  ? "border-accent/70 bg-accent/[0.14]"
                  : "border-border-strong bg-foreground/[0.04] hover:bg-foreground/[0.08]",
              )}
            >
              {p.q}
            </button>
          );
        })}
      </div>

      <div className="flex min-h-[250px] flex-col gap-3 pt-2">
        {actual != null && (
          <div
            key={`q-${actual}`}
            className="nw-in max-w-[80%] self-end rounded-[16px_16px_4px_16px] bg-action px-4 py-3 text-[15px] text-on-action"
          >
            {preguntas[actual].q}
          </div>
        )}
        {pensando && (
          <div
            role="status"
            aria-label={t("pensando")}
            className="inline-flex gap-1.5 self-start rounded-[16px_16px_16px_4px] bg-ink-800 px-4 py-3.5"
          >
            {[0, 0.2, 0.4].map((d) => (
              <span
                key={d}
                aria-hidden
                className="nw-pulse size-[7px] rounded-full bg-foreground-muted"
                style={{ animationDelay: `${d}s` }}
              />
            ))}
          </div>
        )}
        {actual != null && transcurrido >= PENSAR && (
          <div className="flex max-w-[85%] items-start gap-3 self-start">
            <Isotipo size={30} ariaLabel="NEWEBD" className="mt-2 flex-none" />
            <div className="rounded-[16px_16px_16px_4px] bg-ink-800 px-4 py-3 text-[15px] leading-[1.55]">
              {completa.slice(0, letras)}
              {escribiendo && (
                <span
                  aria-hidden
                  className="nw-caret ml-0.5 inline-block h-4 w-0.5 bg-accent align-[-2px]"
                />
              )}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
