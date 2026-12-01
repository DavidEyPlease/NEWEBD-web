"use client";

import { useState, type FormEvent, type ReactNode } from "react";
import { motion, useReducedMotion } from "framer-motion";
import { ArrowRight, ArrowUpRight, CheckCircle2, FileSpreadsheet, KeyRound, Loader2, Mail, ShieldCheck, Timer } from "lucide-react";
import { useLocale, useTranslations } from "next-intl";

import { Brillo, ConHalo, Escenario, Esquinas } from "@/components/efectos/luces";
import { Narrador } from "@/components/efectos/sistema";
import { Container } from "@/components/ui/container";
import { Link } from "@/i18n/navigation";
import { medir } from "@/lib/analitica";
import { CAMPO_TRAMPA, URL_EJEMPLO, registrar, type CampoRegistro } from "@/lib/prototipo";

/*
 * «Comienza tu prototipo hoy · Regístrate» (2026-12-01). David: «Regístrate,
 * compártenos tus Excels y quedas en espera; nos llega la notificación,
 * analizamos los Excels y se los subimos».
 *
 * Arriba la promesa y el formulario (en el teléfono, el formulario va justo
 * después del título); abajo, los tres pasos con su ejemplo animado. El
 * formulario manda al panel (lib/prototipo.ts): ahí se crea su liga y le llega
 * por correo. Poco texto y mucho movimiento, sin nada que siga al mouse.
 */

export function PrototipoView() {
  return (
    <>
      <section className="relative isolate overflow-hidden bg-background pt-32 pb-16 sm:pt-40 sm:pb-24">
        <Escenario variante="contacto" />
        <Container size="wide">
          <div className="grid items-start gap-12 lg:grid-cols-[minmax(0,1fr)_minmax(0,460px)] lg:gap-16">
            <Promesa />
            <Formulario />
          </div>
        </Container>
      </section>
      <Pasos />
    </>
  );
}

/* ---------------------------------------------------------------- arriba -- */

function Promesa() {
  const t = useTranslations("prototipo");
  const confianza = [
    { icono: KeyRound, texto: t("confianza.a") },
    { icono: ShieldCheck, texto: t("confianza.b") },
    { icono: Timer, texto: t("confianza.c") },
  ];
  return (
    <div className="lg:pt-6">
      <motion.p
        initial={{ opacity: 0, y: 8 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5 }}
        className="text-xs font-semibold tracking-[0.3em] text-accent uppercase"
      >
        {t("hero.eyebrow")}
      </motion.p>
      <motion.h1
        initial={{ opacity: 0, y: 16 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.7, delay: 0.12 }}
        className="mt-5 text-[2.6rem] leading-[1.04] font-semibold tracking-[-0.035em] text-balance text-foreground sm:text-6xl xl:text-7xl"
      >
        {t.rich("hero.titulo", {
          marca: (trozo) => (
            <span className="relative inline-block text-gradient-brand">
              {trozo}
              <Brillo retraso={1.2} />
            </span>
          ),
        })}
      </motion.h1>
      <motion.p
        initial={{ opacity: 0, y: 12 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.6, delay: 0.25 }}
        className="mt-6 max-w-xl text-lg leading-relaxed text-foreground-muted sm:text-xl"
      >
        {t("hero.subtitulo")}
      </motion.p>
      <Narrador texto={t("narrador.hero")} className="mt-7" />
      {/* Que conozcan antes de registrarse (David, 1-dic): la demo completa con una empresa de ejemplo. */}
      <motion.a
        initial={{ opacity: 0, y: 8 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5, delay: 0.4 }}
        href={URL_EJEMPLO}
        target="_blank"
        rel="noopener"
        className="mt-6 inline-flex items-center gap-2 rounded-full bg-foreground/[0.05] px-5 py-2.5 text-sm font-medium text-foreground ring-1 ring-inset ring-border-strong transition-colors hover:bg-foreground/[0.10]"
      >
        {t("ejemplo.demo")}
        <ArrowUpRight size={16} aria-hidden />
      </motion.a>
      <motion.ul
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ duration: 0.5, delay: 0.45 }}
        className="mt-8 flex flex-wrap gap-2.5"
      >
        {confianza.map(({ icono: Icono, texto }) => (
          <li
            key={texto}
            className="inline-flex items-center gap-2 rounded-full border border-border bg-foreground/[0.03] px-3.5 py-1.5 text-sm text-foreground-muted"
          >
            <Icono size={15} className="text-accent" aria-hidden />
            {texto}
          </li>
        ))}
      </motion.ul>
    </div>
  );
}

