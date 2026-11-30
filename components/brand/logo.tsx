import Image from "next/image";
import Link from "next/link";

import { Isotipo } from "@/components/brand/isotipo";
import { cn } from "@/lib/utils";

type LogoProps = {
  className?: string;
  size?: "sm" | "md" | "lg";
  href?: string | null;
  showWordmark?: boolean;
};

/**
 * Alto del logo horizontal (cinta + NEWEBD®) y tamaño del isotipo solo.
 * El logo mide 1065 × 182: en `sm` la cinta queda del mismo alto aparente que
 * el isotipo del encabezado anterior.
 */
const sizeMap = {
  sm: { alto: "h-[22px]", iso: 28 },
  md: { alto: "h-7", iso: 36 },
  lg: { alto: "h-10", iso: 48 },
} as const;

/**
 * Logo NEWEBD · Cobalto y jade. Con `showWordmark` usa el logo horizontal
 * oficial para fondos oscuros (public/brand/logo-sobre-oscuro.svg), con el
 * nombre trazado del original y el ® una sola vez. Sin él, solo la cinta.
 */
export function Logo({
  className,
  size = "md",
  href = "/",
  showWordmark = true,
}: LogoProps) {
  const { alto, iso } = sizeMap[size];
  // Dentro del enlace el nombre accesible lo da el enlace («NEWEBD — Inicio»):
  // la imagen no lo repite.
  const nombre = href === null ? "NEWEBD" : "";

  const content = (
    <span className={cn("inline-flex items-center", className)}>
      {showWordmark ? (
        <Image
          src="/brand/logo-sobre-oscuro.svg"
          alt={nombre}
          width={1065}
          height={182}
          loading="eager"
          className={cn("w-auto", alto)}
        />
      ) : (
        <Isotipo size={iso} ariaLabel={nombre} />
      )}
    </span>
  );

  if (href === null) return content;

  return (
    <Link href={href} aria-label="NEWEBD — Inicio" className="group">
      {content}
    </Link>
  );
}
