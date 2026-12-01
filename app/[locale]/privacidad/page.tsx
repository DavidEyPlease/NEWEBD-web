import type { Metadata } from "next";
import { getTranslations, setRequestLocale } from "next-intl/server";

import { Escenario } from "@/components/efectos/luces";
import { Container } from "@/components/ui/container";
import { Link } from "@/i18n/navigation";
import { AVISO_BORRADOR, getAviso } from "@/lib/content/aviso-privacidad";

type Props = { params: Promise<{ locale: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { locale } = await params;
  const t = await getTranslations({ locale, namespace: "prototipo.aviso" });
  return {
    title: t("metadataTitle"),
    description: t("metadataDescription"),
    // Mientras sea borrador no se indexa.
    robots: AVISO_BORRADOR ? { index: false, follow: false } : { index: true, follow: true },
  };
}

/** Lo que va entre corchetes falta por confirmar: mientras sea borrador, se marca para que se vea. */
function ConPendientes({ texto }: { texto: string }) {
  if (!AVISO_BORRADOR) return <>{texto}</>;
  return (
    <>
      {texto.split(/(\[[^\]]+\])/g).map((trozo, i) =>
        trozo.startsWith("[") ? (
          <mark key={i} className="rounded bg-brand-jade/15 px-1 text-brand-jade">
            {trozo}
          </mark>
        ) : (
          trozo
        ),
      )}
    </>
  );
}

/** Aviso de privacidad integral (borrador por validar con David: lib/content/aviso-privacidad.ts). */
export default async function PrivacidadPage({ params }: Props) {
  const { locale } = await params;
  setRequestLocale(locale);
  const t = await getTranslations({ locale, namespace: "prototipo.aviso" });
  const aviso = getAviso(locale);

  return (
    <section className="relative isolate overflow-hidden bg-background pt-32 pb-24 sm:pt-40">
      <Escenario variante="pagina" />
      <Container size="narrow">
        <p className="text-xs font-semibold tracking-[0.3em] text-accent uppercase">{t("eyebrow")}</p>
        <h1 className="mt-4 text-4xl leading-[1.08] font-semibold tracking-[-0.03em] text-balance text-foreground sm:text-5xl">{t("titulo")}</h1>
        <p className="mt-4 text-sm text-foreground-subtle">{t("actualizado", { fecha: aviso.fecha })}</p>

        {AVISO_BORRADOR && (
          <p role="note" className="mt-6 rounded-xl border border-brand-jade/40 bg-brand-jade/10 px-4 py-3 text-sm leading-relaxed text-foreground">
            {t("borrador")}
          </p>
        )}

        <p className="mt-8 text-base leading-relaxed text-foreground-muted">
          <ConPendientes texto={aviso.intro} />
        </p>

        <div className="mt-10 space-y-10">
          {aviso.secciones.map((s) => (
            <section key={s.titulo}>
              <h2 className="text-xl font-semibold tracking-[-0.01em] text-foreground">{s.titulo}</h2>
              {s.parrafos.slice(0, 1).map((p) => (
                <p key={p} className="mt-3 text-base leading-relaxed text-foreground-muted">
                  <ConPendientes texto={p} />
                </p>
              ))}
              {s.lista && (
                <ul className="mt-3 list-disc space-y-2 pl-5 text-base leading-relaxed text-foreground-muted marker:text-accent">
                  {s.lista.map((l) => (
                    <li key={l}>
                      <ConPendientes texto={l} />
                    </li>
                  ))}
                </ul>
              )}
              {s.parrafos.slice(1).map((p) => (
                <p key={p} className="mt-3 text-base leading-relaxed text-foreground-muted">
                  <ConPendientes texto={p} />
                </p>
              ))}
            </section>
          ))}
        </div>

        <p className="mt-14">
          <Link href="/prototipo" className="text-sm text-link underline underline-offset-4 hover:text-link-hover">
            {t("volver")}
          </Link>
        </p>
      </Container>
    </section>
  );
}
