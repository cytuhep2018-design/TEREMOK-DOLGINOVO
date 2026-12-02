"use client";

import { useEffect } from "react";
import { useMotionValue, useSpring, type MotionValue } from "framer-motion";

interface MouseParallaxOptions {
  /** Отключить (например, на мобильных или при reduced-motion). */
  enabled?: boolean;
  /** Жёсткость пружины слежения за курсором. */
  stiffness?: number;
  damping?: number;
}

/**
 * Нормализованные координаты курсора: -1 … 1 по обеим осям, сглаженные
 * пружиной. Только для устройств с настоящим курсором (hover: hover).
 */
export function useMouseParallax({
  enabled = true,
  stiffness = 90,
  damping = 22,
}: MouseParallaxOptions = {}): {
  x: MotionValue<number>;
  y: MotionValue<number>;
} {
  const rawX = useMotionValue(0);
  const rawY = useMotionValue(0);

  const x = useSpring(rawX, { stiffness, damping, mass: 0.6 });
  const y = useSpring(rawY, { stiffness, damping, mass: 0.6 });

  useEffect(() => {
    if (!enabled) return;
    if (typeof window === "undefined") return;
    if (!window.matchMedia("(hover: hover) and (pointer: fine)").matches) return;

    const handleMove = (event: PointerEvent) => {
      const width = window.innerWidth || 1;
      const height = window.innerHeight || 1;
      rawX.set((event.clientX / width) * 2 - 1);
      rawY.set((event.clientY / height) * 2 - 1);
    };

    window.addEventListener("pointermove", handleMove, { passive: true });
    return () => window.removeEventListener("pointermove", handleMove);
  }, [enabled, rawX, rawY]);

  return { x, y };
}
