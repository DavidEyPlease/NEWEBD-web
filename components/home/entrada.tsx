"use client";

import { useEffect, useRef, type ReactNode } from "react";
import { ArrowRight, CircleAlert, Clock3, FileText, MessageSquare, Package, Activity, CreditCard } from "lucide-react";
import { useTranslations } from "next-intl";

import { Link } from "@/i18n/navigation";

import { useMenosMovimiento } from "./comun";
import { estadoHome, suscribir } from "./director";
import { clamp, entradaSalida, mezcla, salida, tramo } from "./nucleo/linea";

/*
 * Entrada del home (prototipo «núcleo 3D + producto real» aprobado por David
 * el 2026-12-01): unos 30 segundos de scroll natural dentro de una sección
 * fija de 400svh.
 *  0–20 %   el núcleo flota (lienzo 3D, nucleo-lienzo.tsx)
 *  20–45 %  aparecen las piezas del día a día
 *  45–70 %  el núcleo las absorbe en hilos de luz
 *  70–100 % se despliega el sistema y entra el titular
 * Aquí vive la capa HTML: narrador, etiquetas de lectura, panel del sistema y
 * titular. El titular está en el HTML desde el servidor (SEO) aunque aparezca
 * con animación. Todo lo mueve el scroll; nada sigue al mouse.
 */

type Fila = { texto: string; detalle: string; accion: string; ia?: boolean };
type EtiquetaTexto = { nombre: string; leyendo: string; listo: string };

const ICONOS_FILA = [
  { Icono: Package, color: "#9aabff", fondo: "rgb(83 105 242 / 0.16)" },
  { Icono: FileText, color: "#7db8f0", fondo: "rgb(59 139 221 / 0.16)" },
  { Icono: CircleAlert, color: "#f2b84b", fondo: "rgb(242 184 75 / 0.13)" },
  { Icono: Clock3, color: "#71c7a4", fondo: "rgb(113 199 164 / 0.14)" },
];

const ICONOS_LATERAL = [Activity, Package, FileText, CreditCard, MessageSquare];
const DIR_CORCHETE: [number, number][] = [
  [-1, -1],
  [1, -1],
  [-1, 1],
  [1, 1],
];
const CORCHETES = ["si", "sd", "ii", "id"] as const;

/** «Del Excel … <grad>un sistema con IA</grad> …» → palabras, marcando las del degradado. */
function palabrasDe(texto: string) {
  const salida: { palabra: string; grad: boolean }[] = [];
  const partes = texto.split(/(<grad>|<\/grad>)/);
  let grad = false;
  for (const parte of partes) {
    if (parte === "<grad>") grad = true;
    else if (parte === "</grad>") grad = false;
    else for (const palabra of parte.split(/\s+/).filter(Boolean)) salida.push({ palabra, grad });
  }
  return salida;
}

