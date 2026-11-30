"use client";

import { motion } from "framer-motion";
import { ArrowRight } from "lucide-react";
import { useLocale, useTranslations } from "next-intl";

import { ConHalo, Escenario, Esquinas } from "@/components/efectos/luces";
import { Narrador } from "@/components/efectos/sistema";
import { Container } from "@/components/ui/container";
import { getServices } from "@/lib/content/services";
import type { SlideProps } from "@/components/experience/scroll-experience";

export function ContactoFormSlide(_props: SlideProps) {
  const t = useTranslations("contacto.form");
  const tn = useTranslations("contacto.narrador");
  const locale = useLocale();
  const services = getServices(locale);

  return (
    <section className="relative isolate h-full w-full overflow-hidden bg-background">
      <Escenario variante="formulario" />

      <Container size="wide" className="relative h-full flex items-center py-8">
        <motion.form
          initial={{ opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6 }}
          action="https://formsubmit.co/hola@newebd.com"
          method="POST"
          className="relative mx-auto w-full max-w-2xl rounded-3xl border border-border bg-ink-900/60 p-8 backdrop-blur sm:p-10"
        >
          <Esquinas />
          {/* NEWEBD sobre el borde de la tarjeta: no agrega alto al slide. */}
          <Narrador texto={tn("formulario")} className="absolute -top-4 left-8 max-w-[calc(100%-4rem)]" />
          <input type="hidden" name="_subject" value="Nueva cotización desde newebd.com" />
          <input type="hidden" name="_captcha" value="true" />
          <input type="hidden" name="_template" value="table" />
          <input type="hidden" name="_next" value="/contacto?ok=1" />

          <p className="text-xs font-semibold uppercase tracking-[0.3em] text-foreground-subtle">
            {t("eyebrow")}
          </p>
          <h2 className="mt-3 text-balance text-3xl font-semibold leading-[1.1] tracking-[-0.025em] text-foreground sm:text-4xl">
            {t("title")}
          </h2>

          <div className="mt-7 grid gap-4 sm:grid-cols-2">
            <Field label={t("nameLabel")} name="nombre" type="text" required placeholder={t("namePlaceholder")} />
            <Field label={t("companyLabel")} name="empresa" type="text" required placeholder={t("companyPlaceholder")} />
            <Field label={t("emailLabel")} name="email" type="email" required placeholder={t("emailPlaceholder")} />
            <Field label={t("phoneLabel")} name="telefono" type="tel" placeholder={t("phonePlaceholder")} />
          </div>

          <div className="mt-4">
            <label htmlFor="servicio" className="block text-sm font-medium text-foreground">
              {t("serviceLabel")} <span className="text-accent">*</span>
            </label>
            <select
              id="servicio"
              name="servicio"
              required
              defaultValue=""
              className="mt-2 w-full rounded-xl border border-border-strong bg-background px-4 py-3 text-base text-foreground focus-visible:outline-2 focus-visible:outline-offset-3 focus-visible:outline-focus focus-visible:outline-solid"
            >
              <option value="" disabled>
                {t("servicePlaceholder")}
              </option>
              {services.map((s) => (
                <option key={s.slug} value={s.title}>
                  {s.title}
                </option>
              ))}
              <option value="Unsure">{t("serviceUnsure")}</option>
            </select>
          </div>

          <div className="mt-4">
            <label htmlFor="ia" className="block text-sm font-medium text-foreground">
              {t("iaLabel")} <span className="text-accent">*</span>
            </label>
            <textarea
              id="ia"
              name="ia"
              rows={3}
              required
              placeholder={t("iaPlaceholder")}
              className="mt-2 w-full rounded-xl border border-border-strong bg-background px-4 py-3 text-base text-foreground placeholder:text-foreground-subtle focus-visible:outline-2 focus-visible:outline-offset-3 focus-visible:outline-focus focus-visible:outline-solid"
            />
          </div>

          <div className="mt-8 flex flex-wrap items-center justify-between gap-3">
            <p className="text-xs text-foreground-subtle">{t("privacy")}</p>
            <ConHalo>
              <button
                type="submit"
                className="relative inline-flex items-center gap-2 rounded-full bg-action px-7 py-3 text-sm font-semibold text-on-action shadow-[0_18px_56px_-12px_rgb(83_105_242/0.55)] transition-all hover:-translate-y-0.5 hover:bg-action-hover active:bg-action-active"
              >
                {t("submit")}
                <ArrowRight size={16} />
              </button>
            </ConHalo>
          </div>
        </motion.form>
      </Container>
    </section>
  );
}

function Field({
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
        className="mt-2 w-full rounded-xl border border-border-strong bg-background px-4 py-3 text-base text-foreground placeholder:text-foreground-subtle focus-visible:outline-2 focus-visible:outline-offset-3 focus-visible:outline-focus focus-visible:outline-solid"
      />
    </div>
  );
}
