/**
 * Caso estrella (Vegemex): lo comparten la página /casos/vegemex y la tarjeta
 * del caso principal en el home, para que título y cifras digan lo mismo en
 * los dos lados.
 *
 * Reglas: nada de montos, clientes de Vegemex, nombres de su equipo ni datos
 * de su operación. Cada cifra lleva `v`, su número en la lista de validación
 * (`Propuestas/_Ventas/caso-vegemex-por-validar.md`).
 */

/**
 * Mientras sea true, el caso es borrador: la página sale con aviso, marcas V#
 * y noindex, y el portafolio no la enlaza. Pasarlo a false cuando David valide
 * las cifras y Vegemex dé su permiso por escrito.
 */
export const CASO_VEGEMEX_BORRADOR = true;

export type MetricaCaso = {
  valor: string;
  /** Texto completo, para la página del caso. */
  texto: string;
  /** Texto corto, para una tarjeta. */
  corto: string;
  /** Número en la lista de validación (V#). */
  v: number;
};

const METRICAS: MetricaCaso[] = [
  {
    valor: "259",
    texto: "solicitudes del equipo de Vegemex atendidas entre septiembre y octubre de 2026",
    corto: "cambios pedidos por su equipo en 7 semanas",
    v: 3,
  },
  {
    valor: "97 %",
    texto: "de esas solicitudes ya están en producción",
    corto: "ya en producción",
    v: 4,
  },
  {
    valor: "3 de 4",
    texto: "cambios salen a producción en menos de 24 horas",
    corto: "cambios salen en menos de 24 h",
    v: 5,
  },
  {
    valor: "98 de 99",
    texto: "datos que la IA propone para una carga nueva coinciden con lo que captura el equipo",
    corto: "datos que la IA llena bien en una carga nueva",
    v: 6,
  },
];

export const CASO_VEGEMEX = {
  ruta: "/casos/vegemex",
  cliente: "Vegemex",
  industria: "Agroexportación",
  /** Título de la página, partido para pintar en degradado el destacado. */
  titulo: {
    antes: "De un Excel por área a ",
    destacado: "un sistema de operación con IA",
    despues: ".",
  },
  /** Título para la tarjeta del home. */
  tituloTarjeta: "Una agroexportadora que ya opera en un sistema con IA.",
  /** Una o dos frases para la tarjeta del home. */
  bajada:
    "Toda la operación de Vegemex, de la siembra a la liquidación, en un solo sistema. Su IA arma el plan de pedidos, lee documentos y escribe el resumen del campo cada mañana.",
  metricas: METRICAS,
  /** Las tres que conviene usar en la tarjeta del home, en este orden. */
  metricasTarjeta: [METRICAS[0], METRICAS[2], METRICAS[3]],
} as const;
