"use client";

import { useTranslations } from "next-intl";

import { ScrollExperience } from "@/components/experience/scroll-experience";
import { Arranque } from "@/components/home/arranque";
import { HomeApilado } from "@/components/home/home-apilado";
import { SLIDES_HOME } from "@/components/home/slides";
import { useHomeSlides } from "@/lib/hooks/use-home-slides";

/**
 * Home «sistema de operación con IA» (diseño aprobado por David el 2026-11-03).
 * Escritorio: slides con scroll-hijack. Lo demás: apilado con scroll normal.
 */
export default function Home() {
  const t = useTranslations("home.slides");
  const enSlides = useHomeSlides();

  const slides = SLIDES_HOME.map((s) => ({
    id: s.id,
    label: t(s.etiqueta),
    Component: s.Component,
  }));

  return (
    <>
      {/* Arranque del sistema: una vez por sesión, encima del contenido que ya cargó. */}
      <Arranque />
      {enSlides ? <ScrollExperience slides={slides} /> : <HomeApilado />}
    </>
  );
}
