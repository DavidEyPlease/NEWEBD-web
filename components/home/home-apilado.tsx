"use client";

import { HomeAreas } from "./areas";
import { HomeCasos } from "./casos";
import { HomeCierre } from "./cierre";
import { HomeDemo } from "./demo";
import { HomeHero } from "./hero";
import { HomePie } from "./pie";
import { HomePorQue } from "./por-que";
import { HomeProceso } from "./proceso";

/**
 * Home apilado: el mismo contenido que los slides, con scroll normal y sin
 * scroll-hijack. Es el que ve el teléfono, la tableta, una laptop con poca
 * altura o quien tiene «reducir movimiento». También es el HTML del servidor.
 */
export function HomeApilado() {
  return (
    <>
      <HomeHero modo="apilado" />
      <HomeDemo modo="apilado" />
      <HomeAreas modo="apilado" />
      <HomeCasos modo="apilado" />
      <HomeProceso modo="apilado" />
      <HomePorQue modo="apilado" />
      <HomeCierre modo="apilado" />
      <HomePie />
    </>
  );
}
