import type { Metadata } from "next";
import { getTranslations, setRequestLocale } from "next-intl/server";

import { PrototipoView } from "./prototipo-view";

type Props = { params: Promise<{ locale: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { locale } = await params;
  const t = await getTranslations({ locale, namespace: "prototipo.metadata" });
  return {
    title: t("title"),
    description: t("description"),
    alternates: {
      canonical: locale === "es" ? "https://newebd.com/prototipo" : "https://newebd.com/en/prototype",
      languages: {
        "es-MX": "https://newebd.com/prototipo",
        "en-US": "https://newebd.com/en/prototype",
        "x-default": "https://newebd.com/prototipo",
      },
    },
  };
}

/**
 * «Comienza tu prototipo hoy · Regístrate» (2026-12-01). Reemplaza al contacto
 * clásico como forma principal de captar prospectos: se registra, le llega su
 * liga privada, sube sus Excels y en 48 horas hábiles ve su prototipo.
 */
export default async function PrototipoPage({ params }: Props) {
  const { locale } = await params;
  setRequestLocale(locale);
  return <PrototipoView />;
}
