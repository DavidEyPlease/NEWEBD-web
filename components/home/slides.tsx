"use client";

import { HomeAreas } from "./areas";
import { HomeCasos } from "./casos";
import { HomeCierre } from "./cierre";
import { HomeDemo } from "./demo";
import { HomeHero } from "./hero";
import { HomePie } from "./pie";
import { HomePorQue } from "./por-que";
import { HomeProceso } from "./proceso";

/*
 * Home de escritorio: una sección por slide, en el orden del diseño aprobado.
 * Los componentes viven fuera del render para que no se vuelvan a montar.
 */
const Inicio = () => <HomeHero modo="slide" />;
const Demo = () => <HomeDemo modo="slide" />;
const Areas = () => <HomeAreas modo="slide" />;
const Casos = () => <HomeCasos modo="slide" />;
const Como = () => <HomeProceso modo="slide" />;
const PorQue = () => <HomePorQue modo="slide" />;
const Contacto = () => (
  <div className="flex h-full w-full flex-col">
    <HomeCierre modo="slide" className="h-auto min-h-0 flex-1" />
    <HomePie modo="slide" />
  </div>
);

/** `id` es también el ancla (#demo, #casos…); `etiqueta`, la llave de home.slides. */
export const SLIDES_HOME = [
  { id: "inicio", etiqueta: "inicio", Component: Inicio },
  { id: "demo", etiqueta: "demo", Component: Demo },
  { id: "areas", etiqueta: "areas", Component: Areas },
  { id: "casos", etiqueta: "casos", Component: Casos },
  { id: "como", etiqueta: "como", Component: Como },
  { id: "por-que", etiqueta: "porQue", Component: PorQue },
  { id: "contacto", etiqueta: "contacto", Component: Contacto },
] as const;
