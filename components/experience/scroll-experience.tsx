"use client";

import { useEffect, useRef, type ComponentType } from "react";
import { AnimatePresence, motion } from "framer-motion";

import { useScrollSlides } from "@/components/experience/use-scroll-slides";
import { SlideIndicator } from "@/components/experience/slide-indicator";
import { ScrollHint } from "@/components/experience/scroll-hint";

export type SlideProps = {
  isActive: boolean;
  direction: number;
  index: number;
  total: number;
  next: () => void;
  prev: () => void;
};

type Slide = {
  id: string;
  label: string;
  Component: ComponentType<SlideProps>;
};

type Props = {
  slides: Slide[];
};

export function ScrollExperience({ slides }: Props) {
  const total = slides.length;
  const { index, direction, goTo, next, prev } = useScrollSlides({ total });

  // Los enlaces de ancla (#demo, #casos…) llevan al slide con ese id,
  // también al llegar con el ancla en la URL.
  const ids = slides.map((s) => s.id).join("|");
  const goToRef = useRef(goTo);
  useEffect(() => {
    goToRef.current = goTo;
  }, [goTo]);

  useEffect(() => {
    const lista = ids.split("|");
    const indiceDe = (hash: string) => lista.indexOf(decodeURIComponent(hash.replace(/^#/, "")));

    const inicial = indiceDe(window.location.hash);
    if (inicial > 0) goToRef.current(inicial);

    const onClick = (e: MouseEvent) => {
      if (e.defaultPrevented || e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
      const enlace = (e.target as Element | null)?.closest?.('a[href^="#"]');
      if (!enlace) return;
      const i = indiceDe(enlace.getAttribute("href") ?? "");
      if (i < 0) return;
      e.preventDefault();
      goToRef.current(i);
    };
    document.addEventListener("click", onClick);
    return () => document.removeEventListener("click", onClick);
  }, [ids]);

  const Current = slides[index].Component;

  return (
    <div className="fixed inset-0 overflow-hidden bg-background">
      {/* initial={false}: el primer slide aparece sin animación (sin parpadeo al hidratar). */}
      <AnimatePresence mode="wait" custom={direction} initial={false}>
        <motion.div
          key={slides[index].id}
          custom={direction}
          initial={{ opacity: 0, y: direction > 0 ? 40 : -40, scale: 0.98 }}
          animate={{ opacity: 1, y: 0, scale: 1 }}
          exit={{ opacity: 0, y: direction > 0 ? -40 : 40, scale: 0.98 }}
          transition={{
            duration: 0.7,
            ease: [0.22, 1, 0.36, 1],
          }}
          className="absolute inset-0 flex items-center justify-center"
        >
          <Current
            isActive
            direction={direction}
            index={index}
            total={total}
            next={next}
            prev={prev}
          />
        </motion.div>
      </AnimatePresence>

      <SlideIndicator
        total={total}
        current={index}
        onGoTo={goTo}
        labels={slides.map((s) => s.label)}
      />

      {/* En pantallas bajas la leyenda se encima con el contenido: solo se muestra con altura de sobra. */}
      {index < total - 1 && <ScrollHint className="[@media(max-height:799px)]:hidden" />}
    </div>
  );
}
