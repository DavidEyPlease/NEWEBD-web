"use client";

import { useRef, type CSSProperties, type ReactNode } from "react";
import { motion, useInView, useScroll, useTransform, type MotionStyle } from "framer-motion";
import { ArrowRight, CreditCard, Package, TrendingUp } from "lucide-react";
import { useTranslations } from "next-intl";

import { AnilloLuz, Brillo, Esquinas } from "@/components/efectos/luces";
import { Decodifica, Narrador } from "@/components/efectos/sistema";
import { Link } from "@/i18n/navigation";
import { medir } from "@/lib/analitica";
import { CASO_VEGEMEX_BORRADOR } from "@/lib/content/caso-vegemex-borrador";
import { cn } from "@/lib/utils";

import { DatosDeEjemplo, GRAD_CIFRAS, GRAD_MARCA, MARCA, Punto, useEsMovil, useMenosMovimiento } from "./comun";
import { MomentoVivo } from "./demo";
import { NucleoRespaldo } from "./nucleo-lienzo";

/*
 * Capítulos del home después de la entrada (pedido de David, 2026-12-01:
 * «más corto y siempre atado al isotipo»). Cada capítulo marca con
 * `data-capitulo` su sección, con `data-nucleo-ancla` dónde se pone el núcleo
 * y con `data-nucleo-hilo` los paneles a los que el núcleo tiende hilos de luz
 * (nucleo-lienzo.tsx). Las interfaces van en perspectiva, iluminadas y se
 * enderezan con el scroll; con «reducir movimiento» quedan quietas.
 */

/* ---------- Piezas comunes ---------- */

/**
 * Valores fijos para «reducir movimiento». Hace falta darlos explícitos: el
 * servidor pinta el primer cuadro de la animación (opacidad 0) y Framer no lo
 * quita solo si después se le pasa `style={undefined}`.
 */
const QUIETA: MotionStyle = { rotateX: 0, rotateY: 0, y: 0, opacity: 1 };

/**
 * Interfaz en perspectiva: entra inclinada, se endereza al centro de la
 * pantalla y la cruza un barrido de luz. `lado` inclina hacia el núcleo.
 */
export function Pantalla({
  lado = 0,
  hilo = true,
  className,
  children,
}: {
  lado?: -1 | 0 | 1;
  hilo?: boolean;
  className?: string;
  children: ReactNode;
}) {
  const ref = useRef<HTMLDivElement>(null);
  const reducido = useMenosMovimiento();
  // En el teléfono la pantalla es angosta: menos giro lateral para que se lea.
  const giro = useEsMovil() ? lado * 0.45 : lado;
  const { scrollYProgress } = useScroll({ target: ref, offset: ["start end", "end start"] });
  // Derivado en JavaScript a propósito: si no, Framer «acelera» con líneas de
  // tiempo nativas del navegador que dentro de vistas sticky calculan mal.
  const v = useTransform(scrollYProgress, (x) => x);
  const rotateX = useTransform(v, [0, 0.45, 1], [18, 0, -8]);
  const rotateY = useTransform(v, [0, 0.45, 1], [giro * 16, 0, giro * -6]);
  const y = useTransform(v, [0, 0.45, 1], [70, 0, -30]);
  const opacity = useTransform(v, [0, 0.2, 0.9, 1], [0, 1, 1, 0.5]);
  const luz = useTransform(v, [0.22, 0.6], ["-120%", "120%"]);
  const estilo = { rotateX, rotateY, y, opacity, "--luz": luz } as MotionStyle;

  return (
    <div ref={ref} className={cn("nwe-pantalla", className)} data-nucleo-hilo={hilo ? "" : undefined}>
      <motion.div className="nwe-pantalla__cara" style={reducido ? QUIETA : estilo}>
        {children}
        {!reducido && <span aria-hidden className="nwe-pantalla__luz" />}
      </motion.div>
    </div>
  );
}

/** Encabezado de capítulo: número, nombre, título y bajada. */
function Encabezado({
  numero,
  kicker,
  titulo,
  bajada,
  centrado = false,
  className,
}: {
  numero: string;
  kicker: string;
  titulo: string;
  bajada?: string;
  centrado?: boolean;
  className?: string;
}) {
  return (
    <div className={cn(centrado && "text-center", className)}>
      <p className={cn("flex items-center gap-2.5 font-mono text-xs tracking-[0.22em] text-accent uppercase", centrado && "justify-center")}>
        <span>{numero}</span>
        <span aria-hidden className="h-px w-8" style={{ background: GRAD_MARCA }} />
        <span className="text-foreground-muted">{kicker}</span>
      </p>
      <h2 className="mt-4 text-[clamp(32px,4vw,54px)] leading-[1.06] font-semibold tracking-[-0.03em] text-balance">{titulo}</h2>
      {bajada && <p className={cn("mt-4 max-w-xl text-[17px] text-foreground-muted", centrado && "mx-auto")}>{bajada}</p>}
    </div>
  );
}

