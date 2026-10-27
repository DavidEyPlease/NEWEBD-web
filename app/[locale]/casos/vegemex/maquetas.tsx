import {
  Bell,
  Check,
  FileText,
  MessageSquare,
  MousePointerClick,
  Paperclip,
  Sparkles,
  Sun,
} from "lucide-react";

/**
 * Maquetas de las pantallas de Vegemex IA, dibujadas a mano con datos de
 * ejemplo. NO son capturas: la operación real de Vegemex (clientes, montos,
 * personas, folios) no se enseña en la web.
 */

function Marco({
  titulo,
  icono,
  children,
}: {
  titulo: string;
  icono: React.ReactNode;
  children: React.ReactNode;
}) {
  return (
    <figure className="relative">
      <div
        aria-hidden
        className="absolute -inset-6 -z-10 rounded-[2rem] gradient-brand-soft blur-2xl"
      />
      <div className="overflow-hidden rounded-2xl border border-border-strong bg-ink-950/90 shadow-[0_30px_80px_-30px_rgba(0,0,0,0.8)]">
        <div className="flex items-center gap-2 border-b border-border px-4 py-3">
          <span className="flex gap-1.5" aria-hidden>
            <span className="h-2.5 w-2.5 rounded-full bg-foreground/15" />
            <span className="h-2.5 w-2.5 rounded-full bg-foreground/15" />
            <span className="h-2.5 w-2.5 rounded-full bg-foreground/15" />
          </span>
          <span className="ml-2 inline-flex items-center gap-1.5 text-xs font-medium text-foreground-muted">
            {icono}
            {titulo}
          </span>
        </div>
        <div className="p-4 sm:p-5">{children}</div>
      </div>
      <figcaption className="mt-3 text-center text-xs text-foreground-subtle">
        Ilustración con datos de ejemplo
      </figcaption>
    </figure>
  );
}

const PEDIDOS = [
  { pedido: "Pedido 1", cajas: "1,040 cajas · brócoli", surte: "Rancho A", corte: "lun 3 nov", ok: true },
  { pedido: "Pedido 2", cajas: "960 cajas · lechuga", surte: "Rancho B", corte: "mar 4 nov", ok: true },
  { pedido: "Pedido 3", cajas: "1,040 cajas · brócoli", surte: "Rancho A", corte: "jue 6 nov", ok: false },
];

export function MaquetaPlanPedidos() {
  return (
    <Marco titulo="Vegemex IA · Plan de pedidos" icono={<Sparkles size={13} className="text-brand-cyan" />}>
      <div className="flex flex-wrap items-baseline justify-between gap-2">
        <p className="text-sm font-semibold text-foreground">Semana 45 · 12 pedidos sin carga</p>
        <span className="rounded-full bg-brand-cyan/10 px-2.5 py-0.5 text-[11px] font-medium text-brand-cyan ring-1 ring-inset ring-brand-cyan/30">
          Propuesta lista para revisar
        </span>
      </div>

      <ul role="list" className="mt-4 divide-y divide-border rounded-xl border border-border">
        {PEDIDOS.map((p) => (
          <li key={p.pedido} className="grid grid-cols-[1fr_auto] gap-x-3 gap-y-0.5 px-3 py-2.5 text-xs">
            <span className="font-medium text-foreground">
              {p.pedido} <span className="font-normal text-foreground-muted">· {p.cajas}</span>
            </span>
            <span className={p.ok ? "text-emerald-300" : "text-amber-300"}>
              {p.ok ? "Alcanza" : "Revisa abasto"}
            </span>
            <span className="text-foreground-subtle">
              Surte {p.surte} (según sus últimas cargas)
            </span>
            <span className="text-right text-foreground-subtle">Corte {p.corte}</span>
          </li>
        ))}
      </ul>

      <div className="mt-3 grid gap-2 sm:grid-cols-3">
        <div className="rounded-xl bg-foreground/[0.04] p-3 ring-1 ring-inset ring-border">
          <p className="text-[11px] uppercase tracking-wider text-foreground-subtle">Material</p>
          <p className="mt-1 text-xs text-foreground">Falta bolsa · orden de compra propuesta</p>
        </div>
        <div className="rounded-xl bg-foreground/[0.04] p-3 ring-1 ring-inset ring-border">
          <p className="text-[11px] uppercase tracking-wider text-foreground-subtle">Avisos</p>
          <p className="mt-1 text-xs text-foreground">4 mensajes listos para WhatsApp</p>
        </div>
        <div className="rounded-xl bg-foreground/[0.04] p-3 ring-1 ring-inset ring-border">
          <p className="text-[11px] uppercase tracking-wider text-foreground-subtle">Dudas</p>
          <p className="mt-1 text-xs text-foreground">3 preguntas al cliente, en inglés</p>
        </div>
      </div>
    </Marco>
  );
}

