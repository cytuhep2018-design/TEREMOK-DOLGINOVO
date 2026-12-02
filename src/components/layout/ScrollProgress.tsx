"use client";

import { motion, useScroll, useSpring } from "framer-motion";

/**
 * Тонкая полоса прогресса чтения: цвет = акцент активного «мира»
 * (перетекает вместе с --wm-accent).
 */
export function ScrollProgress() {
  const { scrollYProgress } = useScroll();
  const scaleX = useSpring(scrollYProgress, {
    stiffness: 140,
    damping: 26,
    mass: 0.3,
  });

  return (
    <div className="pointer-events-none fixed inset-x-0 top-0 z-[80] h-[3px]" aria-hidden="true">
      <motion.div
        style={{ scaleX, transformOrigin: "0% 50%" }}
        className="h-full w-full bg-[var(--wm-accent)] shadow-[0_0_24px_var(--wm-glow)]"
      />
    </div>
  );
}
