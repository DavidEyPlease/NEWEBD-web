/*
 * Un solo requestAnimationFrame para todo el home: primero todas las tareas
 * leen el DOM (posiciones) y después escriben (transformaciones y WebGL).
 * Así no se fuerza el layout dos veces por cuadro.
 *
 * Con `?captura` en la URL no corre solo: el script de grabación llama a
 * `window.__home.cuadro(scrollY, segundos)` cuadro por cuadro (reloj virtual).
 */

import type { Etiqueta, RectPx } from "./nucleo/motor";

export type Tarea = {
  leer?: (t: number, dt: number) => void;
  escribir?: (t: number, dt: number) => void;
};

/** Lo que la entrada le pasa al lienzo 3D y lo que el lienzo le devuelve. */
export const estadoHome: {
  entrada: number;
  enEntrada: boolean;
  panel: RectPx | null;
  etiquetas: Etiqueta[];
  motorListo: boolean;
} = {
  entrada: 0,
  enEntrada: true,
  panel: null,
  etiquetas: [],
  motorListo: false,
};

const tareas = new Set<Tarea>();
let id = 0;
let anterior: number | null = null;
let captura = false;

function correr(t: number, dt: number) {
  for (const tarea of tareas) tarea.leer?.(t, dt);
  for (const tarea of tareas) tarea.escribir?.(t, dt);
}

function bucle(ahora: number) {
  const t = ahora / 1000;
  const dt = anterior == null ? 1 / 60 : Math.min(0.1, t - anterior);
  anterior = t;
  correr(t, dt);
  id = tareas.size ? requestAnimationFrame(bucle) : 0;
}

type ConHome = Window & {
  __home?: { cuadro: (y: number, t: number) => boolean; listo: () => boolean };
};

export function suscribir(tarea: Tarea) {
  tareas.add(tarea);
  if (typeof window !== "undefined") {
    captura = new URLSearchParams(window.location.search).has("captura");
    if (captura) {
      let tCaptura = 0;
      (window as ConHome).__home = {
        cuadro(y: number, t: number) {
          window.scrollTo({ top: y, behavior: "instant" });
          const dt = Math.max(0, t - tCaptura);
          tCaptura = t;
          correr(t, dt);
          return true;
        },
        listo: () => estadoHome.motorListo,
      };
    } else if (!id) {
      anterior = null;
      id = requestAnimationFrame(bucle);
    }
  }
  return () => {
    tareas.delete(tarea);
  };
}

export function enCaptura() {
  return captura || (typeof window !== "undefined" && new URLSearchParams(window.location.search).has("captura"));
}