export function MaquetaCaptura() {
  return (
    <Marco titulo="Vegemex IA · Conversación" icono={<MessageSquare size={13} className="text-brand-cyan" />}>
      <div className="space-y-3 text-xs">
        <div className="ml-auto max-w-[85%] rounded-2xl rounded-br-md bg-foreground/[0.07] px-3.5 py-2.5 text-foreground">
          <span className="mb-1.5 flex items-center gap-1.5 text-[11px] text-foreground-subtle">
            <Paperclip size={11} /> carta-porte.pdf
          </span>
          Llena el manifiesto de la carga 0042 con esto.
        </div>

        <div className="max-w-[92%] rounded-2xl rounded-bl-md border border-border bg-ink-900/70 px-3.5 py-2.5 leading-relaxed text-foreground-muted">
          Leí la carta porte. Encontré chofer, placas del tracto y de la caja y el número económico.
          Te dejo los 5 datos en una tarjeta; los demás ya estaban.
        </div>

        <div className="rounded-xl border border-brand-purple/40 bg-brand-purple/[0.07] p-3.5">
          <div className="flex items-center justify-between gap-2">
            <p className="flex items-center gap-1.5 font-semibold text-foreground">
              <FileText size={13} className="text-brand-cyan" />
              Manifiesto de embarque · carga 0042
            </p>
            <span className="text-[11px] text-foreground-subtle">5 datos</span>
          </div>
          <ul role="list" className="mt-2 space-y-1 text-foreground-muted">
            <li className="flex items-center gap-1.5"><Check size={12} className="text-emerald-300" /> Chofer</li>
            <li className="flex items-center gap-1.5"><Check size={12} className="text-emerald-300" /> Placas del tracto y de la caja</li>
            <li className="flex items-center gap-1.5"><Check size={12} className="text-emerald-300" /> Número económico</li>
          </ul>
          <div className="mt-3 flex flex-wrap gap-2">
            <span className="inline-flex items-center gap-1.5 rounded-full gradient-brand px-3 py-1.5 text-[11px] font-semibold text-white">
              <MousePointerClick size={12} /> Revisar y guardar
            </span>
            <span className="rounded-full px-3 py-1.5 text-[11px] text-foreground-muted ring-1 ring-inset ring-border-strong">
              Ahora no
            </span>
          </div>
          <p className="mt-2.5 text-[11px] text-foreground-subtle">
            Se guarda solo con tu clic, a tu nombre.
          </p>
        </div>
      </div>
    </Marco>
  );
}

const SEMAFORO = [
  { etiqueta: "Verde", valor: 7, clase: "bg-emerald-400" },
  { etiqueta: "Amarillo", valor: 2, clase: "bg-amber-400" },
  { etiqueta: "Rojo", valor: 0, clase: "bg-rose-500" },
];

export function MaquetaResumenCampo() {
  return (
    <Marco titulo="Campo · Resumen del día" icono={<Sun size={13} className="text-brand-cyan" />}>
      <div className="flex items-center justify-between gap-2">
        <p className="text-sm font-semibold text-foreground">Martes 21 de octubre</p>
        <span className="inline-flex items-center gap-1 text-[11px] text-foreground-subtle">
          <Bell size={11} /> 7:00 a. m.
        </span>
      </div>

      <p className="mt-3 text-xs leading-relaxed text-foreground-muted">
        El lunes se reportaron <span className="text-foreground">9 visitas en 3 ranchos</span>.
        Dos lotes de brócoli salieron en amarillo por presión de plaga; quedaron 3 acciones con
        responsable y fecha. Una visita programada no se reportó.
      </p>

      <div className="mt-4 flex gap-2">
        {SEMAFORO.map((s) => (
          <div
            key={s.etiqueta}
            className="flex flex-1 items-center gap-2 rounded-xl bg-foreground/[0.04] px-3 py-2 ring-1 ring-inset ring-border"
          >
            <span className={`h-2.5 w-2.5 rounded-full ${s.clase}`} aria-hidden />
            <span className="text-[11px] text-foreground-subtle">{s.etiqueta}</span>
            <span className="ml-auto text-sm font-semibold text-foreground">{s.valor}</span>
          </div>
        ))}
      </div>

      <div className="mt-3 rounded-xl border border-border px-3 py-2.5 text-[11px] text-foreground-subtle">
        Lo redacta la IA con lo que ya se capturó: no agrega nada que no esté en el sistema.
        A las 6:00 p. m. avisa a cada ingeniero lo que le quedó pendiente.
      </div>
    </Marco>
  );
}