export function Entrada({ respaldo }: { respaldo: ReactNode }) {
  const t = useTranslations("home.entrada");
  const tHome = useTranslations("home");
  const reducido = useMenosMovimiento();
  const etiquetas = t.raw("etiquetas") as EtiquetaTexto[];
  const filas = t.raw("panel.filas") as Fila[];
  const palabras = palabrasDe(t.raw("titulo") as string);

  const raiz = useRef<HTMLElement>(null);

  useEffect(() => {
    const seccion = raiz.current;
    if (!seccion) return;
    const lineas = t.raw("narrador") as string[];
    const etiquetas = t.raw("etiquetas") as EtiquetaTexto[];
    const q = <T extends Element>(s: string) => seccion.querySelector(s) as T;
    const qa = <T extends Element>(s: string) => [...seccion.querySelectorAll(s)] as T[];
    const escenario = q<HTMLDivElement>(".nwe-escenario");
    const narrador = q<HTMLParagraphElement>(".nwe-narrador");
    const textoNarrador = q<HTMLSpanElement>(".nwe-narrador__texto");
    const plano = q<HTMLDivElement>(".nwe-plano");
    const panel = q<HTMLDivElement>(".nwe-panel");
    const filasEl = qa<HTMLLIElement>(".nwe-fila");
    const corchetes = qa<HTMLSpanElement>(".nwe-corchete");
    const nota = q<HTMLSpanElement>(".nwe-nota");
    const titular = q<HTMLDivElement>(".nwe-titular");
    const boton = q<HTMLAnchorElement>(".nwe-titular .nwe-boton");
    const palabrasEl = qa<HTMLSpanElement>(".nwe-palabra");
    const gradEl = palabrasEl.filter((w) => w.classList.contains("nwe-grad"));
    const pista = q<HTMLDivElement>(".nwe-pista");
    const etiquetasEl = qa<HTMLDivElement>(".nwe-etiqueta");
    const imagen = q<HTMLDivElement>(".nwe-respaldo-entrada");

    // Medidas en caché (cambian al redimensionar o al cargar Poppins).
    const m = { vw: 0, vh: 0, movil: false, panelW: 0, panelH: 0, titularAbajo: 0 };
    function medir() {
      m.vw = escenario.clientWidth;
      m.vh = escenario.clientHeight;
      m.movil = m.vw < 900;
      m.panelW = plano.offsetWidth;
      m.panelH = plano.offsetHeight;
      m.titularAbajo = titular.offsetTop + titular.offsetHeight;
      // Un solo degradado continuo sobre «un sistema con IA».
      if (gradEl.length) {
        const izq = Math.min(...gradEl.map((w) => w.offsetLeft));
        const der = Math.max(...gradEl.map((w) => w.offsetLeft + w.offsetWidth));
        for (const w of gradEl) {
          w.style.backgroundSize = `${der - izq}px 100%`;
          w.style.backgroundPosition = `${izq - w.offsetLeft}px 0`;
        }
      }
    }
    medir();
    const alRedimensionar = () => medir();
    window.addEventListener("resize", alRedimensionar);
    document.fonts?.ready.then(medir);

    const rect = { cx: 0, cy: 0, w: 0, h: 0 };
    const estEtiquetas = etiquetasEl.map(() => ({ listo: null as boolean | null, ancho: 0 }));

    /** Coloca todo para el progreso p (también se usa quieto, con p = 1). */
    function pintar(p: number) {
      const a = tramo(p, 0.745, 0.815);
      const ea = salida(a);
      const f = m.movil ? entradaSalida(tramo(p, 0.835, 0.895)) : entradaSalida(tramo(p, 0.84, 0.915));
      let tx = 0;
      let ty = (1 - ea) * 36;
      let rx = mezcla(32, 12, ea);
      let ry = mezcla(10, -4, ea);
      let s = mezcla(0.6, 1, ea);
      if (m.movil) {
        const sFinal = 0.94;
        const altoFinal = m.panelH * sFinal;
        ty += f * (m.titularAbajo + 30 + altoFinal / 2 - m.vh / 2);
        rx = mezcla(rx, 9, f);
        ry = mezcla(ry, 0, f);
        s = mezcla(s, sFinal, f);
      } else {
        tx += f * m.vw * 0.215;
        ty += f * 22;
        rx = mezcla(rx, 7, f);
        ry = mezcla(ry, -15, f);
        s = mezcla(s, 0.9, f);
      }
      const visible = a > 0;
      plano.style.visibility = visible ? "visible" : "hidden";
      plano.style.opacity = visible ? Math.min(1, a * 3.2).toFixed(3) : "0";
      plano.style.transform = `translate3d(${tx.toFixed(1)}px, ${ty.toFixed(1)}px, 0) perspective(1700px) rotateX(${rx.toFixed(2)}deg) rotateY(${ry.toFixed(2)}deg) scale(${s.toFixed(4)})`;
      if (visible && a < 1) {
        const r = (6 + ea * 120).toFixed(1);
        const mascara = `radial-gradient(circle at 50% 50%, #000 ${r}%, transparent ${(+r + 14).toFixed(1)}%)`;
        panel.style.setProperty("-webkit-mask-image", mascara);
        panel.style.maskImage = mascara;
      } else if (panel.style.maskImage !== "none") {
        panel.style.setProperty("-webkit-mask-image", "none");
        panel.style.maskImage = "none";
      }
      filasEl.forEach((fila, i) => {
        const k = salida(tramo(p, 0.78 + i * 0.015, 0.822 + i * 0.015));
        fila.style.opacity = k.toFixed(3);
        fila.style.transform = `translate3d(0, ${((1 - k) * 14).toFixed(1)}px, 0)`;
      });
      panel.style.setProperty("--barrido", `${mezcla(-130, 130, tramo(p, 0.8, 0.87)).toFixed(1)}%`);
      const c = salida(tramo(p, 0.81, 0.85));
      corchetes.forEach((el, i) => {
        const [dx, dy] = DIR_CORCHETE[i];
        el.style.opacity = (c * 0.95).toFixed(3);
        el.style.transform = `translate3d(${(dx * (1 - c) * 18).toFixed(1)}px, ${(dy * (1 - c) * 18).toFixed(1)}px, 0)`;
      });
      nota.style.opacity = (tramo(p, 0.83, 0.87) * 0.9).toFixed(3);
      rect.cx = m.vw / 2 + tx;
      rect.cy = m.vh / 2 + ty;
      rect.w = m.panelW * s;
      rect.h = m.panelH * s;

      const inicio = m.movil ? 0.885 : 0.855;
      palabrasEl.forEach((el, j) => {
        const k = salida(tramo(p, inicio + j * 0.0045, inicio + 0.045 + j * 0.0045));
        el.style.opacity = k.toFixed(3);
        el.style.transform = `translate3d(0, ${((1 - k) * 0.42).toFixed(3)}em, 0)`;
      });
      const kb = m.movil ? salida(tramo(p, 0.935, 0.965)) : salida(tramo(p, 0.915, 0.95));
      boton.style.opacity = kb.toFixed(3);
      boton.style.transform = `translate3d(0, ${((1 - kb) * 14).toFixed(1)}px, 0)`;
      titular.toggleAttribute("data-activo", kb > 0.6);
      boton.tabIndex = kb > 0.6 ? 0 : -1;
      pista.style.opacity = (1 - tramo(p, 0.004, 0.03)).toFixed(3);
      // Respaldo (mientras carga el 3D): el núcleo plano al centro hasta que sale el sistema.
      imagen.style.opacity = (1 - tramo(p, 0.7, 0.78)).toFixed(3);
    }

    function moverEtiquetas() {
      etiquetasEl.forEach((el, i) => {
        const e = estadoHome.etiquetas[i];
        if (!e || e.opacidad <= 0.001) {
          if (el.style.opacity !== "0") el.style.opacity = "0";
          return;
        }
        const est = estEtiquetas[i];
        if (est.listo !== e.listo) {
          est.listo = e.listo;
          const span = el.querySelector("span") as HTMLSpanElement;
          span.textContent = e.listo ? etiquetas[i].listo : etiquetas[i].leyendo;
          est.ancho = el.offsetWidth;
        }
        const x = Math.max(12, Math.min(e.x, m.vw - est.ancho - 12));
        el.style.opacity = e.opacidad.toFixed(3);
        el.style.transform = `translate3d(${x.toFixed(1)}px, ${e.y.toFixed(1)}px, 0) translate(0, -100%)`;
      });
    }

    if (reducido) {
      // Quieta: el cuadro final, legible, sin scroll largo ni escritura.
      seccion.toggleAttribute("data-quieta", true);
      seccion.removeAttribute("data-animada");
      textoNarrador.textContent = lineas[lineas.length - 1];
      medir();
      pintar(1);
      // El núcleo plano asoma detrás del borde de arriba del panel (en celular no cabe).
      const img = imagen.firstElementChild as HTMLElement | null;
      if (img && !m.movil) {
        const ancho = Math.min(240, rect.w * 0.4);
        imagen.style.opacity = "1";
        img.style.cssText = `position:absolute;left:${(rect.cx - ancho / 2).toFixed(1)}px;top:${(rect.cy - rect.h / 2 - ancho * 0.62).toFixed(1)}px;width:${ancho}px;display:block`;
      }
      estadoHome.enEntrada = false;
      estadoHome.panel = { ...rect };
      return () => window.removeEventListener("resize", alRedimensionar);
    }

    // Narrador: escribe en vivo la línea del momento; si cambia, borra rápido y reescribe.
    let mostrado = "";
    let acumulado = 0;
    function narrar(p: number, dt: number) {
      let objetivo = lineas[0];
      [0, 0.2, 0.45, 0.7].forEach((desde, i) => {
        if (p >= desde) objetivo = lineas[i];
      });
      if (mostrado === objetivo) {
        acumulado = 0;
        narrador.removeAttribute("data-escribiendo");
        return;
      }
      acumulado += Math.min(dt, 0.25);
      let cambio = false;
      for (;;) {
        const borrando = !objetivo.startsWith(mostrado);
        const paso = borrando ? 1 / 150 : 1 / 42;
        if (acumulado < paso || mostrado === objetivo) break;
        acumulado -= paso;
        mostrado = borrando ? mostrado.slice(0, -1) : objetivo.slice(0, mostrado.length + 1);
        cambio = true;
      }
      narrador.toggleAttribute("data-escribiendo", mostrado !== objetivo);
      if (cambio) textoNarrador.textContent = mostrado;
    }

    let objetivoP = 0;
    let p = 0;
    let fijaEnPantalla = true;
    let primera = true;
    const quitar = suscribir({
      leer() {
        const r = seccion.getBoundingClientRect();
        const recorrido = r.height - m.vh;
        objetivoP = recorrido > 0 ? clamp(-r.top / recorrido) : 0;
        fijaEnPantalla = r.bottom > m.vh - 1 && r.top < m.vh;
      },
      escribir(_t, dt) {
        // Suaviza el progreso para la animación; el scroll sigue siendo nativo.
        p = primera ? objetivoP : p + (objetivoP - p) * (1 - Math.exp(-dt * 9));
        primera = false;
        if (Math.abs(objetivoP - p) < 0.0002) p = objetivoP;
        pintar(p);
        narrar(p, dt);
        moverEtiquetas();
        const r = escenario.getBoundingClientRect();
        estadoHome.entrada = p;
        estadoHome.enEntrada = fijaEnPantalla;
        estadoHome.panel = { cx: rect.cx, cy: rect.cy + r.top, w: rect.w, h: rect.h };
      },
    });
    return () => {
      quitar();
      window.removeEventListener("resize", alRedimensionar);
    };
  }, [reducido, t]);

  return (
    <section
      ref={raiz}
      id="inicio"
      data-capitulo="entrada"
      data-animada=""
      suppressHydrationWarning
      className="nwe-entrada nwe-capa"
      aria-label={t("aria")}
    >
      {/* Antes de pintar: si no hay JavaScript, el titular se queda visible. */}
      <script
        dangerouslySetInnerHTML={{
          __html:
            '(function(){var s=document.getElementById("inicio");try{if(matchMedia("(prefers-reduced-motion: reduce)").matches&&s){s.removeAttribute("data-animada");s.setAttribute("data-quieta","")}}catch(e){}})();',
        }}
      />
      <noscript>
        <style>{".nwe-entrada[data-animada] .nwe-palabra,.nwe-entrada[data-animada] .nwe-titular .nwe-boton{opacity:1}"}</style>
      </noscript>
      <div className="nwe-escenario">
        <div className="nwe-velo" aria-hidden />
        <div className="nwe-respaldo-entrada pointer-events-none absolute inset-0" aria-hidden>
          {respaldo}
        </div>

        <p className="nwe-narrador" aria-hidden>
          <span className="nwe-narrador__linea">
            <span className="nwe-narrador__marca">NEWEBD ›</span> <span className="nwe-narrador__texto" />
            <span className="nwe-cursor" />
          </span>
          <span className="nwe-chip">
            <i />
            {t("iaActiva")}
          </span>
        </p>

        <div className="nwe-etiquetas" aria-hidden>
          {etiquetas.map((e) => (
            <div key={e.nombre} className="nwe-etiqueta">
              <i />
              <b>{e.nombre}</b>
              <span>{e.leyendo}</span>
            </div>
          ))}
        </div>

        <div className="nwe-sistema">
          <div className="nwe-plano">
            <div className="nwe-panel" role="img" aria-label={t("panel.aria")}>
              <aside className="nwe-lateral" aria-hidden>
                {ICONOS_LATERAL.map((Icono, i) => (
                  <span key={i} data-activo={i === 0 ? "" : undefined}>
                    <Icono size={17} strokeWidth={1.7} />
                  </span>
                ))}
              </aside>
              <div className="nwe-principal">
                <div className="nwe-barra">
                  <span className="nwe-barra__titulo">
                    <b>{t("panel.sistema")}</b>
                    <em>·</em>
                    {t("panel.hora")}
                  </span>
                  <span className="nwe-ia">
                    <i />
                    {t("panel.ia")}
                  </span>
                  <span className="nwe-avatar">AR</span>
                </div>
                <div className="nwe-cuerpo">
                  <p className="nwe-saludo">{t("panel.saludo")}</p>
                  <ul className="nwe-lista">
                    {filas.map((fila, i) => {
                      const { Icono, color, fondo } = ICONOS_FILA[i];
                      return (
                        <li key={fila.texto} className="nwe-fila">
                          <span className="nwe-fila__icono" style={{ color, background: fondo }}>
                            <Icono size={18} strokeWidth={1.8} />
                          </span>
                          <span className="nwe-fila__texto">
                            <strong>
                              {fila.texto}
                              {fila.ia && <span className="nwe-insignia">IA</span>}
                            </strong>
                            <small>{fila.detalle}</small>
                          </span>
                          <span className="nwe-accion" data-principal={i === 3 ? "" : undefined}>
                            {fila.accion}
                          </span>
                        </li>
                      );
                    })}
                  </ul>
                  <p className="nwe-pie">
                    <i />
                    {t("panel.pie")}
                  </p>
                </div>
              </div>
              <span className="nwe-barrido" aria-hidden />
            </div>
            {CORCHETES.map((c) => (
              <span key={c} className="nwe-corchete" data-c={c} aria-hidden />
            ))}
            <span className="nwe-nota" aria-hidden>
              {tHome("ejemplo")}
            </span>
          </div>
        </div>

        <div className="nwe-titular">
          <h1 className="nwe-h1">
            {palabras.map((w, i) => (
              <span key={i}>
                <span className={w.grad ? "nwe-palabra nwe-grad" : "nwe-palabra"}>{w.palabra}</span>
                {i < palabras.length - 1 ? " " : ""}
              </span>
            ))}
          </h1>
          <Link href="/prototipo" className="nwe-boton">
            {tHome("ctaPrototipo")}
            <ArrowRight aria-hidden size={18} strokeWidth={2.2} />
          </Link>
        </div>

        <div className="nwe-pista" aria-hidden>
          <span>{t("desliza")}</span>
          <i />
        </div>
      </div>
    </section>
  );
}
