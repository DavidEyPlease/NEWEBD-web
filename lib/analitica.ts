/**
 * Analítica propia de newebd.com (como la de Cloverleaf): sin Google, sin
 * terceros y sin cookies, así que no necesita banner. El navegador manda cada
 * vista, cada clic que importa y el tiempo en la página a /api/v, que lo guarda
 * en la base del VPS; David lo ve en el Resumen de admin.newebd.com.
 *
 * - Las vistas y el tiempo los cuenta solo `components/analitica/medidor.tsx`.
 * - Los clics a cotizar, WhatsApp y correo, y el envío del formulario, también
 *   (escucha global). Lo demás se cuenta con `medir()` donde pasa.
 * - Para que un navegador no cuente (David): abrir `newebd.com/?no-medir` una
 *   vez. `?medir` lo vuelve a encender. Se guarda en localStorage.
 * - «visita»: número al azar en sessionStorage mientras la pestaña está abierta.
 *   No hay identificador que dure más que eso.
 */

const CLAVE_VISITA = "newebd.visita";
const CLAVE_APAGADO = "newebd.no-medir";

/** Lo que se cuenta, con los datos que lleva cada evento. */
export type Eventos = {
  /** Clic en un enlace a /contacto («Contáctanos para cotizar» y sus variantes). */
  cotizar: { boton: string };
  /** Clic en un enlace a /prototipo («Comienza tu prototipo», «Regístrate»). */
  prototipo: { boton: string };
  whatsapp: Record<string, never>;
  correo: Record<string, never>;
  /** Envío del formulario de /contacto (antes de irse a formsubmit). */
  "contacto-enviado": { servicio: string };
  /** Clic en un enlace a /prototipo («Comienza tu prototipo», el botón principal desde el 2026-12-01). */
  prototipo: { boton: string };
  /** Se registró en /prototipo (el panel ya le mandó su liga). */
  "prototipo-registro": Record<string, never>;
  "chat-abierto": Record<string, never>;
  /** Primer mensaje que la persona escribe en una conversación del chat. */
  "chat-mensaje": Record<string, never>;
  /** El chat guardó sus datos (nombre + correo + intención). */
  "chat-lead": Record<string, never>;
  /** Pestaña de la demo «Mira a la IA trabajar» elegida a mano. */
  "demo-pestana": { pestana: string };
  "demo-confirmar": Record<string, never>;
  "demo-pago": { accion: "detener" | "es-correcto" };
  "demo-pregunta": { pregunta: string };
  caso: { caso: string; accion: "pestana" | "ver" };
};

export function medicionApagada(): boolean {
  try {
    return window.localStorage.getItem(CLAVE_APAGADO) === "1";
  } catch {
    return false;
  }
}

/** Apaga o enciende la medición de este navegador. */
export function apagarMedicion(apagar: boolean) {
  try {
    if (apagar) window.localStorage.setItem(CLAVE_APAGADO, "1");
    else window.localStorage.removeItem(CLAVE_APAGADO);
  } catch {
    /* sin almacenamiento: no hay nada que recordar */
  }
}

/** La visita de esta pestaña; `nueva` solo la primera vez que se pide. */
export function visitaActual(): { id: string; nueva: boolean } {
  try {
    const guardada = window.sessionStorage.getItem(CLAVE_VISITA);
    if (guardada) return { id: guardada, nueva: false };
    const id = Array.from(window.crypto.getRandomValues(new Uint8Array(8)), (b) => b.toString(16).padStart(2, "0")).join("");
    window.sessionStorage.setItem(CLAVE_VISITA, id);
    return { id, nueva: true };
  } catch {
    return { id: "sin-almacen", nueva: false };
  }
}

/** Manda un registro a /api/v sin esperar respuesta. Nunca truena. */
export function enviar(cuerpo: Record<string, unknown>) {
  if (typeof window === "undefined" || medicionApagada()) return;
  try {
    const datos = JSON.stringify(cuerpo);
    // sendBeacon sobrevive a que la persona se vaya de la página; con texto plano no hay preflight.
    if (navigator.sendBeacon?.("/api/v", datos)) return;
    void fetch("/api/v", { method: "POST", body: datos, keepalive: true }).catch(() => {});
  } catch {
    /* la analítica nunca debe romper la página */
  }
}

/** Cuenta un evento en la página actual. */
export function medir<E extends keyof Eventos>(
  evento: E,
  ...datos: Eventos[E] extends Record<string, never> ? [] : [Eventos[E]]
) {
  if (typeof window === "undefined") return;
  enviar({ tipo: "evento", evento, datos: datos[0] ?? null, ruta: window.location.pathname, visita: visitaActual().id });
}

/*
 * Nombres fijos (en español) de la demo para que el tablero sume igual a quien
 * ve la página en inglés. Mismo orden que `home.demo.tabs` y
 * `home.demo.chat.preguntas` de messages/es.json.
 */
export const DEMO_PESTANAS = ["Captura por ti", "Qué toca hoy", "Lo que no cuadra", "Pregúntale"];
export const DEMO_PREGUNTAS = [
  "¿Qué clientes me deben más de 30 días?",
  "¿Cómo vamos en ventas este mes?",
  "¿Qué se nos está acabando?",
];

/** Ruta de /contacto en los dos idiomas (con y sin /en). */
const CONTACTO = /^(\/en)?\/(contacto|contact)\/?$/;

export function esEnlaceACotizar(url: URL, origen: string) {
  return url.origin === origen && CONTACTO.test(url.pathname);
}

/** Ruta de /prototipo en los dos idiomas (con y sin /en). */
const PROTOTIPO = /^(\/en)?\/(prototipo|prototype)\/?$/;

export function esEnlaceAPrototipo(url: URL, origen: string) {
  return url.origin === origen && PROTOTIPO.test(url.pathname);
}
