"use client";

import { useEffect, useRef, useState } from "react";
import { usePathname } from "next/navigation";

import { apagarMedicion, enviar, esEnlaceACotizar, esEnlaceAPrototipo, medir, visitaActual } from "@/lib/analitica";

type Reloj = { ruta: string; acumulado: number; desde: number };

/** Manda el tiempo a la vista acumulado de la página y lo pone en cero (sigue corriendo si corría). */
function cerrarTiempo(r: Reloj) {
  if (!r.ruta) return;
  const ms = r.acumulado + (r.desde ? Date.now() - r.desde : 0);
  r.acumulado = 0;
  r.desde = r.desde ? Date.now() : 0;
  const segundos = Math.round(ms / 1000);
  if (segundos >= 1) enviar({ tipo: "tiempo", ruta: r.ruta, visita: visitaActual().id, segundos });
}

/** Texto visible de un enlace, corto y en una línea. */
function textoDe(a: HTMLAnchorElement) {
  const t = (a.getAttribute("aria-label") || a.textContent || "").replace(/\s+/g, " ").trim();
  return t.slice(0, 60) || "(sin texto)";
}

/**
 * Medición de newebd.com (ver lib/analitica.ts). Va una vez en el layout:
 * - cuenta cada página vista (también al navegar sin recargar);
 * - cuenta el tiempo que la página estuvo a la vista (se pausa si la pestaña se oculta);
 * - escucha los clics a /contacto, WhatsApp y correo, y el envío del formulario;
 * - atiende `?no-medir` / `?medir`, avisa y lo quita de la URL.
 */
export function Medidor() {
  const pathname = usePathname();
  const [aviso, setAviso] = useState<string | null>(null);
  // Tiempo a la vista de la página actual: lo acumulado y desde cuándo corre (0 = en pausa).
  const reloj = useRef<Reloj>({ ruta: "", acumulado: 0, desde: 0 });

  // `?no-medir` / `?medir`: antes de contar la primera vista.
  useEffect(() => {
    const p = new URLSearchParams(window.location.search);
    if (!p.has("no-medir") && !p.has("medir")) return;
    const apagar = p.has("no-medir");
    apagarMedicion(apagar);
    p.delete("no-medir");
    p.delete("medir");
    const q = p.toString();
    window.history.replaceState(window.history.state, "", window.location.pathname + (q ? `?${q}` : "") + window.location.hash);
    // El aviso depende de la URL que solo ve el navegador: se pinta después del primer cuadro.
    const mostrar = window.setTimeout(
      () =>
        setAviso(
          apagar
            ? "Listo: las visitas de este navegador ya no se cuentan."
            : "Listo: las visitas de este navegador se vuelven a contar.",
        ),
      0,
    );
    const quitar = window.setTimeout(() => setAviso(null), 6000);
    return () => {
      window.clearTimeout(mostrar);
      window.clearTimeout(quitar);
    };
  }, []);

  // Cada página vista (la primera de la pestaña es la «entrada»: lleva de dónde llegó y las UTM).
  useEffect(() => {
    cerrarTiempo(reloj.current);
    const ruta = window.location.pathname;
    const { id, nueva } = visitaActual();
    const q = new URLSearchParams(window.location.search);
    enviar({
      tipo: "vista",
      ruta,
      visita: id,
      entrada: nueva,
      origen: nueva ? document.referrer : null,
      utm: nueva ? { source: q.get("utm_source"), medium: q.get("utm_medium"), campaign: q.get("utm_campaign") } : null,
      ancho: window.innerWidth,
      idioma: document.documentElement.lang,
    });
    // Se cambia en su lugar: el escucha de visibilidad guarda este mismo objeto.
    Object.assign(reloj.current, { ruta, acumulado: 0, desde: document.visibilityState === "visible" ? Date.now() : 0 });
  }, [pathname]);

  // Tiempo a la vista: se pausa al ocultar la pestaña (y se manda), sigue al volver.
  useEffect(() => {
    const r = reloj.current;
    const alSalir = () => cerrarTiempo(r);
    const alCambiar = () => {
      if (document.visibilityState === "hidden") {
        cerrarTiempo(r);
        r.desde = 0;
      } else if (!r.desde) {
        r.desde = Date.now();
      }
    };
    document.addEventListener("visibilitychange", alCambiar);
    window.addEventListener("pagehide", alSalir);
    return () => {
      document.removeEventListener("visibilitychange", alCambiar);
      window.removeEventListener("pagehide", alSalir);
    };
  }, []);

  // Clics que importan y envío del formulario, en cualquier parte de la web.
  useEffect(() => {
    const alClic = (ev: MouseEvent) => {
      const a = (ev.target as Element | null)?.closest?.("a[href]");
      if (!(a instanceof HTMLAnchorElement)) return;
      let url: URL;
      try {
        url = new URL(a.href, window.location.href);
      } catch {
        return;
      }
      if (esEnlaceACotizar(url, window.location.origin)) medir("cotizar", { boton: textoDe(a) });
      else if (esEnlaceAPrototipo(url, window.location.origin)) medir("prototipo", { boton: textoDe(a) });
      else if (url.hostname === "wa.me" || url.hostname.endsWith("whatsapp.com")) medir("whatsapp");
      else if (url.protocol === "mailto:") medir("correo");
    };
    const alEnviar = (ev: SubmitEvent) => {
      const form = ev.target;
      if (!(form instanceof HTMLFormElement) || !/formsubmit\.co/.test(form.action)) return;
      const campo = form.elements.namedItem("servicio");
      medir("contacto-enviado", { servicio: campo instanceof HTMLSelectElement && campo.value ? campo.value : "sin elegir" });
    };
    document.addEventListener("click", alClic, true);
    document.addEventListener("submit", alEnviar, true);
    return () => {
      document.removeEventListener("click", alClic, true);
      document.removeEventListener("submit", alEnviar, true);
    };
  }, []);

  if (!aviso) return null;
  return (
    <div
      role="status"
      className="fixed bottom-6 left-1/2 z-50 -translate-x-1/2 rounded-full border border-border bg-ink-900/95 px-5 py-3 text-sm text-foreground shadow-[0_20px_60px_-20px_rgba(0,0,0,0.8)] backdrop-blur"
    >
      {aviso}
    </div>
  );
}
