"use client";

import { useLayoutEffect, useRef, useState, type CSSProperties } from "react";
import { useInView } from "framer-motion";
import {
  ArrowRight,
  File,
  Image as Imagen,
  Mail,
  Play,
  Sheet,
  type LucideIcon,
} from "lucide-react";
import { useTranslations } from "next-intl";

import { Isotipo } from "@/components/brand/isotipo";
import { AnilloLuz, Brillo, ConHalo, Escaneo, Escenario, Esquinas } from "@/components/efectos/luces";
import { Narrador } from "@/components/efectos/sistema";
import { Link } from "@/i18n/navigation";
import { useClock } from "@/lib/hooks/use-clock";
import { cn } from "@/lib/utils";

import {
  Contenedor,
  DatosDeEjemplo,
  MARCA,
  Punto,
  Seccion,
  useMenosMovimiento,
  type Modo,
} from "./comun";

/*
 * «Hoy» y «Con NEWEBD» se alternan solos (ticks de 100 ms): 4.5 s de «Hoy»,
 * 1.4 s en que lo suelto viaja al núcleo y se procesa, y 4.5 s de «Con NEWEBD».
 */
const HOY = 45;
const PROCESO = 14;
const CON = 45;

type Fase = "hoy" | "procesando" | "con";

/** Corriente de datos hacia el núcleo: ángulo, distancia de salida, retraso y tono. */
const PARTICULAS = Array.from({ length: 18 }, (_, i) => ({
  ang: i * 20 + (i % 3) * 7,
  r: 150 + ((i * 37) % 70),
  retraso: ((i * 13) % 10) / 14,
  color: [MARCA.jade, MARCA.cobaltoClaro, MARCA.azul][i % 3],
}));

type Caos =
  | {
      tipo: "archivo";
      pos: string;
      giro: number;
      retraso: string;
      Icono: LucideIcon;
      color: string;
      texto: string;
    }
  | {
      tipo: "whatsapp";
      pos: string;
      giro: number;
      retraso: string;
      de: string;
      texto: string;
      radio: string;
      ancho: string;
    };

/** Archivos y WhatsApps flotando (posición y giro como en el diseño). */
const CAOS: Caos[] = [
  { tipo: "archivo", pos: "top-[2%] left-0", giro: -4, retraso: "0s", Icono: Sheet, color: MARCA.jade, texto: "excel" },
  { tipo: "whatsapp", pos: "top-[14%] right-0", giro: 3, retraso: "-1.5s", de: "waVentasDe", texto: "waVentas", radio: "14px 14px 14px 4px", ancho: "max-w-[210px] sm:max-w-[250px]" },
  { tipo: "archivo", pos: "top-[38%] left-[4%] sm:left-[8%]", giro: 2, retraso: "-3s", Icono: File, color: MARCA.enlace, texto: "factura" },
  { tipo: "archivo", pos: "top-[54%] right-0 sm:top-[52%] sm:right-[4%]", giro: -3, retraso: "-2.2s", Icono: Mail, color: MARCA.azul, texto: "correo" },
  { tipo: "whatsapp", pos: "bottom-[14%] left-0", giro: -2, retraso: "-4s", de: "waAlmacenDe", texto: "waAlmacen", radio: "14px 14px 4px 14px", ancho: "max-w-[200px] sm:max-w-[240px]" },
  { tipo: "archivo", pos: "bottom-[2%] right-[4%] sm:right-[10%]", giro: 4, retraso: "-0.8s", Icono: Imagen, color: MARCA.turquesa, texto: "foto" },
];

/** Renglones del resumen del día: color del punto y si va resaltado. */
const RESUMEN = [
  { color: MARCA.turquesa, alerta: false },
  { color: MARCA.jade, alerta: false },
  { color: MARCA.cobaltoClaro, alerta: true },
  { color: MARCA.azul, alerta: false },
];

