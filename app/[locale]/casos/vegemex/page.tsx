import type { Metadata } from "next";
import {
  ArrowRight,
  Ban,
  Eye,
  FileText,
  MessagesSquare,
  MousePointerClick,
  Package,
  Search,
  Send,
  ShieldCheck,
  Sprout,
  Tractor,
  Truck,
  Wallet,
} from "lucide-react";
import { notFound } from "next/navigation";
import { setRequestLocale } from "next-intl/server";

import { Button, buttonVariants } from "@/components/ui/button";
import { Container } from "@/components/ui/container";
import { redirect } from "@/i18n/navigation";
import { CASO_VEGEMEX } from "@/lib/content/caso-vegemex";

import { MaquetaCaptura, MaquetaPlanPedidos, MaquetaResumenCampo } from "./maquetas";
import { BORRADOR, V } from "./por-validar";

/**
 * Caso de estudio Vegemex, el caso estrella: el sistema de operación con IA
 * que su equipo usa a diario, contado para vender a otras empresas de
 * agroexportación. El home lo enlaza con la tarjeta del caso principal; título
 * y cifras viven en `lib/content/caso-vegemex.ts` para que digan lo mismo en
 * los dos lados. Solo en español (el ICP es México); /en/cases/vegemex manda
 * aquí. No confundir con /vegemex, la propuesta para el propio cliente.
 *
 * Reglas: nada de montos, clientes de Vegemex, nombres de su equipo ni datos
 * de su operación. Las pantallas son maquetas con datos de ejemplo.
 */

type Props = { params: Promise<{ locale: string }> };

export async function generateMetadata(): Promise<Metadata> {
  return {
    title: "Caso Vegemex · Sistema de operación con IA para agroexportación",
    description: CASO_VEGEMEX.bajada,
    alternates: { canonical: "https://newebd.com/casos/vegemex" },
    robots: BORRADOR ? { index: false, follow: false } : { index: true, follow: true },
  };
}

const ANTES = [
  "Un Excel por área y un sistema anterior que no cubría la operación.",
  "Manifiestos, cartas porte y certificados tecleados a mano.",
  "Pedidos del cliente que cambian cada semana en una hoja compartida.",
  "Visitas de campo reportadas por WhatsApp.",
];

const AHORA = [
  "Un solo sistema, del programa de siembra a la liquidación de cada carga.",
  "La IA lee el documento y deja la captura lista para un clic.",
  "La IA arma el plan de pedidos y lo que hay que comprar.",
  "Visitas con foto y ubicación, y un resumen escrito cada mañana.",
];

const MODULOS = [
  {
    icono: Sprout,
    titulo: "Programa de siembra y cosecha",
    texto: "Posturas, plántula y entregas parciales; las fechas reales mueven el calendario solas.",
  },
  {
    icono: Truck,
    titulo: "Expediente de la carga",
    texto: "Cosecha, empaque, flete, manifiestos, evidencias e inocuidad de cada carga, en un solo lugar.",
  },
  {
    icono: FileText,
    titulo: "Manifiestos y documentos",
    texto: "Sus formatos de siempre, llenos con lo que ya se capturó y listos en PDF.",
  },
  {
    icono: Package,
    titulo: "Materiales y compras",
    texto: "La orden de compra entra al inventario y cada carga descuenta lo que usa.",
  },
  {
    icono: ShieldCheck,
    titulo: "Inocuidad",
    texto: "Documentos de cada rancho y empaque con su vigencia, a la vista desde la carga.",
  },
  {
    icono: Wallet,
    titulo: "Flujo de dinero",
    texto: "Pagos, cobranza y liquidación de cada carga con su margen real.",
  },
  {
    icono: Tractor,
    titulo: "Módulo Campo",
    texto: "Visitas, monitoreo con semáforo y pronóstico de cosecha.",
  },
  {
    icono: MessagesSquare,
    titulo: "Chat del equipo",
    texto: "Canales por área con sus permisos, dentro del mismo sistema.",
  },
];

