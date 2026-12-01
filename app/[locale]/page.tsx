"use client";

import { Arranque } from "@/components/home/arranque";
import { Recorrido } from "@/components/home/recorrido";

/**
 * Home «sistema de operación con IA»: un recorrido continuo con scroll
 * natural (components/home/recorrido.tsx).
 */
export default function Home() {
  return (
    <>
      {/* Arranque del sistema: una vez por sesión, encima del contenido que ya cargó. */}
      <Arranque />
      <Recorrido />
    </>
  );
}