/** Lugar del núcleo dentro del capítulo (el lienzo 3D lo dibuja ahí). */
function Ancla({ tam, tamMovil, className, libre = false }: { tam: number; tamMovil?: number; className?: string; libre?: boolean }) {
  return (
    <div
      aria-hidden
      data-nucleo-ancla=""
      data-nucleo-tam={tam}
      data-nucleo-tam-movil={tamMovil}
      data-nucleo-libre={libre ? "" : undefined}
      className={cn("pointer-events-none grid place-items-center", className)}
    >
      {/* Sin 3D (cargando, sin WebGL o «reducir movimiento»), el núcleo plano. */}
      <NucleoRespaldo ancho={Math.round(tam * 0.75)} className="max-h-full w-auto" />
    </div>
  );
}

/* ---------- 1 · Lo que hace la IA adentro ---------- */

export function CapituloIA() {
  const t = useTranslations("home.demo");
  const reducido = useMenosMovimiento();
  const tabs = t.raw("tabs") as string[];
  return (
    <section id="demo" data-capitulo="ia" className="nwe-capa py-20 sm:py-28">
      <div className="mx-auto w-full max-w-7xl px-5 sm:px-8 lg:grid lg:grid-cols-[minmax(0,0.8fr)_minmax(0,1.3fr)] lg:gap-14 lg:px-16">
        <div className="lg:sticky lg:top-0 lg:flex lg:h-svh lg:flex-col lg:justify-center">
          <Encabezado numero="01" kicker={t("kicker")} titulo={t("title")} bajada={t("bajada")} />
          <Ancla tam={230} tamMovil={120} className="mt-6 h-[110px] lg:mt-10 lg:h-[230px]" />
        </div>
        <div className="mt-4 flex flex-col gap-14 lg:mt-0 lg:gap-20 lg:py-[16svh]">
          {tabs.map((nombre, i) => (
            <Pantalla key={nombre} lado={-1}>
              <MomentoVivo i={i} nombre={nombre} reducido={reducido} />
            </Pantalla>
          ))}
        </div>
      </div>
    </section>
  );
}

/* ---------- 2 · Todas las áreas, conectadas al núcleo ---------- */

const JADE = `linear-gradient(90deg, ${MARCA.turquesa}, ${MARCA.jade})`;
const AZUL = `linear-gradient(90deg, ${MARCA.azul}, ${MARCA.turquesa})`;
const COBALTO = `linear-gradient(90deg, ${MARCA.cobalto}, ${MARCA.azul})`;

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

type Area = { nombre: string; periodo: string; barras: { label: string; valor: string }[]; aviso: string };

export function CapituloAreas() {
  const t = useTranslations("home.areas");
  const tn = useTranslations("home.narrador");
  const areas = t.raw("items") as Area[];
  const giros = t.raw("giros") as string[];
  const LADOS = [1, 0, -1] as const;
  return (
    <section id="areas" data-capitulo="areas" className="nwe-capa py-20 sm:py-28">
      <div className="mx-auto w-full max-w-7xl px-5 sm:px-8 lg:px-16">
        <Encabezado numero="02" kicker={t("kicker")} titulo={t("title")} bajada={t("bajada")} centrado />
        <Ancla libre tam={210} tamMovil={130} className="mx-auto my-6 h-[130px] w-[200px] sm:my-10 sm:h-[200px]" />
        <div className="grid gap-6 lg:grid-cols-3 lg:gap-8">
          {areas.map((a, i) => (
            <Pantalla key={a.nombre} lado={LADOS[i]}>
              <TarjetaArea area={a} i={i} narrador={(tn.raw("areas") as string[])[i]} />
            </Pantalla>
          ))}
        </div>
        <DatosDeEjemplo className="mt-3 text-right" />
        <div className="mt-12 text-center">
          <p className="text-[13px] font-medium text-foreground-subtle">{t("girosLabel")}</p>
          <ul className="mt-3 flex flex-wrap justify-center gap-2">
            {giros.map((g) => (
              <li key={g} className="rounded-full border border-foreground/[0.12] bg-background/40 px-3.5 py-1.5 text-[13px] text-foreground-muted">
                {g}
              </li>
            ))}
          </ul>
        </div>
      </div>
    </section>
  );
}