export function HomeHero({ modo }: { modo: Modo }) {
  const t = useTranslations("home");
  const ref = useRef<HTMLElement>(null);
  const visible = useInView(ref, { amount: 0.2 });
  const reducido = useMenosMovimiento();
  const reloj = useClock(visible && !reducido);
  // null = alterna solo; si no, la persona eligió (y cuándo) y se queda ahí.
  const [elegido, setElegido] = useState<{ hoy: boolean; desde: number } | null>(null);
  let fase: Fase;
  if (elegido) {
    fase = elegido.hoy ? "hoy" : !reducido && reloj - elegido.desde < PROCESO ? "procesando" : "con";
  } else if (reducido) {
    fase = "con";
  } else {
    const t = reloj % (HOY + PROCESO + CON);
    fase = t < HOY ? "hoy" : t < HOY + PROCESO ? "procesando" : "con";
  }
  const hoy = fase === "hoy";

  return (
    <Seccion
      id="inicio"
      modo={modo}
      borde={false}
      ref={ref}
      className={modo === "apilado" ? "pt-28 pb-14 sm:pt-32 md:pb-24" : undefined}
    >
      <Escenario variante="inicio" />

      <Contenedor
        modo={modo}
        className="grid items-center gap-12 lg:grid-cols-[minmax(0,1.1fr)_minmax(0,1fr)]"
      >
        <div className="min-w-0">
          <h1 className="relative text-[clamp(40px,5.4vw,72px)] leading-[1.04] font-semibold tracking-[-0.03em] text-foreground">
            {t.rich("hero.title", {
              grad: (trozo) => <span className="text-gradient-brand">{trozo}</span>,
            })}
            <Brillo />
          </h1>
          <p className="mt-6 max-w-[520px] text-[clamp(17px,1.5vw,20px)] text-foreground-muted">
            {t("hero.subtitle")}
          </p>
          <div className="mt-8 flex flex-wrap gap-3.5">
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
        </div>

        <div className="w-full min-w-0 max-w-[520px] lg:justify-self-end">
          <Narrador texto={t(`narrador.inicio.${fase}`)} className="mb-3" />
          <div
            role="group"
            aria-label={t("hero.comparar")}
            className="inline-flex gap-1 rounded-full border border-border-strong bg-ink-950/60 p-1"
          >
            {[
              { activo: hoy, valor: true, texto: t("hero.hoy") },
              { activo: !hoy, valor: false, texto: t("hero.con") },
            ].map((b) => (
              <button
                key={b.texto}
                type="button"
                aria-pressed={b.activo}
                onClick={() => setElegido({ hoy: b.valor, desde: reloj })}
                className={cn(
                  "min-h-10 cursor-pointer rounded-full px-[18px] text-[13px] font-semibold transition-colors",
                  b.activo ? "bg-foreground text-ink-900" : "bg-transparent text-foreground-muted hover:text-foreground",
                )}
              >
                {b.texto}
              </button>
            ))}
          </div>

          <div className="relative mt-4 h-[380px] sm:h-[420px]">
            {fase !== "con" && <Hoy key="hoy" convergiendo={fase === "procesando"} />}
            {fase === "procesando" && <Nucleo />}
            {fase === "con" && <ConNewebd key="con" />}
          </div>
          <DatosDeEjemplo className="mt-2.5 text-center" />
        </div>
      </Contenedor>
    </Seccion>
  );
}

