"use client";

import { ArrowRight, MessageCircle } from "lucide-react";
import { useTranslations } from "next-intl";

import { Isotipo } from "@/components/brand/isotipo";
import { ConHalo, Escenario } from "@/components/efectos/luces";
import { Narrador } from "@/components/efectos/sistema";
import { Link } from "@/i18n/navigation";
import { CORREO_CONTACTO, WHATSAPP_URL } from "@/lib/contacto";
import { cn } from "@/lib/utils";

import { Seccion, type Modo } from "./comun";

/** «¿Tu operación vive en Excel?» */
export function HomeCierre({ modo, className }: { modo: Modo; className?: string }) {
  const t = useTranslations("home");

  return (
    <Seccion
      id="contacto"
      modo={modo}
      className={cn("text-center", modo === "apilado" && "py-[clamp(72px,9vw,128px)]", className)}
    >
      <Escenario variante="cierre" />
      <div aria-hidden className="pointer-events-none absolute inset-0">
        <div className="absolute -top-20 left-[30%] size-[560px] rounded-full bg-brand-azure opacity-[0.32] blur-[170px]" />
        <div className="absolute -bottom-[120px] right-[20%] size-[480px] rounded-full bg-brand-cobalt opacity-[0.26] blur-[160px]" />
      </div>
      <div className="relative mx-auto w-full max-w-[820px] px-6">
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
        <Narrador texto={t("narrador.cierre")} className="mt-6" />
      </div>
    </Seccion>
  );
}
