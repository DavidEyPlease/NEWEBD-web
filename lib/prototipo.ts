/**
 * «Comienza tu prototipo hoy · Regístrate» (2026-12-01). El formulario de
 * /prototipo manda el registro al panel de NEWEBD (app.newebd.com/api/registro),
 * que crea el prospecto, le manda su liga privada por correo y avisa al equipo.
 * Ahí mismo vive la página donde sube sus Excels y ve su prototipo.
 *
 * NEXT_PUBLIC_PANEL_URL cambia el panel (en local, p. ej. http://localhost:3125).
 */

export const PANEL_URL = (process.env.NEXT_PUBLIC_PANEL_URL || "https://app.newebd.com").replace(/\/+$/, "");

/** El sistema de muestra de una empresa inventada: para que vea cómo queda antes de registrarse. */
export const URL_EJEMPLO = `${PANEL_URL}/mapa/ejemplo`;

/** El campo trampa: oculto para la persona; si llega lleno, es un robot. Mismo nombre que en el panel. */
export const CAMPO_TRAMPA = "sitio_web";

export type CampoRegistro = "nombre" | "empresa" | "correo" | "whatsapp" | "consentimiento";

export type ResultadoRegistro =
  | { ok: true; correo: "enviado" | "pendiente" }
  | { ok: false; campo?: CampoRegistro; error: string }
  | { ok: false; red: true };

export async function registrar(datos: {
  nombre: string;
  empresa: string;
  correo: string;
  whatsapp: string;
  consentimiento: boolean;
  idioma: string;
  trampa: string;
}): Promise<ResultadoRegistro> {
  const { trampa, ...resto } = datos;
  try {
    const r = await fetch(`${PANEL_URL}/api/registro`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ ...resto, [CAMPO_TRAMPA]: trampa }),
    });
    const cuerpo = (await r.json().catch(() => null)) as ResultadoRegistro | null;
    if (!cuerpo) return { ok: false, red: true };
    return cuerpo;
  } catch {
    return { ok: false, red: true };
  }
}
