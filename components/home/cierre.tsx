"use client";

import { useRef } from "react";
import { motion, useScroll, useTransform } from "framer-motion";
import { ArrowRight } from "lucide-react";
import { useTranslations } from "next-intl";

import { ConHalo } from "@/components/efectos/luces";
import { Narrador } from "@/components/efectos/sistema";
import { Link } from "@/i18n/navigation";
import { CORREO_CONTACTO } from "@/lib/contacto";
import { cn } from "@/lib/utils";

import { useMenosMovimiento } from "./comun";
import { NucleoRespaldo } from "./nucleo-lienzo";

/*
 * Cierre · el gran momento (David, 2026-12-01): el núcleo vuelve al centro y
 * hace «pum», una explosión controlada de luz con halo, auroras y destellos
 * (el estallido lo dibuja el lienzo 3D con el progreso de esta sección,
 * `data-cierre`). Luego: «Comienza tu prototipo hoy.», el botón «Regístrate»
 * a /prototipo y, chiquito, el correo.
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
          "flex w-full flex-col items-center justify-center overflow-hidden px-6",
          reducido ? "min-h-svh" : "sticky top-0 h-svh",
        )}
      >
        {/* El núcleo se dibuja aquí (lienzo 3D); la imagen es el respaldo. */}
        <div
          aria-hidden
          data-nucleo-ancla=""
          data-nucleo-libre=""
          data-nucleo-tam="300"
          data-nucleo-tam-movil="200"
          className="relative grid h-[170px] w-[240px] flex-none place-items-center sm:h-[250px] sm:w-[340px]"
        >
          <span
            className="nw-halo -inset-24"
            style={{ background: "radial-gradient(closest-side, rgb(83 105 242 / 0.35), rgb(113 199 164 / 0.12) 60%, transparent)" }}
          />
          <NucleoRespaldo ancho={300} className="relative max-w-full" />
        </div>

        <motion.div
          className="relative z-10 mx-auto mt-6 flex max-w-[860px] flex-col items-center text-center sm:mt-10"
          style={reducido ? { opacity: 1, y: 0 } : { opacity: opacidad, y }}
        >
          <Narrador texto={tn("cierre")} className="mb-6" />
          <h2 className="text-[clamp(40px,6vw,80px)] leading-[1.02] font-semibold tracking-[-0.035em] text-balance">
            {t("title")}
          </h2>
          <motion.div
            className="mt-9 flex flex-col items-center gap-5"
            style={reducido ? { opacity: 1, y: 0 } : { opacity: opBoton, y: yBoton }}
          >
            <ConHalo tamano="-inset-5">
              <Link
                href="/prototipo"
                className="relative inline-flex min-h-[60px] items-center gap-2.5 rounded-full bg-action px-10 text-[18px] font-semibold text-on-action shadow-[0_18px_56px_-14px_rgb(83_105_242/0.8)] transition-[translate,background-color] hover:-translate-y-0.5 hover:bg-action-hover active:bg-action-active"
              >
                {t("boton")}
                <ArrowRight aria-hidden size={19} />
              </Link>
            </ConHalo>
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
