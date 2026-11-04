"use client";

import { useTranslations } from "next-intl";

import { Isotipo } from "@/components/brand/isotipo";
import { Link } from "@/i18n/navigation";
import { cn } from "@/lib/utils";

import type { Modo } from "./comun";

/** Pie del home: marca, tagline oficial y tres enlaces. */
export function HomePie({ modo = "apilado" }: { modo?: Modo }) {
  const t = useTranslations("home.pie");
  const enlace = "text-foreground-muted transition-colors hover:text-brand-cyan";

  return (
    <footer className="border-t border-border bg-background">
      {/* En el slide final el pie queda fijo abajo: se deja libre la esquina del botón del chat. */}
      <div
        className={cn(
          "mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-5 px-6 py-9 sm:px-8",
          modo === "slide" && "pr-60 sm:pr-60",
        )}
      >
        <div className="flex flex-col gap-1.5">
          <span className="flex items-center gap-2.5">
            <Isotipo size={32} ariaLabel="NEWEBD" className="h-[26px]" />
            <span className="text-[17px] font-semibold tracking-[0.04em]">
              NEWEBD<sup>®</sup>
            </span>
          </span>
          <span className="text-gradient-brand-x text-sm font-medium">{t("tagline")}</span>
        </div>
        <nav aria-label={t("nav")} className="flex flex-wrap gap-6 text-sm">
          <a href="#casos" className={enlace}>
            {t("casos")}
          </a>
          <Link href="/servicios" className={enlace}>
            {t("servicios")}
          </Link>
          <Link href="/contacto" className={enlace}>
            {t("contacto")}
          </Link>
        </nav>
        <span className="text-[13px] text-[#9b93b8]">
          © {new Date().getFullYear()} NEWEBD · {t("hecho")}
        </span>
      </div>
    </footer>
  );
}
