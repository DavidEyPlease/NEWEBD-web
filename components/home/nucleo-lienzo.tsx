"use client";

import { useEffect, useRef } from "react";
import Image from "next/image";
import { useLocale } from "next-intl";

import { cn } from "@/lib/utils";

import { useMenosMovimiento } from "./comun";
import { enCaptura, estadoHome, suscribir, type Tarea } from "./director";
import type { DestinoHilo } from "./nucleo/hilos";
import { clamp, tramo } from "./nucleo/linea";
import type { Motor } from "./nucleo/motor";

/*
 * Lienzo 3D fijo detrás de todo el home. Three.js se carga después del
 * contenido (cuando la página terminó de cargar y el navegador está libre):
 * el titular y los textos nunca esperan al 3D. Si WebGL falla, o con
 * «reducir movimiento», se queda la imagen del núcleo (NucleoRespaldo).
 *
 * Fuera de la entrada, el núcleo es el hilo conductor: va a la ancla
 * (`data-nucleo-ancla`) del capítulo que se está leyendo (`data-capitulo`) y
 * tiende hilos de luz a sus paneles (`data-nucleo-hilo`). En el cierre
 * (`data-cierre`) estalla con el scroll.
 */

const MAX_HILOS = { escritorio: 6, movil: 4 };

function crearTarea(motor: Motor, ligero: boolean): Tarea {
  const ancla = { x: 0, y: 0, tam: 200 };
  const suave = { x: 0, y: 0, tam: 200, listo: false };
  const fuerzas = new Map<HTMLElement, number>();
  let activos = new Set<HTMLElement>();
  let cierre = 0;
  let hilos: DestinoHilo[] = [];
  const max = ligero ? MAX_HILOS.movil : MAX_HILOS.escritorio;
  // Calidad adaptativa: si en 2 s el promedio baja de ~45 fps, menos resolución.
  let ventana: number[] = [];
  let tInicio: number | null = null;
  const captura = enCaptura();

  return {
    leer() {
      const vw = window.innerWidth;
      const vh = window.innerHeight;
      let activo: HTMLElement | null = null;
      for (const c of document.querySelectorAll<HTMLElement>("[data-capitulo]")) {
        if (c.getBoundingClientRect().top < vh * 0.62) activo = c;
      }
      const panel = estadoHome.panel;
      if (!activo || activo.dataset.capitulo === "entrada") {
        if (panel) {
          const estrecho = vw < 900;
          ancla.tam = panel.w * (estrecho ? 0.6 : 0.4);
          ancla.x = panel.cx;
          ancla.y = estrecho ? panel.cy : panel.cy - panel.h / 2 - ancla.tam * 0.06;
        }
        activos = new Set();
      } else {
        const el = activo.querySelector<HTMLElement>("[data-nucleo-ancla]");
        if (el) {
          const r = el.getBoundingClientRect();
          const base = parseFloat(el.dataset.nucleoTam ?? "180");
          const movil = parseFloat(el.dataset.nucleoTamMovil ?? String(base * 0.62));
          ancla.tam = vw < 640 ? movil : base;
          // El cierre se ajusta al alto de la pantalla: el núcleo no pasa del ancho de su caja.
          if (el.hasAttribute("data-nucleo-ajustar")) ancla.tam = Math.min(ancla.tam, r.width * 0.88);
          ancla.x = r.left + r.width / 2;
          const y = r.top + r.height / 2;
          ancla.y = el.hasAttribute("data-nucleo-libre") ? y : clamp(y, vh * 0.2, vh * 0.8);
        }
        activos = new Set([...activo.querySelectorAll<HTMLElement>("[data-nucleo-hilo]")].slice(0, max));
      }
      for (const el of activos) if (!fuerzas.has(el)) fuerzas.set(el, 0);

      hilos = [];
      for (const [el, fuerza] of fuerzas) {
        if (hilos.length >= max) break;
        const r = el.getBoundingClientRect();
        // Crece cuando el panel entra a la pantalla; se apaga cuando sale por arriba.
        const crece = clamp((vh * 0.98 - r.top) / (vh * 0.32)) * clamp(r.bottom / (vh * 0.18));
        hilos.push({ x: r.left, y: r.top, w: r.width, h: r.height, fuerza, crece });
      }

      const cierreEl = document.querySelector<HTMLElement>("[data-cierre]");
      if (cierreEl) {
        const r = cierreEl.getBoundingClientRect();
        const recorrido = r.height - vh;
        cierre = tramo(recorrido > 0 ? clamp(-r.top / recorrido) : 0, 0.06, 0.62);
      }
    },
    escribir(t, dt) {
      const k = 1 - Math.exp(-dt * 5.5);
      for (const [el, f] of fuerzas) {
        const n = f + ((activos.has(el) ? 1 : 0) - f) * (1 - Math.exp(-dt * 4));
        if (n < 0.01 && !activos.has(el)) fuerzas.delete(el);
        else fuerzas.set(el, n);
      }
      if (estadoHome.enEntrada || !suave.listo) {
        Object.assign(suave, ancla, { listo: true });
      } else {
        suave.x += (ancla.x - suave.x) * k;
        suave.y += (ancla.y - suave.y) * k;
        suave.tam += (ancla.tam - suave.tam) * k;
      }
      estadoHome.etiquetas = motor.actualizar({
        t,
        entrada: estadoHome.entrada,
        enEntrada: estadoHome.enEntrada,
        panel: estadoHome.panel,
        ancla: suave,
        hilos,
        cierre,
      });
      motor.render();

      if (captura) return;
      if (tInicio == null) tInicio = t;
      if (t - tInicio > 3) {
        ventana.push(dt);
        if (ventana.length >= 120) {
          const promedio = ventana.reduce((a, b) => a + b, 0) / ventana.length;
          if (promedio > 1 / 45) motor.bajarCalidad();
          ventana = [];
        }
      }
    },
  };
}