function TarjetaArea({ area, i, narrador }: { area: Area; i: number; narrador: string }) {
  const ref = useRef<HTMLDivElement>(null);
  const visto = useInView(ref, { amount: 0.4, once: true });
  const { Icono, color } = AREAS[i];
  const jade = AREAS[i].aviso === "jade";
  return (
    <div ref={ref} className="relative overflow-hidden rounded-[22px] border border-border bg-surface p-5 sm:p-6">
      <AnilloLuz />
      <Esquinas />
      <div className="flex items-center gap-3">
        <span className="grid size-10 place-items-center rounded-xl bg-foreground/[0.05] ring-1 ring-border">
          <Icono aria-hidden size={20} color={color} strokeWidth={1.8} />
        </span>
        <div className="min-w-0">
          <h3 className="text-[17px] font-semibold">{area.nombre}</h3>
          <p className="text-xs text-foreground-subtle">{area.periodo}</p>
        </div>
        <span className="ml-auto inline-flex items-center gap-1.5 font-mono text-[11px] text-accent">
          <Punto color={MARCA.jade} pulso />
          IA
        </span>
      </div>
      <div className="mt-5 flex flex-col gap-3.5">
        {area.barras.map((b, j) => {
          const barra = BARRAS[i][j];
          const alerta = "alerta" in barra && barra.alerta;
          return (
            <div key={b.label}>
              <div className="mb-1.5 flex justify-between gap-3 text-[13px]">
                <span>{b.label}</span>
                <span className={alerta ? "text-link" : "text-foreground-subtle"}>{b.valor}</span>
              </div>
              <div className="h-2 rounded bg-foreground/[0.08]">
                {visto && (
                  <div
                    className="nw-grow h-full rounded"
                    style={{ width: `${barra.ancho}%`, background: barra.fondo, animationDelay: `${0.15 * j}s` }}
                  />
                )}
              </div>
            </div>
          );
        })}
      </div>
      <div
        className={cn(
          "mt-5 flex items-center gap-2.5 rounded-xl border px-3.5 py-3 text-[13px]",
          jade ? "border-accent/40 bg-accent/[0.08]" : "border-brand-cobalt/50 bg-brand-cobalt/[0.12]",
        )}
      >
        <Punto color={jade ? MARCA.jade : MARCA.cobaltoClaro} pulso />
        {area.aviso}
      </div>
      <Narrador texto={narrador} estado={false} className="mt-4" />
    </div>
  );
}

/* ---------- 3 · Casos ---------- */

/*
 * Las cifras de Vegemex NO se publican mientras CASO_VEGEMEX_BORRADOR sea true
 * (falta validarlas y el permiso escrito de Vegemex): ni siquiera viajan en
 * los textos (home.casos.items[0].metricas va vacío) y «Ver el caso» lleva a su
 * ficha del portafolio. Eyplease sí lleva cifras, que se «decodifican».
 */
const CON_CIFRAS = [!CASO_VEGEMEX_BORRADOR, true];
const ENLACES = [
  CASO_VEGEMEX_BORRADOR ? ({ pathname: "/portafolio/[slug]", params: { slug: "vegemex" } } as const) : "/casos/vegemex",
  { pathname: "/portafolio/[slug]", params: { slug: "eyplease" } },
] as const;

type Caso = { tab: string; tag: string; titulo: string; metricas: { valor: string; label: string }[] };

export function CapituloCasos() {
  const t = useTranslations("home.casos");
  const tn = useTranslations("home.narrador");
  const casos = t.raw("items") as Caso[];
  return (
    <section id="casos" data-capitulo="casos" className="nwe-capa py-20 sm:py-28">
      <div className="mx-auto w-full max-w-7xl px-5 sm:px-8 lg:px-16">
        <Encabezado numero="03" kicker={t("kicker")} titulo={t("title")} centrado />
        <Ancla libre tam={190} tamMovil={120} className="mx-auto my-6 h-[120px] w-[200px] sm:my-10 sm:h-[180px]" />
        <div className="grid gap-6 lg:grid-cols-2 lg:gap-8">
          {casos.map((c, i) => (
            <Pantalla key={c.tab} lado={i === 0 ? 1 : -1}>
              <TarjetaCaso caso={c} i={i} narrador={(tn.raw("casos") as string[])[i]} />
            </Pantalla>
          ))}
        </div>
      </div>
    </section>
  );
}