/* ------------------------------------------------------------ formulario -- */

type Estado =
  | { fase: "editando" | "enviando"; errores: Partial<Record<CampoRegistro, string>>; general: string | null }
  | { fase: "listo"; correo: string; salio: boolean };

const INICIAL: Estado = { fase: "editando", errores: {}, general: null };

const CAMPO =
  "mt-2 w-full rounded-xl border border-border-strong bg-background px-4 py-3 text-base text-foreground placeholder:text-foreground-subtle focus-visible:outline-2 focus-visible:outline-offset-3 focus-visible:outline-focus focus-visible:outline-solid aria-[invalid=true]:border-rose-300";

function Formulario() {
  const t = useTranslations("prototipo");
  const locale = useLocale();
  const [estado, setEstado] = useState<Estado>(INICIAL);

  async function enviar(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    if (estado.fase === "enviando") return;
    const f = new FormData(e.currentTarget);
    const texto = (k: string) => String(f.get(k) ?? "");
    const correo = texto("correo").trim();
    setEstado({ fase: "enviando", errores: {}, general: null });
    const r = await registrar({
      nombre: texto("nombre"),
      empresa: texto("empresa"),
      correo,
      whatsapp: texto("whatsapp"),
      consentimiento: f.get("consentimiento") === "si",
      idioma: locale,
      trampa: texto(CAMPO_TRAMPA),
    });
    if (r.ok) {
      medir("prototipo-registro");
      setEstado({ fase: "listo", correo, salio: r.correo === "enviado" });
      return;
    }
    if ("red" in r) {
      setEstado({ fase: "editando", errores: {}, general: t("form.errorRed") });
      return;
    }
    setEstado({ fase: "editando", errores: r.campo ? { [r.campo]: r.error } : {}, general: r.campo ? null : r.error });
  }

  if (estado.fase === "listo") return <Listo correo={estado.correo} salio={estado.salio} otra={() => setEstado(INICIAL)} />;

  const errores = estado.errores;
  const enviando = estado.fase === "enviando";

  return (
    <motion.form
      id="registro"
      onSubmit={enviar}
      initial={{ opacity: 0, y: 18 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.6, delay: 0.2 }}
      className="relative scroll-mt-28 rounded-3xl border border-border bg-ink-900/70 p-7 shadow-[0_40px_120px_-40px_rgb(83_105_242/0.45)] backdrop-blur sm:p-9"
    >
      <Esquinas />
      <Narrador texto={t("narrador.formulario")} estado={false} className="mb-5 sm:absolute sm:-top-4 sm:left-8 sm:mb-0 sm:max-w-[calc(100%-4rem)]" />

      <p className="text-xs font-semibold tracking-[0.3em] text-foreground-subtle uppercase">{t("form.eyebrow")}</p>
      <h2 className="mt-3 text-2xl leading-[1.15] font-semibold tracking-[-0.02em] text-foreground sm:text-3xl">{t("form.titulo")}</h2>

      {/* Campo trampa: la persona no lo ve ni llega a él con el teclado; un robot lo llena. */}
      <div aria-hidden className="absolute -left-[9999px] h-px w-px overflow-hidden">
        <label>
          {t("form.trampa")}
          <input type="text" name={CAMPO_TRAMPA} tabIndex={-1} autoComplete="off" defaultValue="" />
        </label>
      </div>

      <div className="mt-6 grid gap-4">
        <Campo nombre="nombre" etiqueta={t("form.nombre")} error={errores.nombre}>
          <input id="nombre" name="nombre" type="text" required minLength={2} maxLength={80} autoComplete="name" placeholder={t("form.nombrePh")} aria-invalid={!!errores.nombre} aria-describedby={errores.nombre ? "nombre-error" : undefined} className={CAMPO} />
        </Campo>
        <Campo nombre="empresa" etiqueta={t("form.empresa")} error={errores.empresa}>
          <input id="empresa" name="empresa" type="text" required minLength={2} maxLength={120} autoComplete="organization" placeholder={t("form.empresaPh")} aria-invalid={!!errores.empresa} aria-describedby={errores.empresa ? "empresa-error" : undefined} className={CAMPO} />
        </Campo>
        <Campo nombre="correo" etiqueta={t("form.correo")} nota={t("form.correoNota")} error={errores.correo}>
          <input id="correo" name="correo" type="email" required maxLength={254} autoComplete="email" inputMode="email" placeholder={t("form.correoPh")} aria-invalid={!!errores.correo} aria-describedby={errores.correo ? "correo-error" : "correo-nota"} className={CAMPO} />
        </Campo>
        <Campo nombre="whatsapp" etiqueta={t("form.whatsapp")} opcional={t("form.opcional")} error={errores.whatsapp}>
          <input id="whatsapp" name="whatsapp" type="tel" maxLength={24} autoComplete="tel" inputMode="tel" placeholder={t("form.whatsappPh")} aria-invalid={!!errores.whatsapp} aria-describedby={errores.whatsapp ? "whatsapp-error" : undefined} className={CAMPO} />
        </Campo>
      </div>

      <div className="mt-5">
        <label className="flex cursor-pointer items-start gap-3 text-sm leading-relaxed text-foreground-muted">
          <input type="checkbox" name="consentimiento" value="si" required className="mt-1 size-4 shrink-0 cursor-pointer accent-action" aria-invalid={!!errores.consentimiento} aria-describedby={errores.consentimiento ? "consentimiento-error" : undefined} />
          <span>
            {t.rich("form.acepto", {
              aviso: (trozo) => (
                <Link href="/privacidad" target="_blank" className="text-link underline underline-offset-4 hover:text-link-hover">
                  {trozo}
                </Link>
              ),
            })}
          </span>
        </label>
        {errores.consentimiento && (
          <p id="consentimiento-error" className="mt-2 text-sm text-rose-300">
            {errores.consentimiento}
          </p>
        )}
      </div>

      {estado.fase === "editando" && estado.general && (
        <p role="alert" className="mt-5 rounded-xl border border-rose-300/40 bg-rose-300/10 px-4 py-3 text-sm text-rose-200">
          {estado.general}
        </p>
      )}

      <div className="mt-7">
        <ConHalo className="w-full">
          <button
            type="submit"
            disabled={enviando}
            className="relative inline-flex h-13 w-full items-center justify-center gap-2 rounded-full bg-action px-7 text-base font-semibold text-on-action shadow-[0_18px_56px_-12px_rgb(83_105_242/0.55)] transition-all hover:-translate-y-0.5 hover:bg-action-hover active:bg-action-active disabled:translate-y-0 disabled:opacity-80"
          >
            {enviando ? (
              <>
                <Loader2 size={18} className="animate-spin" aria-hidden />
                {t("form.enviando")}
              </>
            ) : (
              <>
                {t("form.enviar")}
                <ArrowRight size={18} aria-hidden />
              </>
            )}
          </button>
        </ConHalo>
        <p className="mt-4 text-center text-xs leading-relaxed text-foreground-subtle">{t("form.nota")}</p>
      </div>
    </motion.form>
  );
}

