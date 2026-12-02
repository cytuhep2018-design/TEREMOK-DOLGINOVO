"use client";

import { useEffect, useRef, useState, type RefObject } from "react";
import { useInView, useReducedMotion } from "framer-motion";

interface CountUpOptions {
  /** Длительность нарастания, мс. */
  duration?: number;
  /** Стартовое значение. */
  start?: number;
  /** Знаков после запятой. */
  decimals?: number;
}

function format(value: number, decimals: number): string {
  return value.toLocaleString("ru-RU", {
    minimumFractionDigits: decimals,
    maximumFractionDigits: decimals,
  });
}

/**
 * Живой счётчик: запускается, когда блок попал во вьюпорт (rAF + ease-out).
 * При prefers-reduced-motion сразу показывает итог.
 */
export function useCountUp<T extends HTMLElement = HTMLSpanElement>(
  target: number,
  { duration = 1500, start = 0, decimals = 0 }: CountUpOptions = {},
): { ref: RefObject<T | null>; display: string } {
  const ref = useRef<T | null>(null);
  const reducedMotion = useReducedMotion();
  const inView = useInView(ref, { once: true, amount: 0.35 });
  const [value, setValue] = useState(start);

  useEffect(() => {
    if (!inView) return;

    if (reducedMotion) {
      /* Итоговое значение уже отдаётся через display: отдельный setState
         внутри эффекта не нужен — он лишь провоцировал бы лишний рендер. */
      return;
    }

    let frame = 0;
    const startedAt = performance.now();

    const tick = (now: number) => {
      const progress = Math.min(1, (now - startedAt) / duration);
      const eased = 1 - Math.pow(1 - progress, 4);
      setValue(start + (target - start) * eased);
      if (progress < 1) frame = requestAnimationFrame(tick);
    };

    frame = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(frame);
  }, [inView, reducedMotion, target, start, duration]);

  return { ref, display: format(reducedMotion ? target : value, decimals) };
}
