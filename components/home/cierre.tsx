"use client";

import { useEffect, useRef, useState } from "react";
import { motion, useScroll, useTransform } from "framer-motion";
import { ArrowRight, ArrowUpRight } from "lucide-react";
import { useTranslations } from "next-intl";

import { ConHalo } from "@/components/efectos/luces";
import { Narrador } from "@/components/efectos/sistema";
import { Link } from "@/i18n/navigation";
import { CORREO_CONTACTO } from "@/lib/contacto";
import { URL_EJEMPLO } from "@/lib/prototipo";
import { cn } from "@/lib/utils";

import { useMenosMovimiento } from "./comun";
import { NucleoRespaldo } from "./nucleo-lienzo";

/*
 * Cierre · el gran momento (David, 2026-12-01): el núcleo vuelve al centro y
 * hace «pum», una explosión controlada de luz con halo, auroras y destellos
 * (el estallido lo dibuja el lienzo 3D con el progreso de esta sección,
 * `data-cierre`). Luego: «Comienza tu prototipo hoy.», el botón «Regístrate»
 * a /prototipo y, chiquito, el correo.
 *
 * Encuadre (1-dic, David: «el cierre se queda un poco arriba y se corta su
 * animación final»): el núcleo estalla al centro de lo que se ve debajo del
 * encabezado y sube a su lugar cuando aparece el texto. Todo se mide también
 * con el alto de la pantalla (svh) para que quepa en laptops bajas.
 */
export function Cierre() {
  const t = useTranslations("home.cierre");
  const tn = useTranslations("home.narrador");
  const reducido = useMenosMovimiento();
  const ref = useRef<HTMLElement>(null);
  const { scrollYProgress } = useScroll({ target: ref, offset: ["start start", "end end"] });
  const v = useTransform(scrollYProgress, (x) => x);
  const opacidad = useTransform(v, [0.2, 0.38], [0, 1]);
  const y = useTransform(v, [0.2, 0.38], [36, 0]);
  const opBoton = useTransform(v, [0.3, 0.46], [0, 1]);
  const yBoton = useTransform(v, [0.3, 0.46], [20, 0]);
  // Mientras el texto no aparece, el núcleo baja la mitad de lo que mide el
  // texto: así estalla centrado y sube cuando llega el título.
  const texto = useRef<HTMLDivElement>(null);
  const [bajada, setBajada] = useState(0);
  useEffect(() => {
    const el = texto.current;
    if (!el) return;
    const medir = () => setBajada((el.offsetHeight + parseFloat(getComputedStyle(el).marginTop || "0")) / 2);
    medir();
    const ro = new ResizeObserver(medir);
    ro.observe(el);
    return () => ro.disconnect();
  }, []);
  const yNucleo = useTransform(v, [0.2, 0.38], [bajada, 0]);

  return (
    <section
      ref={ref}
      id="prototipo"
      data-capitulo="cierre"
      data-cierre=""
      className={cn("nwe-capa", reducido ? "py-24" : "h-[240svh]")}
    >
      <div
        className={cn(
          "flex w-full flex-col items-center justify-center overflow-hidden px-6 pt-[68px] pb-4",
          reducido ? "min-h-svh" : "sticky top-0 h-svh",
        )}
      >
        {/* El núcleo se dibuja aquí (lienzo 3D); la imagen es el respaldo. */}
        <motion.div
          aria-hidden
          data-nucleo-ancla=""
          data-nucleo-libre=""
          data-nucleo-ajustar=""
          data-nucleo-tam="300"
          data-nucleo-tam-movil="200"
          style={reducido ? undefined : { y: yNucleo }}
          className="relative grid h-[clamp(110px,26svh,250px)] w-[clamp(150px,35svh,340px)] max-w-full flex-none place-items-center"
        >
          <span
            className="nw-halo -inset-24"
            style={{ background: "radial-gradient(closest-side, rgb(83 105 242 / 0.35), rgb(113 199 164 / 0.12) 60%, transparent)" }}
          />
          <NucleoRespaldo ancho={300} className="relative max-h-full max-w-full" />
        </motion.div>

        <motion.div
          ref={texto}
          className="relative z-10 mx-auto mt-[clamp(12px,3.5svh,40px)] flex max-w-[860px] flex-col items-center text-center"
          style={reducido ? { opacity: 1, y: 0 } : { opacity: opacidad, y }}
        >
          <Narrador texto={tn("cierre")} className="mb-[clamp(10px,2.6svh,24px)]" />
          <h2 className="text-[clamp(34px,min(6vw,8.5svh),80px)] leading-[1.02] font-semibold tracking-[-0.035em] text-balance">
            {t("title")}
          </h2>
          <motion.div
            className="mt-[clamp(16px,4svh,36px)] flex flex-col items-center gap-[clamp(12px,2.2svh,20px)]"
            style={reducido ? { opacity: 1, y: 0 } : { opacity: opBoton, y: yBoton }}
          >
            <div className="flex flex-wrap items-center justify-center gap-3 sm:gap-4">
            <ConHalo tamano="-inset-5">
              <Link
                href="/prototipo"
                className="relative inline-flex min-h-[60px] items-center gap-2.5 rounded-full bg-action px-10 text-[18px] font-semibold text-on-action shadow-[0_18px_56px_-14px_rgb(83_105_242/0.8)] transition-[translate,background-color] hover:-translate-y-0.5 hover:bg-action-hover active:bg-action-active"
              >
                {t("boton")}
                <ArrowRight aria-hidden size={19} />
              </Link>
            </ConHalo>
            {/* Que conozcan antes de registrarse (David, 1-dic): la demo con una empresa de ejemplo. */}
            <a
              href={URL_EJEMPLO}
              target="_blank"
              rel="noopener"
              className="inline-flex min-h-[60px] items-center gap-2 rounded-full bg-background/80 px-8 text-[17px] font-medium text-foreground ring-1 ring-inset ring-border-strong transition-colors hover:bg-foreground/[0.10]"
            >
              {t("demo")}
              <ArrowUpRight aria-hidden size={18} />
            </a>
            </div>
            <p className="text-sm text-foreground-subtle">
              {t("alt")}{" "}
              <a href={`mailto:${CORREO_CONTACTO}`} className="text-link underline underline-offset-4 hover:text-link-hover">
                {CORREO_CONTACTO}
              </a>
            </p>
          </motion.div>
        </motion.div>
      </div>
    </section>
  );
}
