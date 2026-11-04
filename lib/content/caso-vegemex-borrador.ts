/**
 * Mientras sea true, el caso Vegemex es borrador: /casos/vegemex da 404 en
 * producción (o sale con aviso, marcas V# y noindex si el build se hace con
 * NEWEBD_VER_BORRADORES=1), el portafolio no la enlaza y el home no muestra sus
 * cifras. Pasarlo a false cuando David valide las cifras y Vegemex dé su
 * permiso por escrito (y poner las cifras del home en messages/*.json →
 * home.casos.items[0].metricas).
 *
 * Archivo aparte a propósito: el home (componente de navegador) importa solo
 * esto, así las cifras de caso-vegemex.ts no viajan al navegador.
 */
export const CASO_VEGEMEX_BORRADOR = true;