const REGLAS = [
  {
    icono: Search,
    titulo: "Consultar",
    texto: "Libre. Pregúntale lo que quieras de tu operación; si no tiene el dato, te lo dice en vez de inventarlo.",
  },
  {
    icono: MousePointerClick,
    titulo: "Registrar",
    texto: "La IA prepara una tarjeta. Se guarda solo cuando la persona da clic, y queda a su nombre.",
  },
  {
    icono: Send,
    titulo: "Lo que sale de la empresa",
    texto: "Una orden de compra o un mensaje a un cliente se confirma viendo qué sale y a quién.",
  },
  {
    icono: Ban,
    titulo: "Dinero",
    texto: "Nunca mueve un pago.",
  },
];

export default async function CasoVegemexPage({ params }: Props) {
  // Borrador «no publicar»: da 404 salvo que el build se haga con
  // NEWEBD_VER_BORRADORES=1 (preview local para revisarlo con David).
  if (BORRADOR && process.env.NEWEBD_VER_BORRADORES !== "1") notFound();
  const { locale } = await params;
  if (locale !== "es") redirect({ href: "/casos/vegemex", locale: "es" });
  setRequestLocale(locale);

  return (
    <>
      {BORRADOR && (
        <div className="fixed inset-x-0 bottom-0 z-40 border-t border-brand-cyan/30 bg-ink-950/95 px-4 py-2.5 text-center text-xs text-foreground-muted backdrop-blur">
          <span className="font-semibold text-brand-cyan">Borrador interno · no publicar.</span>{" "}
          Lo subrayado con <span className="font-mono text-brand-cyan">V#</span> está por validar con
          David y necesita el permiso de Vegemex.
        </div>
      )}

      {/* Portada */}
      <section className="relative overflow-hidden bg-background pt-32 pb-16 sm:pt-40 sm:pb-20">
        <div aria-hidden className="pointer-events-none absolute inset-0 -z-10">
          <div className="absolute -top-32 left-1/2 h-[380px] w-[760px] -translate-x-1/2 rounded-full bg-brand-purple/25 blur-[160px]" />
          <div className="absolute top-40 -right-40 h-[320px] w-[420px] rounded-full bg-brand-cyan/10 blur-[140px]" />
          <div className="absolute inset-0 bg-grid [mask-image:radial-gradient(ellipse_80%_55%_at_50%_0%,#000,transparent_72%)]" />
        </div>

        <Container size="default">
          <p className="text-xs font-semibold uppercase tracking-[0.22em] text-brand-cyan">
            Caso de estudio · {CASO_VEGEMEX.industria}
          </p>
          <h1 className="mt-6 max-w-4xl text-balance text-4xl font-semibold leading-[1.06] tracking-[-0.03em] text-foreground sm:text-6xl">
            {CASO_VEGEMEX.titulo.antes}
            <span className="text-gradient-brand">{CASO_VEGEMEX.titulo.destacado}</span>
            {CASO_VEGEMEX.titulo.despues}
          </h1>
          <p className="mt-6 max-w-3xl text-lg leading-relaxed text-foreground-muted sm:text-xl">
            Vegemex siembra, cosecha, empaca y exporta vegetales desde{" "}
            <V n={1}>cuatro regiones de México</V>. Juntamos toda su operación en un solo sistema y le
            pusimos una IA adentro: arma el plan de pedidos, lee documentos y deja la captura lista, y
            cada mañana escribe el resumen del campo.
          </p>

          <div className="mt-9 flex flex-wrap gap-3">
            <Button href="/contacto" size="lg">
              Contáctanos para cotizar
              <ArrowRight size={16} />
            </Button>
            <a href="#ia" className={buttonVariants({ variant: "secondary", size: "lg" })}>
              Ver la IA en acción
            </a>
          </div>

          <ul role="list" className="mt-9 flex flex-wrap gap-2">
            {[
              <V key="a" n={2}>En uso diario desde agosto de 2026</V>,
              <V key="b" n={12}>IA integrada desde octubre de 2026</V>,
              <>Construido sobre sus formatos reales</>,
            ].map((chip, i) => (
              <li
                key={i}
                className="rounded-full bg-foreground/[0.04] px-3.5 py-1.5 text-xs text-foreground-muted ring-1 ring-inset ring-border"
              >
                {chip}
              </li>
            ))}
          </ul>
        </Container>
      </section>

      {/* Cifras */}
      <section className="relative bg-background pb-20">
        <Container size="default">
          <ul
            role="list"
            className="grid grid-cols-1 gap-px overflow-hidden rounded-2xl border border-border-strong bg-border sm:grid-cols-2 lg:grid-cols-4"
          >
            {CASO_VEGEMEX.metricas.map((m) => (
              <li key={m.valor} className="flex flex-col gap-2 bg-ink-900 p-7">
                <span className="text-4xl font-semibold tracking-tight text-gradient-brand sm:text-5xl">
                  {m.valor}
                </span>
                <span className="text-sm leading-relaxed text-foreground-muted">
                  <V n={m.v}>{m.texto}</V>
                </span>
              </li>
            ))}
          </ul>
        </Container>
      </section>

      {/* El reto */}
      <section className="relative border-t border-border bg-background py-20 sm:py-28">
        <Container size="default">
          <div className="max-w-3xl">
            <Etiqueta>El reto</Etiqueta>
            <h2 className="mt-4 text-balance text-3xl font-semibold tracking-tight text-foreground sm:text-4xl">
              Cada carga toca a casi toda la empresa.
            </h2>
            <p className="mt-5 text-[15px] leading-relaxed text-foreground-muted">
              Vegemex es un grupo de tres empresas. Una carga que cruza a Estados Unidos pasa por
              planeación, campo, logística, calidad, inocuidad, compras y finanzas.
            </p>
            <p className="mt-4 text-[15px] leading-relaxed text-foreground-muted">
              <V n={8}>
                Cada área tenía su propio Excel. El mismo dato se tecleaba tres o cuatro veces, los
                reportes de campo llegaban por WhatsApp y saber cuánto dejó una carga pedía juntar
                varios archivos.
              </V>
            </p>
          </div>

          <div className="mt-12 grid gap-4 sm:grid-cols-2">
            <Lista titulo="Antes" items={ANTES} tono="antes" />
            <Lista titulo="Ahora" items={AHORA} tono="ahora" />
          </div>
        </Container>
      </section>

      {/* Lo que construimos */}
      <section className="relative border-t border-border bg-ink-900/40 py-20 sm:py-28">
        <Container size="default">
          <Etiqueta>Lo que construimos</Etiqueta>
          <h2 className="mt-4 max-w-3xl text-balance text-3xl font-semibold tracking-tight text-foreground sm:text-4xl">
            Toda la operación en un solo sistema, del surco a la liquidación.
          </h2>
          <p className="mt-5 max-w-2xl text-[15px] leading-relaxed text-foreground-muted">
            Antes de escribir una línea de código estudiamos sus archivos reales: los Excel de cada
            área, los formatos de sus manifiestos y el sistema que ya tenían. Cada pantalla se armó con
            lo que su equipo ya hacía.
          </p>

          <ul role="list" className="mt-12 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {MODULOS.map(({ icono: Icono, titulo, texto }) => (
              <li
                key={titulo}
                className="rounded-2xl border border-border bg-foreground/[0.02] p-6 transition-colors hover:border-border-strong"
              >
                <span className="inline-flex h-10 w-10 items-center justify-center rounded-xl gradient-brand-soft ring-1 ring-inset ring-border-strong">
                  <Icono size={18} className="text-brand-cyan" />
                </span>
                <h3 className="mt-4 text-base font-semibold text-foreground">{titulo}</h3>
                <p className="mt-2 text-sm leading-relaxed text-foreground-muted">{texto}</p>
              </li>
            ))}
          </ul>
        </Container>
      </section>

      {/* La IA */}
      <section id="ia" className="relative scroll-mt-24 border-t border-border bg-background py-20 sm:py-28">
        <div aria-hidden className="pointer-events-none absolute inset-0 -z-10 overflow-hidden">
          <div className="absolute top-1/3 -left-40 h-[420px] w-[520px] rounded-full bg-brand-magenta/10 blur-[160px]" />
        </div>
        <Container size="default">
          <Etiqueta>La IA dentro de la operación</Etiqueta>
          <h2 className="mt-4 max-w-3xl text-balance text-3xl font-semibold tracking-tight text-foreground sm:text-4xl">
            No es un chat aparte: vive dentro del sistema.
          </h2>
          <p className="mt-5 max-w-2xl text-[15px] leading-relaxed text-foreground-muted">
            Lee lo mismo que el equipo y usa las mismas pantallas y permisos.{" "}
            <V n={11}>
              Hoy consulta 28 temas de la operación y puede proponer cambios en 12 tipos de registro.
            </V>
          </p>

          <div className="mt-16 space-y-24">
            <Funcion
              numero="01"
              titulo="Del pedido del cliente al plan de la semana."
              maqueta={<MaquetaPlanPedidos />}
              puntos={[
                "Quién surte y cuándo cortar",
                "Abasto contra pronóstico",
                "Material y órdenes de compra",
                "Avisos y dudas listos",
              ]}
            >
              <V n={14}>
                Toma los pedidos que todavía no tienen carga y arma la propuesta completa: quién surte
                cada uno según las cargas anteriores, cuándo hay que cortar, si alcanza el producto
                contra el pronóstico, qué material falta y qué orden de compra conviene hacer. Deja los
                avisos listos para mandar por WhatsApp y las dudas para el cliente, en inglés.
              </V>
            </Funcion>

            <Funcion
              numero="02"
              titulo="Lee el documento y te deja la captura lista."
              maqueta={<MaquetaCaptura />}
              invertido
              puntos={["Cartas porte", "Facturas", "Certificados de inocuidad", "PDF o foto"]}
            >
              Le pasas una carta porte, una factura o un certificado, en PDF o en foto. La IA lo lee,
              encuentra a qué carga o registro pertenece y te deja los datos en una tarjeta. También
              aprende lo que siempre se repite: al abrir una carga o un manifiesto, ofrece llenar lo que
              fue igual en las últimas. <V n={6}>En sus cargas acertó 98 de 99 datos</V> y{" "}
              <V n={7}>en manifiestos, entre 91 y 96 %</V>.
            </Funcion>

            <Funcion
              numero="03"
              titulo="El campo reporta; la IA escribe el resumen."
              maqueta={<MaquetaResumenCampo />}
              puntos={["Foto y ubicación", "Semáforo por lote", "Resumen a las 7:00", "Recordatorios"]}
            >
              Los ingenieros registran cada visita desde el celular, con foto y ubicación. Si un lote
              sale en rojo, gerencia se entera en el momento.{" "}
              <V n={9}>
                Cada mañana a las 7:00 la IA escribe el resumen del día anterior con lo que se capturó,
                y a las 6:00 p. m. le recuerda a cada ingeniero lo que tiene pendiente.
              </V>
            </Funcion>
          </div>
        </Container>
      </section>

      {/* Reglas de confianza */}
      <section className="relative border-t border-border bg-ink-900/40 py-20 sm:py-28">
        <Container size="default">
          <Etiqueta>Reglas de confianza</Etiqueta>
          <h2 className="mt-4 max-w-3xl text-balance text-3xl font-semibold tracking-tight text-foreground sm:text-4xl">
            La IA trabaja con tu equipo, no en su lugar.
          </h2>

          <ol role="list" className="mt-12 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {REGLAS.map(({ icono: Icono, titulo, texto }) => (
              <li key={titulo} className="relative overflow-hidden rounded-2xl border border-border bg-background p-6">
                <span aria-hidden className="absolute inset-x-0 top-0 h-0.5 gradient-brand" />
                <Icono size={20} className="text-brand-cyan" />
                <h3 className="mt-4 text-base font-semibold text-foreground">{titulo}</h3>
                <p className="mt-2 text-sm leading-relaxed text-foreground-muted">{texto}</p>
              </li>
            ))}
          </ol>

          <p className="mt-8 flex max-w-3xl items-start gap-3 text-[15px] leading-relaxed text-foreground-muted">
            <Eye size={18} className="mt-0.5 shrink-0 text-brand-cyan" />
            ¿Le pides algo que el sistema todavía no hace? No te dice «no puedo»: te ofrece mandárnoslo
            como solicitud, con la captura de la pantalla.
          </p>
        </Container>
      </section>

      {/* Cómo trabajamos */}
      <section className="relative border-t border-border bg-background py-20 sm:py-28">
        <Container size="default">
          <div className="grid gap-12 lg:grid-cols-2 lg:gap-16">
            <div>
              <Etiqueta>Cómo trabajamos</Etiqueta>
              <h2 className="mt-4 text-balance text-3xl font-semibold tracking-tight text-foreground sm:text-4xl">
                Cambios pedidos desde la pantalla, publicados en horas.
              </h2>
              <p className="mt-5 text-[15px] leading-relaxed text-foreground-muted">
                Dentro de su sistema hay un botón «Reportar a NEWEBD». Quien encuentra algo lo marca en
                la misma pantalla, quien lleva el proyecto en Vegemex lo aprueba y nosotros lo
                publicamos y avisamos ahí mismo.{" "}
                <V n={5}>La mayoría de los cambios sale en menos de un día.</V>
              </p>
            </div>

            <ol role="list" className="relative space-y-6 border-l border-border-strong pl-8">
              {[
                {
                  fecha: "Julio 2026",
                  texto: "Estudiamos su operación real: los Excel de cada área, sus formatos y el sistema que ya tenían.",
                },
                {
                  fecha: "Agosto 2026",
                  texto: "Su operación cargada en el sistema y el equipo trabajando en él a diario.",
                },
                {
                  fecha: "Septiembre 2026",
                  texto: "Botón «Reportar a NEWEBD»: el equipo pide cambios desde la pantalla.",
                },
                {
                  fecha: "Octubre 2026",
                  texto: "Vegemex IA para el equipo y Módulo Campo con resumen diario.",
                },
              ].map((hito) => (
                <li key={hito.fecha} className="relative">
                  <span
                    aria-hidden
                    className="absolute -left-[37px] top-1 h-3 w-3 rounded-full gradient-brand ring-4 ring-background"
                  />
                  <p className="text-xs font-semibold uppercase tracking-[0.18em] text-brand-cyan">
                    <V n={12}>{hito.fecha}</V>
                  </p>
                  <p className="mt-1.5 text-[15px] leading-relaxed text-foreground-muted">{hito.texto}</p>
                </li>
              ))}
            </ol>
          </div>

          {BORRADOR && (
            <blockquote className="mt-20 rounded-3xl border border-dashed border-brand-cyan/40 p-8 sm:p-12">
              <p className="text-balance text-xl leading-relaxed text-foreground-subtle sm:text-2xl">
                «Aquí va una frase de Vegemex sobre el sistema y la IA, con sus palabras.»
              </p>
              <footer className="mt-4 text-sm text-foreground-subtle">
                Nombre y puesto · pendiente de pedir a Vegemex (V13)
              </footer>
            </blockquote>
          )}
        </Container>
      </section>

      {/* Cierre */}
      <section className="relative overflow-hidden border-t border-border bg-background py-24 sm:py-32">
        <div aria-hidden className="pointer-events-none absolute inset-0 -z-10">
          <div className="absolute bottom-0 left-1/2 h-[360px] w-[760px] -translate-x-1/2 rounded-full bg-brand-blue/20 blur-[160px]" />
        </div>
        <Container size="narrow" className="text-center">
          <h2 className="text-balance text-3xl font-semibold tracking-tight text-foreground sm:text-5xl">
            ¿Tu empresa siembra, empaca o exporta?
          </h2>
          <p className="mx-auto mt-6 max-w-2xl text-lg leading-relaxed text-foreground-muted">
            Seguro el dato vive en cinco archivos y tu gente se la pasa tecleando. Cuéntanos cómo opera
            hoy tu empresa y te enseñamos cómo se vería con IA.
          </p>
          <div className="mt-10 flex justify-center">
            <Button href="/contacto" size="lg">
              Contáctanos para cotizar
              <ArrowRight size={16} />
            </Button>
          </div>
        </Container>
      </section>

      {BORRADOR && <div aria-hidden className="h-12" />}
    </>
  );
}

