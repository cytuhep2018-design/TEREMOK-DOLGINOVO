"use client";

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  type ReactNode,
} from "react";
import Lenis from "lenis";
import { useReducedMotion } from "framer-motion";
import { registerScrollController } from "@/lib/utils";

/** Отступ фиксированной шапки при прокрутке к якорю. */
export const HEADER_OFFSET = 76;

interface ScrollApi {
  scrollToId: (id: string, options?: { offset?: number; duration?: number }) => void;
  scrollToTop: () => void;
  resync: () => void;
}

const ScrollContext = createContext<ScrollApi>({
  scrollToId: () => undefined,
  scrollToTop: () => undefined,
  resync: () => undefined,
});

export function useScrollTo(): ScrollApi {
  return useContext(ScrollContext);
}

/**
 * Инерционный скролл Lenis + единый API прокрутки для всего сайта.
 * При prefers-reduced-motion остаётся нативный скролл, но API тот же.
 */
export function LenisProvider({ children }: { children: ReactNode }) {
  const reducedMotion = useReducedMotion();
  const lenisRef = useRef<Lenis | null>(null);

  useEffect(() => {
    if (reducedMotion) return;

    const lenis = new Lenis({
      duration: 1.12,
      easing: (t) => Math.min(1, 1.001 - Math.pow(2, -10 * t)),
      smoothWheel: true,
      wheelMultiplier: 1,
      touchMultiplier: 1.7,
      autoRaf: false,
     respectReducedMotion: true,
    });

    lenisRef.current = lenis;
    registerScrollController(lenis);

    let frame = 0;
    const raf = (time: number) => {
      lenis.raf(time);
      frame = requestAnimationFrame(raf);
    };
    frame = requestAnimationFrame(raf);

    /* Пересчёт размеров, когда контент дорисовался (шрифты, изображения). */
    const observer = new ResizeObserver(() => lenis.resize());
    observer.observe(document.body);

    return () => {
      observer.disconnect();
      cancelAnimationFrame(frame);
      registerScrollController(null);
      lenis.destroy();
      lenisRef.current = null;
    };
  }, [reducedMotion]);

  const scrollToId = useCallback(
    (id: string, options?: { offset?: number; duration?: number }) => {
      const target = document.getElementById(id);
      if (!target) return;

      const offset = options?.offset ?? HEADER_OFFSET;
      const lenis = lenisRef.current;

      if (lenis) {
        lenis.scrollTo(target, {
          offset: -offset,
          duration: options?.duration ?? 1.15,
        });
        return;
      }

      const top = target.getBoundingClientRect().top + window.scrollY - offset;
      window.scrollTo({ top, behavior: "smooth" });
    },
    [],
  );

  const scrollToTop = useCallback(() => {
    const lenis = lenisRef.current;
    if (lenis) {
      lenis.scrollTo(0, { duration: 1.1 });
      return;
    }
    window.scrollTo({ top: 0, behavior: "smooth" });
  }, []);

  const resync = useCallback(() => {
    lenisRef.current?.resize();
  }, []);

  const value = useMemo<ScrollApi>(
    () => ({ scrollToId, scrollToTop, resync }),
    [scrollToId, scrollToTop, resync],
  );

  return <ScrollContext.Provider value={value}>{children}</ScrollContext.Provider>;
}