function Hoy({ convergiendo = false }: { convergiendo?: boolean }) {
  const t = useTranslations("home.hero.caos");
  const caja = useRef<HTMLDivElement>(null);

  // Al procesar, cada pieza viaja al centro (el núcleo): se mide desde dónde sale.
  useLayoutEffect(() => {
    const c = caja.current;
    if (!convergiendo || !c) return;
    const r = c.getBoundingClientRect();
    c.querySelectorAll<HTMLElement>("[data-caos]").forEach((el) => {
      const e = el.getBoundingClientRect();
      el.style.setProperty("--dx", `${r.left + r.width / 2 - (e.left + e.width / 2)}px`);
      el.style.setProperty("--dy", `${r.top + r.height / 2 - (e.top + e.height / 2)}px`);
    });
  }, [convergiendo]);

  return (
    <div ref={caja} className="nw-fade absolute inset-0">
      {CAOS.map((c, i) => (
        <div
          key={c.texto}
          data-caos
          className={cn("absolute", c.pos, convergiendo && "nw-converge")}
          style={
            {
              transform: `rotate(${c.giro}deg)`,
              "--giro": `${c.giro}deg`,
              animationDelay: `${i * 0.06}s`,
            } as CSSProperties
          }
        >
          {c.tipo === "archivo" ? (
            <div
              className="nw-float flex items-center gap-2.5 rounded-[14px] border border-border bg-ink-900 px-4 py-3 text-xs shadow-[0_16px_40px_-18px_rgba(0,0,0,0.8)] sm:text-[13px]"
              style={{ animationDelay: c.retraso }}
            >
              <c.Icono aria-hidden size={18} color={c.color} strokeWidth={1.8} />
              {t(c.texto)}
            </div>
          ) : (
            <div
              className={cn(
                "nw-float border border-border bg-ink-800 px-4 py-3 text-xs sm:text-[13px]",
                c.ancho,
              )}
              style={{ animationDelay: c.retraso, borderRadius: c.radio }}
            >
              <span className="block text-[11px] font-semibold text-foreground-subtle">{t(c.de)}</span>
              {t(c.texto)}
            </div>
          )}
        </div>
      ))}
    </div>
  );
}

/** El núcleo: el isotipo recibe la corriente de datos y la procesa. */
function Nucleo() {
  return (
    <div aria-hidden className="pointer-events-none absolute inset-0 grid place-items-center">
      <div className="nw-nucleo relative grid place-items-center">
        <span
          className="nw-halo -inset-14"
          style={{
            background:
              "radial-gradient(closest-side, rgb(113 199 164 / 0.45), rgb(83 105 242 / 0.22) 60%, transparent)",
          }}
        />
        {PARTICULAS.map((p) => (
          <span
            key={p.ang}
            className="nw-particula"
            style={
              {
                "--ang": `${p.ang}deg`,
                "--r": `${p.r}px`,
                animationDelay: `${p.retraso}s`,
                background: `linear-gradient(90deg, ${p.color}, transparent)`,
              } as CSSProperties
            }
          />
        ))}
        <span className="relative grid size-[88px] place-items-center rounded-full bg-ink-950/85 ring-1 ring-border">
          <span className="nw-orbita" />
          <Isotipo size={54} ariaLabel="" />
        </span>
      </div>
    </div>
  );
}

function ConNewebd() {
  const t = useTranslations("home.hero.resumen");
  const items = t.raw("items") as { texto: string; accion: string }[];
  return (
    <div className="absolute inset-0 flex items-center">
      <div className="nw-arma relative w-full overflow-hidden rounded-[20px] border border-border bg-ink-900 shadow-[0_40px_120px_-40px_rgba(0,0,0,0.85)]">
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
          <p className="nw-in mb-1.5 text-lg font-semibold">{t("saludo")}</p>
          {items.map((item, i) => (
            <div
              key={item.texto}
              className={cn(
                "nw-in flex items-center gap-3 rounded-xl border px-3.5 py-3 text-sm",
                RESUMEN[i].alerta
                  ? "border-brand-cobalt/50 bg-brand-cobalt/[0.12]"
                  : "border-border bg-foreground/[0.04]",
              )}
              style={{ animationDelay: `${0.3 * (i + 1)}s` }}
            >
              <Punto color={RESUMEN[i].color} />
              <span className="flex-1">{item.texto}</span>
              <span
                className={cn(
                  "text-xs font-semibold",
                  RESUMEN[i].alerta ? "text-link" : "text-accent",
                )}
              >
                {item.accion}
              </span>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