function Campo({
  nombre,
  etiqueta,
  opcional,
  nota,
  error,
  children,
}: {
  nombre: string;
  etiqueta: string;
  opcional?: string;
  nota?: string;
  error?: string;
  children: ReactNode;
}) {
  return (
    <div>
      <label htmlFor={nombre} className="block text-sm font-medium text-foreground">
        {etiqueta}
        {opcional ? <span className="ml-1.5 font-normal text-foreground-subtle">({opcional})</span> : <span className="ml-1 text-accent">*</span>}
      </label>
      {children}
      {error ? (
        <p id={`${nombre}-error`} className="mt-1.5 text-sm text-rose-300">
          {error}
        </p>
      ) : (
        nota && (
          <p id={`${nombre}-nota`} className="mt-1.5 text-xs text-foreground-subtle">
            {nota}
          </p>
        )
      )}
    </div>
  );
}

/** Ya se registró: que revise su correo. */
function Listo({ correo, salio, otra }: { correo: string; salio: boolean; otra: () => void }) {
  const t = useTranslations("prototipo");
  return (
    <motion.div
      role="status"
      initial={{ opacity: 0, scale: 0.97 }}
      animate={{ opacity: 1, scale: 1 }}
      transition={{ duration: 0.5 }}
      className="relative rounded-3xl border border-border bg-ink-900/70 p-8 text-center shadow-[0_40px_120px_-40px_rgb(113_199_164/0.45)] backdrop-blur sm:p-10"
    >
      <Esquinas />
      <ConHalo tamano="-inset-6" tono="jade">
        <span className="relative mx-auto inline-flex h-16 w-16 items-center justify-center rounded-full bg-accent text-ink-950">
          {salio ? <Mail size={28} aria-hidden /> : <CheckCircle2 size={28} aria-hidden />}
        </span>
      </ConHalo>
      <h2 className="mt-7 text-3xl leading-[1.1] font-semibold tracking-[-0.025em] text-foreground sm:text-4xl">
        {salio ? t("listo.titulo") : t("listo.pendienteTitulo")}
      </h2>
      <p className="mt-4 text-base leading-relaxed text-foreground-muted">
        {salio ? t("listo.texto", { correo }) : t("listo.pendienteTexto", { correo })}
      </p>
      {salio && <p className="mt-3 text-sm leading-relaxed text-foreground-subtle">{t("listo.spam")}</p>}
      <Narrador texto={t("narrador.listo")} estado={false} className="mt-6" />
      <div className="mt-8">
        <button type="button" onClick={otra} className="text-sm text-link underline underline-offset-4 hover:text-link-hover">
          {t("listo.otra")}
        </button>
      </div>
    </motion.div>
  );
}

