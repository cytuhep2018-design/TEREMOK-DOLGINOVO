"use client";

import { useEffect } from "react";
import {
  motion,
  useMotionTemplate,
  useMotionValue,
  useReducedMotion,
  useSpring,
} from "framer-motion";

/**
 * Курсорная подсветка: мягкое пятно акцентного цвета следует за курсором.
 * Только для desktop (hover + fine pointer) и выключено при reduced-motion.
 */
export function CursorGlow() {
  const reducedMotion = useReducedMotion();

  const rawX = useMotionValue(-600);
  const rawY = useMotionValue(-600);
  const x = useSpring(rawX, { stiffness: 80, damping: 20, mass: 0.7 });
  const y = useSpring(rawY, { stiffness: 80, damping: 20, mass: 0.7 });

  useEffect(() => {
    if (reducedMotion) return;
    if (typeof window === "undefined") return;
    if (!window.matchMedia("(hover: hover) and (pointer: fine)").matches) return;

    const handleMove = (event: PointerEvent) => {
      rawX.set(event.clientX);
      rawY.set(event.clientY);
    };

    window.addEventListener("pointermove", handleMove, { passive: true });
    return () => window.removeEventListener("pointermove", handleMove);
  }, [rawX, rawY, reducedMotion]);

  const background = useMotionTemplate`radial-gradient(circle 340px at ${x}px ${y}px, color-mix(in oklab, var(--wm-accent) 16%, transparent), transparent 70%)`;

  if (reducedMotion) return null;

  return (
    <motion.div
      aria-hidden="true"
      style={{ background }}
      className="pointer-events-none fixed inset-0 z-[65] hidden opacity-70 mix-blend-screen lg:block"
    />
  );
}
