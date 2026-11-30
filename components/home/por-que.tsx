"use client";

import { Fragment } from "react";
import { useTranslations } from "next-intl";

import { Brillo, Escenario } from "@/components/efectos/luces";
import { Decodifica, Narrador } from "@/components/efectos/sistema";
import { DIRECT_CLIENTS } from "@/lib/content/clients";

import { Contenedor, GRAD_CIFRAS, Seccion, useMenosMovimiento, type Modo } from "./comun";

/** «10+ años · Directo · El mismo día» y la franja en movimiento con los clientes. */
export function HomePorQue({ modo }: { modo: Modo }) {
  const t = useTranslations("home.porQue");
  const tn = useTranslations("home.narrador");
  const reducido = useMenosMovimiento();
  const items = t.raw("items") as { valor: string; texto: string }[];
  const nombres = DIRECT_CLIENTS.map((c) => c.name);

  return (
    <Seccion
      id="por-que"
      modo={modo}
      borde={false}
      className={modo === "apilado" ? "pt-12 pb-10 md:pt-20 md:pb-16" : undefined}
    >
      <Escenario variante="porQue" />
      <Contenedor modo={modo}>
        <div className="mb-6 flex justify-center">
          <Narrador texto={tn("porQue")} />
        </div>
        <ul className="grid gap-5 md:grid-cols-3">
          {items.map((it, i) => (
            <li
              key={it.valor}
              className="min-w-0 rounded-[20px] border border-border bg-foreground/[0.03] p-7"
            >
              <p
                className="relative bg-clip-text text-[clamp(36px,3.6vw,48px)] leading-tight font-semibold tracking-[-0.02em] text-transparent"
                style={{ backgroundImage: GRAD_CIFRAS[i] }}
              >
                <Decodifica valor={it.valor} />
                <Brillo retraso={1.5 + i * 0.7} />
              </p>
              <p className="mt-1.5 text-[15px] text-foreground-muted">{it.texto}</p>
            </li>
          ))}
        </ul>
      </Contenedor>

      <div className={modo === "slide" ? "mt-12" : "mt-14"}>
        <h2 className="sr-only">{t("clientes")}</h2>
        {reducido ? (
          // Sin movimiento: la lista quieta y centrada.
          <ul className="mx-auto flex max-w-5xl flex-wrap justify-center gap-x-10 gap-y-3 px-6 text-[clamp(20px,2.2vw,28px)] font-semibold text-foreground-muted">
            {nombres.map((n) => (
              <li key={n}>{n}</li>
            ))}
          </ul>
        ) : (
          <div className="overflow-hidden [mask-image:linear-gradient(90deg,transparent,#000_12%,#000_88%,transparent)]">
            {/* Dos copias iguales: al recorrer el 50 % la franja vuelve al inicio sin salto. */}
            <div className="nw-marquee flex w-max text-[clamp(20px,2.2vw,28px)] font-semibold whitespace-nowrap text-foreground-muted">
              {[0, 1].map((copia) => (
                <div key={copia} aria-hidden={copia === 1 || undefined} className="flex gap-16 pr-16">
                  {nombres.map((n) => (
                    <Fragment key={n}>
                      <span>{n}</span>
                      <span aria-hidden className="text-brand-teal">
                        ·
                      </span>
                    </Fragment>
                  ))}
                </div>
              ))}
            </div>
          </div>
        )}
      </div>
    </Seccion>
  );
}
