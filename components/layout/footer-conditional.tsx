"use client";

import { Footer } from "@/components/layout/footer";
import { usePathname } from "@/i18n/navigation";

/** El pie general va en todas las páginas menos el home, que trae el suyo (components/home/pie.tsx). */
export function FooterConditional() {
  const pathname = usePathname();
  if (pathname === "/") return null;
  return <Footer />;
}
