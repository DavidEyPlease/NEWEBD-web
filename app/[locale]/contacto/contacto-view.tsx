"use client";

import { useSyncExternalStore } from "react";
import { motion } from "framer-motion";
import { ArrowRight, CheckCircle2, FileText, Mail, MessageCircle } from "lucide-react";
import { useLocale, useTranslations } from "next-intl";

import { Isotipo } from "@/components/brand/isotipo";
import { AnilloLuz, ConHalo, Escenario, Esquinas } from "@/components/efectos/luces";
import { Narrador } from "@/components/efectos/sistema";
import { Container } from "@/components/ui/container";
import { Link } from "@/i18n/navigation";
import { WHATSAPP_URL } from "@/lib/contacto";
import { getServices } from "@/lib/content/services";
import { cn } from "@/lib/utils";

/*
 * /contacto con scroll natural en todos los tamaños (sin slides desde el
 * 2026-11-30), con el mismo lenguaje del recorrido: luces de escenario,
 * narrador, bordes de luz y halos. Si se llega de vuelta del envío
 * (formsubmit regresa a /contacto?ok=1), arriba sale «Listo».
 */

const sinSuscripcion = () => () => {};

/** ¿Venimos de enviar el formulario? (false en el servidor). */
function useEnviado() {
  return useSyncExternalStore(
    sinSuscripcion,
    () => new URLSearchParams(window.location.search).get("ok") === "1",
    () => false,
  );
}

export function ContactoView() {
  const enviado = useEnviado();
  return (
    <>
      {enviado ? <Listo /> : <Canales />}
      <Formulario />
    </>
  );
}

function Canales() {
  const t = useTranslations("contacto");
  const tn = useTranslations("contacto.narrador");
  const tarjeta =
    "group flex flex-col items-center gap-3 rounded-2xl border border-border bg-foreground/[0.02] p-7 text-center transition-all hover:border-border-strong hover:bg-foreground/[0.04]";
  const icono =
    "inline-flex h-12 w-12 items-center justify-center rounded-xl bg-foreground/[0.04] ring-1 ring-inset ring-border transition-colors group-hover:bg-foreground/[0.08]";

  return (
    <section className="relative isolate overflow-hidden bg-background pt-36 pb-16 sm:pt-44 sm:pb-20">
      <Escenario variante="contacto" />
      <div aria-hidden className="pointer-events-none absolute -right-16 -bottom-12 opacity-40 mix-blend-screen lg:hidden">
        <Isotipo size={180} spin />
      </div>

      <Container size="wide">
        <div className="mx-auto max-w-4xl text-center">
          <motion.p
            initial={{ opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5 }}
            className="text-xs font-semibold tracking-[0.3em] text-accent uppercase"
          >
            {t("eyebrow")}
          </motion.p>
          <motion.h1
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.7, delay: 0.15 }}
            className="mt-5 text-5xl leading-[1.05] font-semibold tracking-[-0.03em] text-balance text-foreground sm:text-6xl lg:text-7xl"
          >
            {t("title")}
          </motion.h1>
          <motion.p
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, delay: 0.3 }}
            className="mx-auto mt-6 max-w-2xl text-lg leading-relaxed text-foreground-muted sm:text-xl"
          >
            {t("subtitle")}
          </motion.p>
          <Narrador texto={tn("canales")} className="mt-7" />

          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ duration: 0.5, delay: 0.5 }}
            className={cn("mt-9 grid gap-4", WHATSAPP_URL ? "sm:grid-cols-3" : "sm:grid-cols-2")}
          >
            {WHATSAPP_URL && (
              <a href={WHATSAPP_URL} target="_blank" rel="noopener noreferrer" className={tarjeta}>
                <span className={icono}>
                  <MessageCircle size={20} className="text-foreground" />
                </span>
                <span className="text-xs font-semibold tracking-[0.18em] text-foreground-subtle uppercase">
                  {t("whatsappTitle")}
                </span>
                <span className="text-sm text-foreground">{t("whatsappSub")}</span>
              </a>
            )}

            <a href="mailto:hola@newebd.com" className={tarjeta}>
              <span className={icono}>
                <Mail size={20} className="text-foreground" />
              </span>
              <span className="text-xs font-semibold tracking-[0.18em] text-foreground-subtle uppercase">
                {t("emailTitle")}
              </span>
              <span className="text-sm text-foreground">hola@newebd.com</span>
            </a>

            <a
              href="#form"
              className="group relative flex flex-col items-center gap-3 rounded-2xl p-[1px] text-center gradient-brand shadow-[0_20px_60px_-20px_rgb(83_105_242/0.55)] transition-all hover:-translate-y-0.5"
            >
              <AnilloLuz />
              <span className="flex w-full flex-col items-center gap-3 rounded-2xl bg-ink-900 p-7">
                <span className="inline-flex h-12 w-12 items-center justify-center rounded-xl bg-action text-on-action">
                  <FileText size={20} />
                </span>
                <span className="text-xs font-semibold tracking-[0.18em] text-foreground uppercase">
                  {t("cotizacionTitle")}
                </span>
                <span className="text-sm text-foreground-muted">{t("cotizacionSub")}</span>
              </span>
            </a>
          </motion.div>
        </div>
      </Container>
    </section>
  );
}