/* ------------------------------------------------------------------ pasos -- */

function Pasos() {
  const t = useTranslations("prototipo");
  const pasos = [
    { clave: "uno", mini: <MiniCorreo /> },
    { clave: "dos", mini: <MiniArchivos /> },
    { clave: "tres", mini: <MiniMapa /> },
  ] as const;
  return (
    <section className="relative isolate overflow-hidden bg-background pt-8 pb-24 sm:pb-32">
      <Escenario variante="formulario" />
      <Container size="wide">
        <h2 className="text-xs font-semibold tracking-[0.3em] text-foreground-subtle uppercase">{t("pasos.titulo")}</h2>
        <ol className="mt-8 grid gap-5 md:grid-cols-3">
          {pasos.map(({ clave, mini }, n) => (
            <motion.li
              key={clave}
              initial={{ opacity: 0, y: 22 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, amount: 0.3 }}
              transition={{ duration: 0.6, delay: n * 0.12 }}
              className="relative flex flex-col overflow-hidden rounded-3xl border border-border bg-foreground/[0.02]"
            >
              <div className="relative h-52 overflow-hidden border-b border-border bg-ink-950/60">{mini}</div>
              <div className="flex flex-1 flex-col p-6">
                <span className="font-mono text-xs text-accent">0{n + 1}</span>
                <h3 className="mt-2 text-xl font-semibold tracking-[-0.015em] text-foreground">{t(`pasos.${clave}.titulo`)}</h3>
                <p className="mt-2 text-sm leading-relaxed text-foreground-muted">{t(`pasos.${clave}.texto`)}</p>
              </div>
            </motion.li>
          ))}
        </ol>

        <p className="mt-12 text-center text-base text-foreground-muted">
          {t("ejemplo.pregunta")}{" "}
          <a href={URL_EJEMPLO} target="_blank" rel="noopener" className="inline-flex items-center gap-1 font-medium text-link underline-offset-4 hover:text-link-hover hover:underline">
            {t("ejemplo.enlace")}
            <ArrowUpRight size={16} aria-hidden />
          </a>
        </p>
      </Container>
    </section>
  );
}

/* Los tres ejemplos animados. Con «reducir movimiento» se quedan quietos en su estado final. */

const VUELTA = { repeat: Infinity, repeatDelay: 1.6, ease: "easeInOut" } as const;

/** 1 · Le llega su liga privada al correo. */
function MiniCorreo() {
  const t = useTranslations("prototipo.demo");
  const quieto = useReducedMotion();
  return (
    <div className="absolute inset-0 grid place-items-center p-6">
      <motion.div
        initial={quieto ? false : { y: 18, opacity: 0 }}
        whileInView={{ y: 0, opacity: 1 }}
        viewport={{ once: true }}
        transition={{ duration: 0.7 }}
        className="w-full max-w-[250px] rounded-2xl border border-border bg-ink-900 p-4 shadow-[0_24px_60px_-24px_rgb(83_105_242/0.6)]"
      >
        <div className="flex items-center gap-2">
          <span className="grid size-6 place-items-center rounded-md gradient-brand text-[9px] font-bold text-white">N</span>
          <span className="text-[11px] font-semibold tracking-[0.14em] text-foreground uppercase">NEWEBD</span>
        </div>
        <p className="mt-3 text-sm font-medium text-foreground">{t("correo")}</p>
        <div className="mt-2 h-1.5 w-4/5 rounded-full bg-foreground/10" />
        <div className="mt-1.5 h-1.5 w-3/5 rounded-full bg-foreground/10" />
        <motion.span
          animate={quieto ? undefined : { scale: [1, 1.05, 1], boxShadow: ["0 0 0 0 rgb(129 149 255 / 0)", "0 0 0 8px rgb(129 149 255 / 0.18)", "0 0 0 0 rgb(129 149 255 / 0)"] }}
          transition={{ duration: 1.8, ...VUELTA }}
          className="mt-3 inline-flex rounded-full bg-action px-3 py-1.5 text-[11px] font-semibold text-on-action"
        >
          {t("boton")}
        </motion.span>
      </motion.div>
    </div>
  );
}

