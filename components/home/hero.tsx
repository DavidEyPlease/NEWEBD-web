"use client";

import { useRef, useState } from "react";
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

import { Link } from "@/i18n/navigation";
import { useClock } from "@/lib/hooks/use-clock";
import { cn } from "@/lib/utils";

import {
  Contenedor,
  DatosDeEjemplo,
  Punto,
  Seccion,
  useMenosMovimiento,
  type Modo,
} from "./comun";

/** «Hoy» y «Con NEWEBD» se alternan cada 4.5 s (45 ticks de 100 ms). */
const CICLO = 45;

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
  { tipo: "archivo", pos: "top-[2%] left-0", giro: -4, retraso: "0s", Icono: Sheet, color: "#6cbde7", texto: "excel" },
  { tipo: "whatsapp", pos: "top-[14%] right-0", giro: 3, retraso: "-1.5s", de: "waVentasDe", texto: "waVentas", radio: "14px 14px 14px 4px", ancho: "max-w-[210px] sm:max-w-[250px]" },
  { tipo: "archivo", pos: "top-[38%] left-[4%] sm:left-[8%]", giro: 2, retraso: "-3s", Icono: File, color: "#ff7ad3", texto: "factura" },
  { tipo: "archivo", pos: "top-[54%] right-0 sm:top-[52%] sm:right-[4%]", giro: -3, retraso: "-2.2s", Icono: Mail, color: "#9aafff", texto: "correo" },
  { tipo: "whatsapp", pos: "bottom-[14%] left-0", giro: -2, retraso: "-4s", de: "waAlmacenDe", texto: "waAlmacen", radio: "14px 14px 4px 14px", ancho: "max-w-[200px] sm:max-w-[240px]" },
  { tipo: "archivo", pos: "bottom-[2%] right-[4%] sm:right-[10%]", giro: 4, retraso: "-0.8s", Icono: Imagen, color: "#d98bf0", texto: "foto" },
];

/** Renglones del resumen del día: color del punto y si va resaltado. */
const RESUMEN = [
  { color: "#6d88ff", alerta: false },
  { color: "#6cbde7", alerta: false },
  { color: "#ff24b8", alerta: true },
  { color: "#bd41e0", alerta: false },
];

export function HomeHero({ modo }: { modo: Modo }) {
  const t = useTranslations("home");
  const ref = useRef<HTMLElement>(null);
  const visible = useInView(ref, { amount: 0.2 });
  const reducido = useMenosMovimiento();
  const reloj = useClock(visible && !reducido);
  // null = alterna solo; true/false = la persona eligió y se queda ahí.
  const [elegido, setElegido] = useState<boolean | null>(null);
  const hoy = elegido ?? (reducido ? false : Math.floor(reloj / CICLO) % 2 === 0);

  return (
    <Seccion
      id="inicio"
      modo={modo}
      borde={false}
      ref={ref}
      className={modo === "apilado" ? "pt-28 pb-14 sm:pt-32 md:pb-24" : undefined}
    >
      <div aria-hidden className="pointer-events-none absolute inset-0">
        <div className="absolute -top-40 left-[18%] size-[620px] rounded-full bg-brand-purple opacity-35 blur-[170px]" />
        <div className="absolute top-[60px] -right-[140px] size-[520px] rounded-full bg-brand-magenta opacity-[0.26] blur-[160px]" />
        <div className="absolute -bottom-[220px] -left-[140px] size-[520px] rounded-full bg-brand-cyan opacity-[0.22] blur-[160px]" />
      </div>

      <Contenedor
        modo={modo}
        className="grid items-center gap-12 lg:grid-cols-[minmax(0,1.1fr)_minmax(0,1fr)]"
      >
        <div className="min-w-0">
          <h1 className="text-[clamp(40px,5.4vw,72px)] leading-[1.04] font-semibold tracking-[-0.03em] text-foreground">
            {t.rich("hero.title", {
              grad: (trozo) => <span className="text-gradient-brand-x">{trozo}</span>,
            })}
          </h1>
          <p className="mt-6 max-w-[520px] text-[clamp(17px,1.5vw,20px)] text-foreground-muted">
            {t("hero.subtitle")}
          </p>
          <div className="mt-8 flex flex-wrap gap-3.5">
            <Link
              href="/contacto"
              className="gradient-brand-x inline-flex min-h-13 items-center gap-2.5 rounded-full px-7 text-base font-semibold text-white shadow-[0_18px_56px_-14px_rgba(189,65,224,0.8)] transition-transform hover:-translate-y-0.5"
            >
              {t("cta")}
              <ArrowRight aria-hidden size={18} />
            </Link>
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
                onClick={() => setElegido(b.valor)}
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
            {hoy ? <Hoy key="hoy" /> : <ConNewebd key="con" />}
          </div>
          <DatosDeEjemplo className="mt-2.5 text-center" />
        </div>
      </Contenedor>
    </Seccion>
  );
}

