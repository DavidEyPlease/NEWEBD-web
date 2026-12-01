"use client";

import "@/components/home/home-nucleo.css";

import { CapituloAreas, CapituloCasos, CapituloComo, CapituloIA } from "@/components/home/capitulos";
import { Cierre } from "@/components/home/cierre";
import { Entrada } from "@/components/home/entrada";
import { NucleoLienzo, NucleoRespaldo } from "@/components/home/nucleo-lienzo";
import { HomePie } from "@/components/home/pie";

/**
 * Home «núcleo 3D + producto real» (2026-12-01): la entrada con el núcleo de
 * vidrio que absorbe el caos y se despliega en el sistema; luego cuatro
 * capítulos cortos atados al núcleo y el cierre, donde el núcleo estalla en
 * luz. Un solo lienzo 3D fijo detrás de todo (se carga después del contenido).
 */
export default function Home() {
  return (
    <>
      <NucleoLienzo />
      <Entrada
        respaldo={
          <div className="grid h-full place-items-center">
            <NucleoRespaldo ancho={340} className="max-w-[70vw]" />
          </div>
        }
      />
      <CapituloIA />
      <CapituloAreas />
      <CapituloCasos />
      <CapituloComo />
      <Cierre />
      <HomePie />
    </>
  );
}