/** «Listo.» Al volver del envío del formulario. */
function Listo() {
  const t = useTranslations("contacto.thanks");
  const tn = useTranslations("contacto.narrador");
  return (
    <section className="relative isolate overflow-hidden bg-background pt-36 pb-16 sm:pt-44 sm:pb-20">
      <Escenario variante="listo" />
      <motion.div
        aria-hidden
        initial={{ opacity: 0, scale: 0.85 }}
        animate={{ opacity: 0.3, scale: 1 }}
        transition={{ duration: 1.2 }}
        className="pointer-events-none absolute inset-0 flex items-center justify-center mix-blend-screen"
      >
        <Isotipo size={420} spin />
      </motion.div>
      <Container size="wide" className="relative">
        <div className="mx-auto w-full max-w-2xl text-center">
          <ConHalo tamano="-inset-6" tono="jade">
            <span className="relative mx-auto inline-flex h-16 w-16 items-center justify-center rounded-full bg-accent text-ink-950 shadow-[0_20px_60px_-20px_rgb(113_199_164/0.6)]">
              <CheckCircle2 size={28} />
            </span>
          </ConHalo>
          <h1 className="mt-8 text-5xl leading-[1.05] font-semibold tracking-[-0.03em] text-balance text-foreground sm:text-6xl">
            {t("title")}
          </h1>
          <p className="mt-6 text-lg leading-relaxed text-foreground-muted sm:text-xl">{t("body")}</p>
          <Narrador texto={tn("listo")} className="mt-6" />
          <div className="mt-10 flex flex-wrap justify-center gap-3">
            <Link
              href="/portafolio"
              className="inline-flex items-center gap-1.5 rounded-full bg-foreground px-5 py-2.5 text-sm font-medium text-ink-900 transition-all hover:-translate-y-0.5"
            >
              {t("ctaPortfolio")}
            </Link>
            <Link
              href="/"
              className="inline-flex items-center gap-1.5 rounded-full px-5 py-2.5 text-sm font-medium text-foreground-muted ring-1 ring-border-strong transition-colors ring-inset hover:bg-foreground/[0.04] hover:text-foreground"
            >
              {t("ctaHome")}
            </Link>
          </div>
        </div>
      </Container>
    </section>
  );
}

