"use client";

import { ActoEmpresa } from "./areas";
import { ActoCasos } from "./casos";
import { ActoCierre } from "./cierre";
import { ActoDemo } from "./demo";
import { ActoLlegada } from "./llegada";
import { HomePie } from "./pie";
import { HomePorQue } from "./por-que";
import { ActoCamino } from "./proceso";

/**
 * El home como una sola toma de cámara continua (decisión de David,
 * 2026-11-30): de la ciudad a la oficina, a la PC y adentro del sistema; luego
 * la empresa conectada, los casos, el camino y de vuelta a la ciudad. El
 * scroll mueve la cámara y NEWEBD narra. Sin slides ni scroll secuestrado.
 */
export function Recorrido() {
  return (
    <>
      <ActoLlegada />
      <ActoDemo />
      <ActoEmpresa />
      <ActoCasos />
      <ActoCamino />
      <HomePorQue />
      <ActoCierre />
      <HomePie />
    </>
  );
}