function TarjetaCaso({ caso, i, narrador }: { caso: Caso; i: number; narrador: string }) {
  const t = useTranslations("home.casos");
  const cifras = CON_CIFRAS[i] ? caso.metricas : [];
  return (
    <div
      className="relative h-full rounded-[26px] p-px"
      style={{ background: "linear-gradient(120deg, rgb(83 105 242 / 0.7), rgb(59 139 221 / 0.35) 50%, rgb(113 199 164 / 0.65))" }}
    >
      <div className="relative flex h-full flex-col rounded-[25px] bg-surface p-6 sm:p-8">
        <Esquinas />
        <p className="text-xs font-semibold tracking-[0.26em] text-accent uppercase">{caso.tag}</p>
        <h3 className="mt-3.5 text-[clamp(24px,2.4vw,32px)] leading-[1.12] font-semibold tracking-[-0.02em]">{caso.titulo}</h3>
        <Narrador texto={narrador} estado={false} className="mt-5" />
        {cifras.length > 0 && (
          <ul className="mt-6 grid grid-cols-3 gap-3">
            {cifras.map((m, j) => (
              <li key={m.label} className="min-w-0 rounded-[16px] border border-foreground/10 bg-raised px-3 py-4">
                <p
                  className="relative bg-clip-text text-[clamp(22px,2.2vw,32px)] leading-tight font-semibold tracking-[-0.02em] whitespace-nowrap text-transparent tabular-nums"
                  style={{ backgroundImage: GRAD_CIFRAS[j] }}
                >
                  <Decodifica valor={m.valor} />
                  <Brillo retraso={2 + j * 0.6} />
                </p>
                <p className="mt-1 text-[12px] leading-snug text-foreground-muted">{m.label}</p>
              </li>
            ))}
          </ul>
        )}
        <div className="mt-auto pt-7">
          <Link
            href={ENLACES[i]}
            onClick={() => medir("caso", { caso: caso.tab, accion: "ver" })}
            className="inline-flex min-h-[46px] items-center gap-2 rounded-full bg-foreground px-[22px] text-[15px] font-semibold text-ink-900 transition-transform hover:-translate-y-0.5"
          >
            {t("ver")}
            <ArrowRight aria-hidden size={16} />
          </Link>
        </div>
      </div>
    </div>
  );
}

/* ---------- 4 · Cómo trabajamos (y por qué NEWEBD) ---------- */

type Paso = { titulo: string; texto: string };

export function CapituloComo() {
  const t = useTranslations("home.como");
  const tq = useTranslations("home.porQue");
  const pasos = t.raw("pasos") as Paso[];
  const porQue = tq.raw("items") as { valor: string; texto: string }[];
  const LADOS = [1, 1, -1, -1] as const;
  return (
    <section id="como" data-capitulo="como" className="nwe-capa py-20 sm:py-28">
      <div className="mx-auto w-full max-w-7xl px-5 sm:px-8 lg:px-16">
        <Encabezado numero="04" kicker={t("kicker")} titulo={t("title")} centrado />
        <Ancla libre tam={170} tamMovil={110} className="mx-auto my-6 h-[110px] w-[200px] sm:my-10 sm:h-[160px]" />
        <ol className="grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
          {pasos.map((paso, i) => (
            <li key={paso.titulo} className="min-w-0">
              <Pantalla lado={LADOS[i]} className="h-full">
                <div className="relative h-full rounded-[20px] border border-border bg-surface p-6">
                  <Esquinas />
                  <span className="font-mono text-[13px] font-bold text-accent">{String(i + 1).padStart(2, "0")}</span>
                  <h3 className="mt-2.5 text-xl font-semibold">{paso.titulo}</h3>
                  <p className="mt-1.5 text-sm text-foreground-muted">{paso.texto}</p>
                </div>
              </Pantalla>
            </li>
          ))}
        </ol>
        <ul className="mt-14 grid gap-4 border-t border-border pt-10 md:grid-cols-3">
          {porQue.map((it, i) => (
            <li key={it.valor} className="flex items-baseline gap-3">
              <p
                className="relative bg-clip-text text-[clamp(26px,2.6vw,36px)] leading-tight font-semibold tracking-[-0.02em] whitespace-nowrap text-transparent"
                style={{ backgroundImage: GRAD_CIFRAS[i] } as CSSProperties}
              >
                <Decodifica valor={it.valor} />
                <Brillo retraso={1.5 + i * 0.7} />
              </p>
              <p className="text-[15px] text-foreground-muted">{it.texto}</p>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}