function Formulario() {
  const tf = useTranslations("contacto.form");
  const tn = useTranslations("contacto.narrador");
  const locale = useLocale();
  const services = getServices(locale);

  return (
    <section id="form" className="relative isolate scroll-mt-24 overflow-hidden bg-background py-20 sm:py-28">
      <Escenario variante="formulario" />
      <div aria-hidden className="pointer-events-none absolute top-24 -left-16 opacity-40 mix-blend-screen lg:hidden">
        <Isotipo size={180} spin />
      </div>

      <Container size="wide">
        <motion.form
          initial={{ opacity: 0, y: 16 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.1 }}
          transition={{ duration: 0.6 }}
          action="https://formsubmit.co/hola@newebd.com"
          method="POST"
          className="relative mx-auto w-full max-w-2xl rounded-3xl border border-border bg-ink-900/60 p-7 backdrop-blur sm:p-10"
        >
          <Esquinas />
          {/* NEWEBD sobre el borde de la tarjeta (en el teléfono, arriba del formulario). */}
          <Narrador
            texto={tn("formulario")}
            className="mb-5 sm:absolute sm:-top-4 sm:left-8 sm:mb-0 sm:max-w-[calc(100%-4rem)]"
          />
          <input type="hidden" name="_subject" value="Nueva cotización desde newebd.com" />
          <input type="hidden" name="_captcha" value="true" />
          <input type="hidden" name="_template" value="table" />
          <input type="hidden" name="_next" value="/contacto?ok=1" />

          <p className="text-xs font-semibold tracking-[0.3em] text-foreground-subtle uppercase">{tf("eyebrow")}</p>
          <h2 className="mt-3 text-3xl leading-[1.1] font-semibold tracking-[-0.025em] text-balance text-foreground sm:text-4xl">
            {tf("title")}
          </h2>

          <div className="mt-7 grid gap-4 sm:grid-cols-2">
            <Campo label={tf("nameLabel")} name="nombre" type="text" required placeholder={tf("namePlaceholder")} />
            <Campo label={tf("companyLabel")} name="empresa" type="text" required placeholder={tf("companyPlaceholder")} />
            <Campo label={tf("emailLabel")} name="email" type="email" required placeholder={tf("emailPlaceholder")} />
            <Campo label={tf("phoneLabel")} name="telefono" type="tel" placeholder={tf("phonePlaceholder")} />
          </div>

          <div className="mt-4">
            <label htmlFor="servicio" className="block text-sm font-medium text-foreground">
              {tf("serviceLabel")} <span className="text-accent">*</span>
            </label>
            <select id="servicio" name="servicio" required defaultValue="" className={CAMPO}>
              <option value="" disabled>
                {tf("servicePlaceholder")}
              </option>
              {services.map((s) => (
                <option key={s.slug} value={s.title}>
                  {s.title}
                </option>
              ))}
              <option value="Unsure">{tf("serviceUnsure")}</option>
            </select>
          </div>

          <div className="mt-4">
            <label htmlFor="ia" className="block text-sm font-medium text-foreground">
              {tf("iaLabel")} <span className="text-accent">*</span>
            </label>
            <textarea
              id="ia"
              name="ia"
              rows={3}
              required
              placeholder={tf("iaPlaceholder")}
              className={cn(CAMPO, "placeholder:text-foreground-subtle")}
            />
          </div>

          <div className="mt-8 flex flex-wrap items-center justify-between gap-3">
            <p className="text-xs text-foreground-subtle">{tf("privacy")}</p>
            <ConHalo>
              <button
                type="submit"
                className="relative inline-flex items-center gap-2 rounded-full bg-action px-7 py-3 text-sm font-semibold text-on-action shadow-[0_18px_56px_-12px_rgb(83_105_242/0.55)] transition-all hover:-translate-y-0.5 hover:bg-action-hover active:bg-action-active"
              >
                {tf("submit")}
                <ArrowRight size={16} />
              </button>
            </ConHalo>
          </div>
        </motion.form>
      </Container>
    </section>
  );
}

const CAMPO =
  "mt-2 w-full rounded-xl border border-border-strong bg-background px-4 py-3 text-base text-foreground focus-visible:outline-2 focus-visible:outline-offset-3 focus-visible:outline-focus focus-visible:outline-solid";

function Campo({
  label,
  name,
  type,
  required,
  placeholder,
}: {
  label: string;
  name: string;
  type: string;
  required?: boolean;
  placeholder?: string;
}) {
  return (
    <div>
      <label htmlFor={name} className="block text-sm font-medium text-foreground">
        {label}
        {required && <span className="ml-1 text-accent">*</span>}
      </label>
      <input
        id={name}
        name={name}
        type={type}
        required={required}
        placeholder={placeholder}
        className={cn(CAMPO, "placeholder:text-foreground-subtle")}
      />
    </div>
  );
}
