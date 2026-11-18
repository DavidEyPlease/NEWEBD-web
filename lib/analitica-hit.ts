/**
 * Lado servidor de la analítica propia (ruta /api/v): revisa y limpia lo que
 * manda el navegador antes de pasarlo a la base (función registrar_web del
 * Postgres del VPS, ver newebd-platform/deploy/vps/cambios/20261118_analitica_web.sql).
 *
 * Sin dependencias ni alias de importación: se prueba con `node --test lib/analitica-hit.test.ts`.
 */

export type Hit = {
  p_tipo: "vista" | "evento" | "tiempo";
  p_ruta: string;
  p_visita: string;
  p_evento: string | null;
  p_datos: Record<string, string | number> | null;
  p_segundos: number | null;
  p_entrada: boolean;
  p_origen: string | null;
  p_utm_source: string | null;
  p_utm_medium: string | null;
  p_utm_campaign: string | null;
  p_dispositivo: "celular" | "tableta" | "computadora" | null;
  p_idioma: "es" | "en" | null;
};

/** Navegadores automáticos, vistas previas de enlaces y herramientas: no cuentan. */
export const BOT =
  /bot|crawl|spider|slurp|headless|lighthouse|pagespeed|preview|monitor|curl|wget|python|axios|node-fetch|go-http|java\/|okhttp|facebookexternalhit|whatsapp|telegram|slack|discord|embedly|bingpreview|phantom|selenium|puppeteer|playwright/i;

/** Dominios propios: si alguien llega desde aquí no es «origen» (navegó dentro de la web). */
const PROPIOS = new Set(["newebd.com", "localhost", "127.0.0.1"]);

const texto = (v: unknown, max: number): string | null => {
  if (typeof v !== "string") return null;
  const s = v.trim().slice(0, max);
  return s || null;
};

const clave = (v: unknown, max: number): string | null => {
  const s = texto(v, max)?.toLowerCase().replace(/[^a-z0-9._+ -]/g, "");
  return s || null;
};

/** «https://www.google.com/search?q=…» → «google.com»; propio o ilegible → null. */
export function origenDe(referrer: unknown): string | null {
  const r = texto(referrer, 500);
  if (!r) return null;
  try {
    const host = new URL(r).hostname.toLowerCase().replace(/^www\./, "");
    if (!host || PROPIOS.has(host)) return null;
    return host.slice(0, 120);
  } catch {
    return null;
  }
}

/** Ruta limpia: sin consulta ni ancla, sin barra final (salvo «/»). */
export function rutaDe(v: unknown): string | null {
  const r = texto(v, 300);
  if (!r || !r.startsWith("/")) return null;
  const limpia = r.split(/[?#]/)[0].replace(/\/+$/, "") || "/";
  return limpia.slice(0, 200);
}

function datosDe(v: unknown): Record<string, string | number> | null {
  if (!v || typeof v !== "object" || Array.isArray(v)) return null;
  const fuera: Record<string, string | number> = {};
  for (const [k, val] of Object.entries(v as Record<string, unknown>).slice(0, 6)) {
    if (!/^[a-zA-Z0-9_-]{1,30}$/.test(k)) continue;
    if (typeof val === "number" && Number.isFinite(val)) fuera[k] = val;
    else if (typeof val === "string") fuera[k] = val.slice(0, 100);
  }
  return Object.keys(fuera).length ? fuera : null;
}

/** Lo que manda el navegador → parámetros de registrar_web(), o null si no sirve. */
export function limpiarHit(cuerpo: unknown): Hit | null {
  if (!cuerpo || typeof cuerpo !== "object") return null;
  const c = cuerpo as Record<string, unknown>;

  const tipo = c.tipo;
  if (tipo !== "vista" && tipo !== "evento" && tipo !== "tiempo") return null;
  const ruta = rutaDe(c.ruta);
  if (!ruta) return null;
  const visita = typeof c.visita === "string" && /^[a-zA-Z0-9-]{6,40}$/.test(c.visita) ? c.visita : null;
  if (!visita) return null;

  const evento = tipo === "evento" && typeof c.evento === "string" && /^[a-z0-9-]{1,40}$/.test(c.evento) ? c.evento : null;
  if (tipo === "evento" && !evento) return null;

  let segundos: number | null = null;
  if (tipo === "tiempo") {
    if (typeof c.segundos !== "number" || !Number.isFinite(c.segundos)) return null;
    segundos = Math.round(c.segundos);
    if (segundos < 1 || segundos > 86_400) return null;
  }

  const entrada = tipo === "vista" && c.entrada === true;
  const utm = (c.utm && typeof c.utm === "object" ? c.utm : {}) as Record<string, unknown>;
  const ancho = typeof c.ancho === "number" && Number.isFinite(c.ancho) ? c.ancho : null;

  return {
    p_tipo: tipo,
    p_ruta: ruta,
    p_visita: visita,
    p_evento: evento,
    p_datos: tipo === "evento" ? datosDe(c.datos) : null,
    p_segundos: segundos,
    p_entrada: entrada,
    // De dónde llegó y las UTM solo importan en la primera página de la visita.
    p_origen: entrada ? origenDe(c.origen) : null,
    p_utm_source: entrada ? clave(utm.source, 80) : null,
    p_utm_medium: entrada ? clave(utm.medium, 80) : null,
    p_utm_campaign: entrada ? clave(utm.campaign, 80) : null,
    p_dispositivo: ancho === null ? null : ancho < 768 ? "celular" : ancho < 1024 ? "tableta" : "computadora",
    p_idioma: c.idioma === "es" || c.idioma === "en" ? c.idioma : null,
  };
}

/**
 * IP de quien visita. Apache (el único frente) AGREGA la IP real al final de
 * X-Forwarded-For; lo que venga antes lo pudo escribir cualquiera.
 */
export function ipDe(headers: Headers): string | null {
  const xff = headers.get("x-forwarded-for");
  if (xff) {
    const partes = xff.split(",").map((s) => s.trim()).filter(Boolean);
    if (partes.length) return partes[partes.length - 1];
  }
  return headers.get("x-real-ip")?.trim() || null;
}

/** Solo se aceptan envíos de la propia web (o de un preview local). */
export function origenPermitido(headers: Headers): boolean {
  if (headers.get("sec-fetch-site") === "cross-site") return false;
  const origin = headers.get("origin");
  if (!origin) return true;
  try {
    const host = new URL(origin).hostname.replace(/^www\./, "");
    return PROPIOS.has(host);
  } catch {
    return false;
  }
}
