"use client";

import { useSyncExternalStore } from "react";

/**
 * El home de escritorio va en slides (scroll-hijack) solo cuando caben:
 * pantalla ancha, con altura suficiente y sin «reducir movimiento».
 * En cualquier otro caso (teléfono, tableta, laptop con poca altura o
 * reduce-motion) va apilado con scroll normal.
 */
const QUERY =
  "(min-width: 1024px) and (min-height: 700px) and (prefers-reduced-motion: no-preference)";

function subscribe(onChange: () => void) {
  const mql = window.matchMedia(QUERY);
  mql.addEventListener("change", onChange);
  return () => mql.removeEventListener("change", onChange);
}

/**
 * En el servidor devuelve false: el HTML trae el home apilado completo (todo
 * el texto para buscadores y el teléfono lo ve bien desde el primer frame).
 * En escritorio cambia a slides al hidratar.
 */
export function useHomeSlides() {
  return useSyncExternalStore(
    subscribe,
    () => window.matchMedia(QUERY).matches,
    () => false,
  );
}
