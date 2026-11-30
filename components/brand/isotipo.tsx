import { useId } from "react";

import { cn } from "@/lib/utils";

type IsotipoProps = {
  className?: string;
  size?: number;
  spin?: boolean;
  /** Nombre accesible. Con "" el isotipo es decorativo (lo nombra quien lo contiene). */
  ariaLabel?: string;
};

/**
 * Isotipo NEWEBD · Cobalto y jade (marca aprobada el 2026-11-30).
 *
 * La cinta vectorial oficial (public/brand/isotipo.svg) dentro del mismo
 * contenedor de antes: cuadrado de `size` px con viewBox 0 0 272 219. La cinta
 * ocupa x 19–253 · y 19–201 (sus propias coordenadas), así conserva el tamaño
 * aparente del PNG anterior.
 *
 * Cada instancia lleva IDs propios para sus dos degradados: en la página hay
 * varias cintas a la vez (encabezado, chat, demo…).
 */
export function Isotipo({
  className,
  size = 56,
  spin = false,
  ariaLabel = "Isotipo NEWEBD",
}: IsotipoProps) {
  const id = useId().replace(/[^a-zA-Z0-9_-]/g, "");
  const posterior = `nw-iso-posterior-${id}`;
  const frontal = `nw-iso-frontal-${id}`;
  const decorativo = ariaLabel === "";

  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 272 219"
      xmlns="http://www.w3.org/2000/svg"
      {...(decorativo
        ? { "aria-hidden": true }
        : { role: "img", "aria-label": ariaLabel })}
      className={cn(spin && "animate-spin-slow", className)}
      preserveAspectRatio="xMidYMid meet"
    >
      <defs>
        <linearGradient
          id={posterior}
          gradientUnits="userSpaceOnUse"
          x1="-44"
          y1="146"
          x2="294"
          y2="135"
        >
          <stop offset="0" stopColor="#3f438e" />
          <stop offset="0.22" stopColor="#334da1" />
          <stop offset="0.72" stopColor="#29677d" />
          <stop offset="1" stopColor="#37877a" />
        </linearGradient>
        <linearGradient
          id={frontal}
          gradientUnits="userSpaceOnUse"
          x1="42"
          y1="37"
          x2="236"
          y2="194"
        >
          <stop offset="0" stopColor="#5369f2" />
          <stop offset="0.31" stopColor="#3b8bdd" />
          <stop offset="0.71" stopColor="#249f9b" />
          <stop offset="1" stopColor="#71c7a4" />
        </linearGradient>
      </defs>
      <path
        fill={`url(#${posterior})`}
        d="M 20.5 87.8 L 142 154 L 137 162.2 L 85.1 193.5 C 56.4 210.9 20.5 190.5 20.5 156.1 Z M 129 61.8 L 185.8 26.4 C 214.4 8.5 251.8 28.8 251.8 62.7 V 131.7 Z"
      />
      <path
        fill={`url(#${frontal})`}
        d="M 20.5 63 C 20.5 29.4 57.7 8.6 86.4 25.9 L 251.8 128.2 V 157.4 C 251.8 190.7 215.7 210.4 187.2 193.1 L 20.5 89.6 Z"
      />
    </svg>
  );
}
