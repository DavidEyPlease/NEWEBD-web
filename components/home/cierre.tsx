"use client";

import { motion, useTransform, type MotionValue } from "framer-motion";
import { ArrowRight, MessageCircle } from "lucide-react";
import { useTranslations } from "next-intl";

import { Isotipo } from "@/components/brand/isotipo";
import { ConHalo, Escenario } from "@/components/efectos/luces";
import { Link } from "@/i18n/navigation";
import { CORREO_CONTACTO, WHATSAPP_URL } from "@/lib/contacto";

import { Acto, NarradorActo, useEsMovil, useTramo } from "./comun";
import { Ciudad } from "./escena";

/*
 * Acto 9 · Cierre: la cámara se aleja a la ciudad de noche, que se va
 * encendiendo ventana por ventana, y llega al cierre que más le gustó a David
 * («¿Tu operación vive en Excel?»), con sus auroras, el isotipo con halo y el
 * botón con brillo.
 */
export function ActoCierre() {
  return (
    <Acto id="contacto" alto={260} altoMovil={240} quieto={1}>
      {(p) => <Cierre p={p} />}
    </Acto>
  );
}

function Cierre({ p }: { p: MotionValue<number> }) {
  const t = useTranslations("home");
  const movil = useEsMovil();
  const tramo = useTramo(p, [0.55]);
  const zoom = useTransform(p, [0, 0.55], [1.6, 1]);
  const encendido = useTransform(p, [0.04, 0.55], [0, 1]);
  const opCiudad = useTransform(p, [0.55, 0.78], [1, 0.3]);
  const opCierre = useTransform(p, [0.55, 0.78], [0, 1]);
  const yCierre = useTransform(p, [0.55, 0.78], [32, 0]);
  const toqueCierre = useTransform(opCierre, (v) => (v < 0.5 ? "none" : "auto"));

  return (
    <>
      <Escenario variante="cierre" />
      <motion.div aria-hidden className="pointer-events-none absolute inset-0" style={{ opacity: opCiudad }}>
        <Ciudad zoom={zoom} encendido={encendido} movil={movil} className="h-full w-full" />
      </motion.div>
      <div aria-hidden className="pointer-events-none absolute inset-0">
        <div className="absolute -top-20 left-[30%] size-[560px] rounded-full bg-brand-azure opacity-[0.32] blur-[170px]" />
        <div className="absolute right-[20%] -bottom-[120px] size-[480px] rounded-full bg-brand-cobalt opacity-[0.26] blur-[160px]" />
      </div>

      <NarradorActo texto={tramo === 0 ? t("recorrido.ciudad") : t("narrador.cierre")} />

      <motion.div
        className="relative mx-auto flex h-full w-full max-w-[820px] flex-col items-center justify-center px-6 pt-16 text-center"
        style={{ opacity: opCierre, y: yCierre, pointerEvents: toqueCierre }}
      >
        <ConHalo className="mx-auto flex w-fit" tamano="-inset-10" tono="jade">
          <Isotipo size={110} ariaLabel="NEWEBD" className="nw-bob relative h-[89px]" />
        </ConHalo>
        <h2 className="mt-6 text-[clamp(36px,5vw,64px)] leading-[1.05] font-semibold tracking-[-0.03em] text-balance">
          {t("cierre.title")}
        </h2>
        <p className="mt-[18px] text-[19px] text-foreground-muted">{t("cierre.body")}</p>
        <div className="mt-9 flex flex-wrap justify-center gap-3.5">
          <ConHalo>
            <Link
              href="/contacto"
              className="relative inline-flex min-h-14 items-center gap-2.5 rounded-full bg-action px-8 text-[17px] font-semibold text-on-action shadow-[0_18px_56px_-14px_rgb(83_105_242/0.7)] transition-[translate,background-color] hover:-translate-y-0.5 hover:bg-action-hover active:bg-action-active"
            >
              {t("cta")}
              <ArrowRight aria-hidden size={18} />
            </Link>
          </ConHalo>
          {WHATSAPP_URL && (
            <a
              href={WHATSAPP_URL}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex min-h-14 items-center gap-2.5 rounded-full border border-border-strong bg-foreground/[0.04] px-7 text-[17px] font-medium text-foreground transition-colors hover:bg-foreground/[0.08]"
            >
              <MessageCircle aria-hidden size={18} />
              {t("cierre.whatsapp")}
            </a>
          )}
        </div>
        <p className="mt-7 text-sm text-foreground-subtle">
          {t("cierre.alt")}{" "}
          <a href={`mailto:${CORREO_CONTACTO}`} className="text-link underline underline-offset-4 hover:text-link-hover">
            {CORREO_CONTACTO}
          </a>
        </p>
      </motion.div>
    </>
  );
}