function Etiqueta({ children }: { children: React.ReactNode }) {
  return (
    <span className="inline-flex items-center gap-2 text-xs font-semibold uppercase tracking-[0.22em] text-foreground-subtle">
      <span className="h-px w-6 gradient-brand" />
      {children}
    </span>
  );
}

function Lista({
  titulo,
  items,
  tono,
}: {
  titulo: string;
  items: string[];
  tono: "antes" | "ahora";
}) {
  const ahora = tono === "ahora";
  return (
    <div
      className={
        ahora
          ? "rounded-2xl border border-brand-purple/40 bg-brand-purple/[0.06] p-6"
          : "rounded-2xl border border-border bg-foreground/[0.02] p-6"
      }
    >
      <p
        className={
          ahora
            ? "text-xs font-semibold uppercase tracking-[0.18em] text-brand-cyan"
            : "text-xs font-semibold uppercase tracking-[0.18em] text-foreground-subtle"
        }
      >
        {titulo}
      </p>
      <ul role="list" className="mt-4 space-y-3">
        {items.map((item) => (
          <li key={item} className="flex gap-2.5 text-sm leading-relaxed text-foreground-muted">
            <span
              aria-hidden
              className={
                ahora
                  ? "mt-2 h-1.5 w-1.5 shrink-0 rounded-full bg-brand-cyan"
                  : "mt-2 h-1.5 w-1.5 shrink-0 rounded-full bg-foreground-subtle/60"
              }
            />
            {item}
          </li>
        ))}
      </ul>
    </div>
  );
}

function Funcion({
  numero,
  titulo,
  children,
  maqueta,
  puntos,
  invertido = false,
}: {
  numero: string;
  titulo: string;
  children: React.ReactNode;
  maqueta: React.ReactNode;
  puntos: string[];
  invertido?: boolean;
}) {
  return (
    <article className="grid items-center gap-10 lg:grid-cols-2 lg:gap-16">
      <div className={invertido ? "lg:order-2" : undefined}>
        <span className="font-mono text-sm text-foreground-subtle">{numero}</span>
        <h3 className="mt-3 text-balance text-2xl font-semibold tracking-tight text-foreground sm:text-3xl">
          {titulo}
        </h3>
        <p className="mt-4 text-[15px] leading-relaxed text-foreground-muted">{children}</p>
        <ul role="list" className="mt-6 flex flex-wrap gap-2">
          {puntos.map((p) => (
            <li
              key={p}
              className="rounded-full bg-foreground/[0.04] px-3 py-1 text-xs text-foreground-muted ring-1 ring-inset ring-border"
            >
              {p}
            </li>
          ))}
        </ul>
      </div>
      <div className={invertido ? "lg:order-1" : undefined}>{maqueta}</div>
    </article>
  );
}
