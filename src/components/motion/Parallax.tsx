"use client";

import { useRef, type ReactNode } from "react";
import {
  motion,
  useReducedMotion,
  useScroll,
  useSpring,
  useTransform,
} from "framer-motion";
import { cn } from "@/lib/utils";

interface ParallaxProps {
  children: ReactNode;
  className?: string;
  /** Смещение по Y в пикселях: от -y до +y по мере прохождения блока. */
  y?: number;
  /** Наращивание масштаба (0.06 = +6%). */
  scale?: number;
  /** Затухание прозрачности к концу прохождения блока. */
  fadeOut?: boolean;
  /** Порог привязки скролла: [начало, конец] в формулировке useScroll offset. */
  offset?: ScrollOffsetOption;
}

/* Тип порога берём у самого useScroll: framer-motion v14 жёстко проверяет
   литералы («start end», «end start»), дублировать их руками нельзя. */
type UseScrollOptions = NonNullable<Parameters<typeof useScroll>[0]>;
type ScrollOffsetOption = NonNullable<UseScrollOptions["offset"]>;

/**
 * Скролл-связанный параллакс-слой: значения сняты с useScroll и
 * пропущены через пружину, поэтому анимация остаётся прерываемой.
 */
export function Parallax({
  children,
  className,
  y = 90,
  scale = 0,
  fadeOut = false,
  offset = ["start end", "end start"],
}: ParallaxProps) {
  const ref = useRef<HTMLDivElement | null>(null);
  const reducedMotion = useReducedMotion();

  const { scrollYProgress } = useScroll({ target: ref, offset });
  const smooth = useSpring(scrollYProgress, {
    stiffness: 110,
    damping: 30,
    mass: 0.55,
  });

  const yValue = useTransform(smooth, [0, 1], [-y, y]);
  const scaleValue = useTransform(smooth, [0, 1], [1, 1 + scale]);
  const opacityValue = useTransform(smooth, [0, 0.75, 1], [1, 1, 0.55]);

  if (reducedMotion) {
    return <div className={cn(className)}>{children}</div>;
  }

  return (
    <div ref={ref} className={cn("relative", className)}>
      <motion.div
        style={{
          y: yValue,
          scale: scale > 0 ? scaleValue : undefined,
          opacity: fadeOut ? opacityValue : undefined,
        }}
        className="h-full w-full will-change-transform"
      >
        {children}
      </motion.div>
    </div>
  );
}
