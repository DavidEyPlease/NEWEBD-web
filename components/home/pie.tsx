"use client";

import { useTranslations } from "next-intl";

import { Logo } from "@/components/brand/logo";
import { Link } from "@/i18n/navigation";

/** Pie del home: marca, tagline oficial y tres enlaces. */
export function HomePie() {
  const t = useTranslations("home.pie");
  const enlace = "text-foreground-muted transition-colors hover:text-link-hover";

  return (
    <footer className="nwe-capa border-t border-border bg-background">
      <div className="mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-5 px-6 py-9 sm:px-8">
        <div className="flex flex-col gap-1.5">
          <Logo size="sm" href={null} />
          <span className="text-gradient-brand text-sm font-medium">{t("tagline")}</span>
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
        <span className="text-[13px] text-foreground-subtle">
          © {new Date().getFullYear()} NEWEBD · {t("hecho")}
        </span>
      </div>
    </footer>
  );
}