function Hoy() {
  const t = useTranslations("home.hero.caos");
  return (
    <div className="nw-fade absolute inset-0">
      {CAOS.map((c) => (
        <div
          key={c.texto}
          className={cn("absolute", c.pos)}
          style={{ transform: `rotate(${c.giro}deg)` }}
        >
          {c.tipo === "archivo" ? (
            <div
              className="nw-float flex items-center gap-2.5 rounded-[14px] border border-border-strong bg-ink-900 px-4 py-3 text-xs shadow-[0_16px_40px_-18px_rgba(0,0,0,0.8)] sm:text-[13px]"
              style={{ animationDelay: c.retraso }}
            >
              <c.Icono aria-hidden size={18} color={c.color} strokeWidth={1.8} />
              {t(c.texto)}
            </div>
          ) : (
            <div
              className={cn(
                "nw-float border border-border-strong bg-ink-800 px-4 py-3 text-xs sm:text-[13px]",
                c.ancho,
              )}
              style={{ animationDelay: c.retraso, borderRadius: c.radio }}
            >
              <span className="block text-[11px] font-semibold text-[#9b93b8]">{t(c.de)}</span>
              {t(c.texto)}
            </div>
          )}
        </div>
      ))}
    </div>
  );
}

function ConNewebd() {
  const t = useTranslations("home.hero.resumen");
  const items = t.raw("items") as { texto: string; accion: string }[];
  return (
    <div className="nw-fade absolute inset-0 flex items-center">
      <div className="w-full overflow-hidden rounded-[20px] border border-border-strong bg-ink-900 shadow-[0_40px_120px_-40px_rgba(0,0,0,0.85)]">
        <div className="flex items-center justify-between border-b border-border px-[18px] py-3.5">
          <span className="inline-flex items-center gap-2 text-[13px] font-semibold">
            <Punto color="#6cbde7" pulso />
            {t("sistema")}
          </span>
          <span className="text-xs text-[#9b93b8]">{t("hora")}</span>
        </div>
        <div className="flex flex-col gap-2.5 p-4 sm:p-5">
          <p className="nw-in mb-1.5 text-lg font-semibold">{t("saludo")}</p>
          {items.map((item, i) => (
            <div
              key={item.texto}
              className={cn(
                "nw-in flex items-center gap-3 rounded-xl border px-3.5 py-3 text-sm",
                RESUMEN[i].alerta
                  ? "border-brand-magenta/40 bg-brand-magenta/[0.08]"
                  : "border-border bg-foreground/[0.04]",
              )}
              style={{ animationDelay: `${0.3 * (i + 1)}s` }}
            >
              <Punto color={RESUMEN[i].color} />
              <span className="flex-1">{item.texto}</span>
              <span
                className={cn(
                  "text-xs font-semibold",
                  RESUMEN[i].alerta ? "text-[#ff7ad3]" : "text-brand-cyan",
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
