"use client";

import { Footer } from "@/components/layout/footer";
import { usePathname } from "@/i18n/navigation";
import { useIsMobile } from "@/lib/hooks/use-is-mobile";

const EXPERIENCE_ROUTES = ["/contacto"];

/**
 * Renderiza el Footer en páginas tradicionales y en las experience routes
 * cuando se ven en mobile (donde son scroll natural, no slide-based).
 * El home trae su propio pie (components/home/pie.tsx) en sus dos formas.
 */
export function FooterConditional() {
  const pathname = usePathname();
  const isMobile = useIsMobile();
  if (pathname === "/") return null;
  const isSlideBased = EXPERIENCE_ROUTES.includes(pathname) && !isMobile;
  if (isSlideBased) return null;
  return <Footer />;
}