export function NucleoLienzo() {
  const ref = useRef<HTMLCanvasElement>(null);
  const reducido = useMenosMovimiento();
  const locale = useLocale();

  useEffect(() => {
    const html = document.documentElement;
    if (enCaptura()) html.setAttribute("data-captura", "");
    if (reducido) {
      html.dataset.nucleo = "quieto";
      return;
    }
    const lienzo = ref.current;
    if (!lienzo) return;
    let motor: Motor | null = null;
    let quitar = () => {};
    let cancelado = false;
    let espera = 0;
    html.dataset.nucleo = "cargando";

    async function iniciar() {
      try {
        if (!document.createElement("canvas").getContext("webgl2")) throw new Error("sin WebGL2");
        const { crearMotor } = await import("./nucleo/motor");
        const ligero = window.innerWidth < 900 || window.matchMedia("(pointer: coarse)").matches;
        const m = await crearMotor({ lienzo: lienzo as HTMLCanvasElement, ligero, locale, capturable: enCaptura() });
        await m.compilar();
        if (cancelado) {
          m.destruir();
          return;
        }
        motor = m;
        quitar = suscribir(crearTarea(m, ligero));
        estadoHome.motorListo = true;
        html.dataset.nucleo = "listo";
      } catch (error) {
        console.warn("[núcleo 3D] se queda la imagen de respaldo:", error);
        html.dataset.nucleo = "respaldo";
      }
    }
    // Después del contenido: con la página cargada y el navegador libre.
    const arrancar = () => {
      espera = window.setTimeout(() => {
        if ("requestIdleCallback" in window) window.requestIdleCallback(() => void iniciar(), { timeout: 1200 });
        else void iniciar();
      }, 60);
    };
    if (document.readyState === "complete") arrancar();
    else window.addEventListener("load", arrancar, { once: true });

    const alRedimensionar = () => motor?.redimensionar();
    window.addEventListener("resize", alRedimensionar);
    return () => {
      cancelado = true;
      window.clearTimeout(espera);
      window.removeEventListener("load", arrancar);
      window.removeEventListener("resize", alRedimensionar);
      quitar();
      motor?.destruir();
      estadoHome.motorListo = false;
    };
  }, [reducido, locale]);

  return (
    <>
      <div className="nwe-fondo" aria-hidden />
      <canvas ref={ref} className="nwe-lienzo" aria-hidden />
    </>
  );
}

/** Imagen del núcleo: respaldo mientras carga el 3D, si WebGL falla o con «reducir movimiento». */
export function NucleoRespaldo({ className, ancho = 330 }: { className?: string; ancho?: number }) {
  return (
    <Image
      src="/home/nucleo-respaldo.webp"
      alt=""
      aria-hidden
      width={660}
      height={516}
      unoptimized
      priority
      className={cn("nwe-respaldo h-auto", className)}
      style={{ width: ancho }}
    />
  );
}
