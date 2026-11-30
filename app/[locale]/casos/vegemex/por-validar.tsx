import { CASO_VEGEMEX_BORRADOR } from "@/lib/content/caso-vegemex";

/**
 * Mientras el caso sea borrador, cada cifra o afirmación que David tiene que
 * validar sale subrayada con su número (V1, V2…), el mismo de la lista
 * `Propuestas/_Ventas/caso-vegemex-por-validar.md`. El interruptor vive en
 * `lib/content/caso-vegemex.ts`: al pasarlo a false desaparecen las marcas, el
 * aviso y el hueco del testimonio, y la página se puede indexar.
 */
export const BORRADOR = CASO_VEGEMEX_BORRADOR;

export function V({ n, children }: { n: number; children: React.ReactNode }) {
  if (!BORRADOR) return <>{children}</>;
  return (
    <span
      title={`Por validar con David (V${n})`}
      className="underline decoration-brand-jade/70 decoration-dotted decoration-2 underline-offset-4"
    >
      {children}
      <sup className="ml-0.5 font-mono text-[0.55em] font-semibold tracking-normal text-brand-jade no-underline">
        V{n}
      </sup>
    </span>
  );
}
