import type { NextRequest } from "next/server";

import { BOT, ipDe, limpiarHit, origenPermitido } from "@/lib/analitica-hit";
import { getSupabaseAdmin } from "@/lib/supabase/client";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

/**
 * Analítica propia de newebd.com: recibe cada vista, clic que importa y tiempo
 * en la página (lo manda components/analitica/medidor.tsx) y lo guarda con la
 * función registrar_web() del Postgres del VPS, que calcula el país y descarta
 * la IP. Siempre contesta 204: la medición nunca debe romper ni frenar la web.
 */

const POR_MINUTO = 120;
const cubetas = new Map<string, { n: number; hasta: number }>();

function dentroDelLimite(ip: string) {
  const ahora = Date.now();
  const c = cubetas.get(ip);
  if (!c || c.hasta < ahora) {
    if (cubetas.size > 5000) for (const [k, v] of cubetas) if (v.hasta < ahora) cubetas.delete(k);
    cubetas.set(ip, { n: 1, hasta: ahora + 60_000 });
    return true;
  }
  c.n += 1;
  return c.n <= POR_MINUTO;
}

const listo = () => new Response(null, { status: 204, headers: { "Cache-Control": "no-store" } });

export async function POST(req: NextRequest) {
  const ua = req.headers.get("user-agent") ?? "";
  if (!ua || BOT.test(ua) || !origenPermitido(req.headers)) return listo();
  const ip = ipDe(req.headers);
  if (ip && !dentroDelLimite(ip)) return listo();

  let cuerpo: unknown;
  try {
    const txt = await req.text();
    if (txt.length > 4000) return listo();
    cuerpo = JSON.parse(txt);
  } catch {
    return listo();
  }
  const hit = limpiarHit(cuerpo);
  if (!hit) return listo();

  const db = getSupabaseAdmin();
  if (!db) return listo(); // preview local sin base: no se guarda nada

  const { error } = await db.rpc("registrar_web", { ...hit, p_ip: ip, p_ua: ua.slice(0, 400) });
  if (error) console.error("[analitica] no se pudo registrar:", error.message);
  return listo();
}
