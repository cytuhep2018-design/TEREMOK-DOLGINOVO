"use client";

import { motion, useReducedMotion, type Variants } from "framer-motion";
import { cn } from "@/lib/utils";

interface LineMaskTextProps {
  /** Строки текста — каждая выезжает из-под своей маски. */
  lines: string[];
  className?: string;
  lineClassName?: string;
  delay?: number;
  stagger?: number;
  /** Запуск по появлению во вьюпорте (иначе — сразу). */
  onScroll?: boolean;
}

/** Построчное проявление текста из-под маски — «типографский» приём. */
export function LineMaskText({
  lines,
  className,
  lineClassName,
  delay = 0,
  stagger = 0.12,
  onScroll = true,
}: LineMaskTextProps) {
  const reducedMotion = useReducedMotion();

  const line: Variants = reducedMotion
    ? {
        hidden: { opacity: 0 },
        visible: (index: number = 0) => ({
          opacity: 1,
          transition: { duration: 0.45, delay: delay + index * stagger },
        }),
      }
    : {
        hidden: { y: "112%", opacity: 0 },
        visible: (index: number = 0) => ({
          y: "0%",
          opacity: 1,
          transition: {
            duration: 0.9,
            ease: [0.16, 1, 0.3, 1],
            delay: delay + index * stagger,
          },
        }),
      };

  const shared = {
    initial: "hidden" as const,
    animate: onScroll ? undefined : ("visible" as const),
    whileInView: onScroll ? ("visible" as const) : undefined,
    viewport: onScroll ? { once: true, amount: 0.4 } : undefined,
  };

  return (
    <div className={cn("flex flex-col", className)}>
      {lines.map((lineText, index) => (
        <span
          key={`${lineText}-${index}`}
          className="block overflow-hidden py-[0.06em]"
        >
          <motion.span
            {...shared}
            custom={index}
            variants={line}
            className={cn("block will-change-transform", lineClassName)}
          >
            {lineText}
          </motion.span>
        </span>
      ))}
    </div>
  );
}
