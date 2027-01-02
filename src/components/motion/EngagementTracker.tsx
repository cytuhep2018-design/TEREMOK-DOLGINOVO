"use client";

/**
 * ══════════════════════════════════════════════════════════════════════════
 * ENGAGEMENT TRACKER — цель «глубокий визит» для Яндекс Метрики
 * ══════════════════════════════════════════════════════════════════════════
 * Считает гостя заинтересованным по двум независимым признакам: 30 секунд на
 * странице либо прокрутка до блока «Как добраться» (#location, порог 30%
 * видимости). Обе ветки зовут trackEngagedVisitor(), а дубль снимает
 * oncePerSession внутри src/lib/metrika.ts — цель уходит один раз за сессию.
 * Компонент ничего не рисует и живёт в layout рядом со ScrollProgress.
 * ══════════════════════════════════════════════════════════════════════════
 */

import { useEffect } from "react";
import { trackEngagedVisitor } from "@/lib/metrika";

/** Сколько секунд гость держит страницу открытой, чтобы считаться глубоким. */
const ENGAGE_DELAY_MS = 30_000;

/** Доля блока «Как добраться» на экране, после которой визит считают глубоким. */
const LOCATION_THRESHOLD = 0.3;

export function EngagementTracker() {
  useEffect(() => {
    const timer = setTimeout(() => trackEngagedVisitor(), ENGAGE_DELAY_MS);

    const locationSection = document.getElementById("location");
    let observer: IntersectionObserver | undefined;

    if (locationSection && "IntersectionObserver" in window) {
      observer = new IntersectionObserver(
        (entries) => {
          if (entries.some((entry) => entry.isIntersecting)) {
            trackEngagedVisitor();
            observer?.disconnect();
          }
        },
        { threshold: LOCATION_THRESHOLD },
      );
      observer.observe(locationSection);
    }

    return () => {
      clearTimeout(timer);
      observer?.disconnect();
    };
  }, []);

  return null;
}
