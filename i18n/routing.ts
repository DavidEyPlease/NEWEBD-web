import { defineRouting } from "next-intl/routing";

export const routing = defineRouting({
  locales: ["es", "en"] as const,
  defaultLocale: "es",
  // Español sin prefijo, inglés bajo /en/.
  localePrefix: "as-needed",
  // Slugs traducidos por idioma.
  pathnames: {
    "/": "/",
    "/servicios": {
      es: "/servicios",
      en: "/services",
    },
    "/portafolio": {
      es: "/portafolio",
      en: "/portfolio",
    },
    "/portafolio/[slug]": {
      es: "/portafolio/[slug]",
      en: "/portfolio/[slug]",
    },
    "/contacto": {
      es: "/contacto",
      en: "/contact",
    },
    // «Comienza tu prototipo hoy · Regístrate» (2026-12-01): la forma principal de captar prospectos
    "/prototipo": {
      es: "/prototipo",
      en: "/prototype",
    },
    // Aviso de privacidad (borrador por validar con David)
    "/privacidad": {
      es: "/privacidad",
      en: "/privacy",
    },
    // Caso de estudio largo (solo español; la versión en inglés manda aquí)
    "/casos/vegemex": {
      es: "/casos/vegemex",
      en: "/cases/vegemex",
    },
    // Página del proyecto Vegemex (no indexada, se comparte por liga)
    "/vegemex": {
      es: "/vegemex",
      en: "/vegemex",
    },
    // Cotización/propuesta original, preservada como sub-ruta
    "/vegemex/cotizacion": {
      es: "/vegemex/cotizacion",
      en: "/vegemex/cotizacion",
    },
    // «Comienza tu prototipo»: registro (la página la construye otro trabajo).
    "/prototipo": "/prototipo",
    // Propuesta de ERP para CloverleafAWS (no indexada, se comparte por liga)
    "/cloverleaf": {
      es: "/cloverleaf",
      en: "/cloverleaf",
    },
    // Cotización de CloverleafAWS (misma lógica que /vegemex/cotizacion)
    "/cloverleaf/cotizacion": {
      es: "/cloverleaf/cotizacion",
      en: "/cloverleaf/cotizacion",
    },
  },
});

export type Locale = (typeof routing.locales)[number];
