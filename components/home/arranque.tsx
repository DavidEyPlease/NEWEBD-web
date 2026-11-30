"use client";

import { useLayoutEffect, useRef } from "react";
import { useTranslations } from "next-intl";

/*
 * Arranque del sistema: la primera vez por sesión, en el inicio, la cinta se
 * arma y dice «Iniciando NEWEBD…» durante ~1.4 s.
 *  - No retrasa nada: el contenido carga debajo y la capa se va sola por CSS
 *    (aunque el JavaScript todavía no llegue).
 *  - Un script en línea, justo después de la capa, la oculta antes de pintar
 *    si ya se vio en esta sesión o si el sistema pide «reducir movimiento».
 *  - Un clic, un toque o una tecla la saltan.
 */

const CLAVE = "newebd.arranque";

const SCRIPT = `(function(){var e=document.getElementById("nw-arranque");if(!e)return;try{if(window.matchMedia("(prefers-reduced-motion: reduce)").matches||sessionStorage.getItem("${CLAVE}")){e.setAttribute("data-oculto","");return}sessionStorage.setItem("${CLAVE}","1");window.__nwArranque=true}catch(x){e.setAttribute("data-oculto","")}})();`;

type ConArranque = Window & { __nwArranque?: boolean };

export function Arranque() {
  const t = useTranslations("home.arranque");
  const ref = useRef<HTMLDivElement>(null);

  useLayoutEffect(() => {
    const capa = ref.current;
    if (!capa) return;
    const w = window as ConArranque;
    // Solo en la carga que lo pidió (navegar de vuelta al inicio no lo repite).
    if (!w.__nwArranque) {
      capa.setAttribute("data-oculto", "");
      return;
    }
    w.__nwArranque = false;
    let fin = 0;
    function quitar() {
      window.removeEventListener("pointerdown", cerrar);
      window.removeEventListener("keydown", cerrar);
      window.clearTimeout(fin);
    }
    function cerrar() {
      capa?.setAttribute("data-oculto", "");
      quitar();
    }
    window.addEventListener("pointerdown", cerrar);
    window.addEventListener("keydown", cerrar);
    fin = window.setTimeout(cerrar, 1600);
    return quitar;
  }, []);

  return (
    <>
      <div ref={ref} id="nw-arranque" className="nw-arranque" aria-hidden suppressHydrationWarning>
        <div
          className="pointer-events-none absolute inset-0"
          style={{
            background:
              "radial-gradient(ellipse 50% 40% at 50% 46%, rgb(83 105 242 / 0.22), rgb(113 199 164 / 0.08) 55%, transparent 80%)",
          }}
        />
        <div className="relative flex flex-col items-center">
          <svg width="96" height="78" viewBox="0 0 272 219" aria-hidden>
            <defs>
              <linearGradient id="nw-arranque-posterior" gradientUnits="userSpaceOnUse" x1="-44" y1="146" x2="294" y2="135">
                <stop offset="0" stopColor="#3f438e" />
                <stop offset="0.22" stopColor="#334da1" />
                <stop offset="0.72" stopColor="#29677d" />
                <stop offset="1" stopColor="#37877a" />
              </linearGradient>
              <linearGradient id="nw-arranque-frontal" gradientUnits="userSpaceOnUse" x1="42" y1="37" x2="236" y2="194">
                <stop offset="0" stopColor="#5369f2" />
                <stop offset="0.31" stopColor="#3b8bdd" />
                <stop offset="0.71" stopColor="#249f9b" />
                <stop offset="1" stopColor="#71c7a4" />
              </linearGradient>
            </defs>
            <path
              className="nw-arma-izq"
              fill="url(#nw-arranque-posterior)"
              d="M 20.5 87.8 L 142 154 L 137 162.2 L 85.1 193.5 C 56.4 210.9 20.5 190.5 20.5 156.1 Z M 129 61.8 L 185.8 26.4 C 214.4 8.5 251.8 28.8 251.8 62.7 V 131.7 Z"
            />
            <path
              className="nw-arma-der"
              fill="url(#nw-arranque-frontal)"
              d="M 20.5 63 C 20.5 29.4 57.7 8.6 86.4 25.9 L 251.8 128.2 V 157.4 C 251.8 190.7 215.7 210.4 187.2 193.1 L 20.5 89.6 Z"
            />
          </svg>
          <p className="mt-6 font-mono text-[13px] tracking-wide text-foreground-muted">
            <span className="font-semibold text-accent">NEWEBD ›</span> {t("iniciando")}
            <span className="nw-caret ml-1 inline-block h-[13px] w-[6px] translate-y-[2px] bg-accent/80" />
          </p>
          <span className="mt-4 block h-px w-40 overflow-hidden rounded-full bg-foreground/10">
            <span
              className="nw-carga block h-full w-full"
              style={{ background: "linear-gradient(90deg, #5369f2, #3b8bdd 31%, #249f9b 71%, #71c7a4)" }}
            />
          </span>
        </div>
      </div>
      <script dangerouslySetInnerHTML={{ __html: SCRIPT }} />
    </>
  );
}
