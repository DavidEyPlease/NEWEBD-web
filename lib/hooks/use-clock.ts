"use client";

import { useEffect, useState } from "react";

/**
 * Reloj de las demos del home: avanza un tick cada `ms` (100 ms por defecto)
 * mientras `running` sea true y se detiene donde va cuando es false.
 * Toda la coreografía de una sección se calcula a partir de este número.
 */
export function useClock(running: boolean, ms = 100) {
  const [tick, setTick] = useState(0);

  useEffect(() => {
    if (!running) return;
    const id = window.setInterval(() => setTick((t) => t + 1), ms);
    return () => window.clearInterval(id);
  }, [running, ms]);

  return tick;
}
