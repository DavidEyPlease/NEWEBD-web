/*
 * Línea de tiempo de la entrada del home (núcleo 3D + producto real).
 * Todo se calcula con el progreso p (0–1) del scroll dentro de la sección
 * de la entrada. Nada depende del mouse (David lo rechazó).
 */

export const clamp = (v: number, a = 0, b = 1) => Math.min(b, Math.max(a, v));
export const mezcla = (a: number, b: number, t: number) => a + (b - a) * t;

/** Progreso local 0–1 de p dentro del tramo [a, b]. */
export const tramo = (p: number, a: number, b: number) => clamp((p - a) / (b - a));

export const suave = (x: number) => x * x * (3 - 2 * x);
export const salida = (x: number) => 1 - Math.pow(1 - x, 3);
export const salidaExpo = (x: number) => (x >= 1 ? 1 : 1 - Math.pow(2, -9 * x));
export const entradaSalida = (x: number) => (x < 0.5 ? 4 * x * x * x : 1 - Math.pow(-2 * x + 2, 3) / 2);
/** Campana 0 → 1 → 0 sobre [a, b]. */
export const campana = (p: number, a: number, b: number) => Math.sin(Math.PI * tramo(p, a, b));

/*
 * Momentos de la entrada:
 *  0–0.20  el núcleo flota
 *  0.20–0.45  aparecen las piezas del día a día
 *  0.45–0.70  el núcleo las absorbe
 *  0.70–1  se despliega el sistema y entra el titular
 */

/** Orden de aparición: Excel, WhatsApp 1, factura, WhatsApp 2, correo (índices de las piezas). */
export const ENTRADA = [0, 1, 3, 2, 4];
/** Orden de absorción: primero los mensajes, al final la factura. */
export const ABSORCION = [1, 2, 4, 0, 3];

export function ventanaEntrada(i: number): [number, number] {
  const a = 0.195 + ENTRADA.indexOf(i) * 0.034;
  return [a, a + 0.1];
}

/** Todas terminan antes de 0.70. */
export function ventanaAbsorcion(i: number): [number, number] {
  const a = 0.455 + ABSORCION.indexOf(i) * 0.031;
  return [a, a + 0.118];
}