/** 2 · Sube sus Excels y se leen al momento. */
function MiniArchivos() {
  const t = useTranslations("prototipo.demo");
  const quieto = useReducedMotion();
  const archivos = [t("ventas"), t("cobranza"), t("inventario")];
  return (
    <div className="absolute inset-0 flex flex-col justify-center gap-2.5 px-6">
      {archivos.map((nombre, i) => (
        <div key={nombre} className="flex items-center gap-3 rounded-xl border border-border bg-ink-900/90 px-3 py-2">
          <FileSpreadsheet size={16} className="shrink-0 text-accent" aria-hidden />
          <span className="w-28 truncate font-mono text-[11px] text-foreground-muted">{nombre}</span>
          <span className="relative h-1.5 flex-1 overflow-hidden rounded-full bg-foreground/10">
            <motion.span
              className="absolute inset-y-0 left-0 rounded-full gradient-brand"
              initial={quieto ? { width: "100%" } : { width: "0%" }}
              animate={quieto ? { width: "100%" } : { width: ["0%", "100%", "100%"] }}
              transition={quieto ? undefined : { duration: 2.4, times: [0, 0.6, 1], delay: i * 0.45, ...VUELTA }}
            />
          </span>
        </div>
      ))}
    </div>
  );
}

/** 3 · Su operación conectada: el mapa y su sistema de muestra. */
function MiniMapa() {
  const t = useTranslations("prototipo.demo");
  const quieto = useReducedMotion();
  const nodos = [
    { x: 22, y: 30, texto: t("clientes") },
    { x: 78, y: 26, texto: t("nodoVentas") },
    { x: 26, y: 76, texto: t("nodoCobranza") },
    { x: 76, y: 74, texto: t("nodoInventario") },
  ];
  const lineas: [number, number][] = [
    [0, 1],
    [1, 2],
    [1, 3],
    [0, 2],
  ];
  return (
    <div className="absolute inset-0">
      {/* El SVG se estira con la tarjeta (los nodos van en %): las líneas van completas y el flujo es un punteado que corre. */}
      <svg viewBox="0 0 100 100" preserveAspectRatio="none" className="absolute inset-0 size-full" aria-hidden>
        {lineas.map(([a, b], i) => (
          <g key={i}>
            <line x1={nodos[a].x} y1={nodos[a].y} x2={nodos[b].x} y2={nodos[b].y} stroke="rgb(113 199 164 / 0.28)" strokeWidth={1} vectorEffect="non-scaling-stroke" />
            <motion.line
              x1={nodos[a].x}
              y1={nodos[a].y}
              x2={nodos[b].x}
              y2={nodos[b].y}
              stroke="rgb(113 199 164 / 0.9)"
              strokeWidth={1.5}
              strokeDasharray="3 9"
              vectorEffect="non-scaling-stroke"
              initial={{ strokeDashoffset: 0 }}
              animate={quieto ? undefined : { strokeDashoffset: -24 }}
              transition={{ duration: 1.6, repeat: Infinity, ease: "linear", delay: i * 0.2 }}
            />
          </g>
        ))}
      </svg>
      {nodos.map((n, i) => (
        <motion.span
          key={n.texto}
          style={{ left: `${n.x}%`, top: `${n.y}%` }}
          initial={quieto ? false : { opacity: 0, scale: 0.6 }}
          whileInView={{ opacity: 1, scale: 1 }}
          viewport={{ once: true }}
          transition={{ duration: 0.45, delay: i * 0.18 }}
          className="absolute -translate-x-1/2 -translate-y-1/2 rounded-full border border-border-strong bg-ink-900 px-2.5 py-1 text-[11px] font-medium whitespace-nowrap text-foreground shadow-[0_0_24px_-6px_rgb(113_199_164/0.55)]"
        >
          {n.texto}
        </motion.span>
      ))}
      <motion.span
        animate={quieto ? undefined : { opacity: [0.6, 1, 0.6] }}
        transition={{ duration: 2.4, repeat: Infinity, ease: "easeInOut" }}
        className="absolute top-1/2 left-1/2 inline-flex -translate-x-1/2 -translate-y-1/2 items-center gap-1.5 rounded-full bg-accent px-3 py-1 text-[11px] font-semibold text-ink-950"
      >
        <CheckCircle2 size={12} aria-hidden />
        {t("listo")}
      </motion.span>
    </div>
  );
}

