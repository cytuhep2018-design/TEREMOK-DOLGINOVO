"use client";

import { useMemo } from "react";
import { motion, useReducedMotion, type Variants } from "framer-motion";
import { cn } from "@/lib/utils";

const MOTION_TAGS = {
  h1: motion.h1,
  h2: motion.h2,
  h3: motion.h3,
  p: motion.p,
  span: motion.span,
  div: motion.div,
};

interface SplitTextProps {
  text: string;
  className?: string;
  /** Задержка до старта, с. */
  delay?: number;
  /** Пауза между словами, с. */
  stagger?: number;
  as?: keyof typeof MOTION_TAGS;
  /** Разрешить старт анимации только после mount (по умолчанию true). */
  animateOnMount?: boolean;
}

/**
 * Кинетический заголовок: слова выезжают из-под маски, резкость
 * (blur → 0) нарастает. При prefers-reduced-motion — только кросс-фейд.
 */
export function SplitText({
  text,
  className,
  delay = 0,
  stagger = 0.055,
  as = "h1",
  animateOnMount = true,
}: SplitTextProps) {
  const reducedMotion = useReducedMotion();
  const Tag = MOTION_TAGS[as];
  const words = useMemo(() => text.split(" ").filter(Boolean), [text]);

  const container: Variants = {
    hidden: {},
    visible: {
      transition: { staggerChildren: stagger, delayChildren: delay },
    },
  };

  const child: Variants = reducedMotion
    ? {
        hidden: { opacity: 0 },
        visible: { opacity: 1, transition: { duration: 0.4 } },
      }
    : {
        hidden: { opacity: 0, y: "115%", filter: "blur(14px)" },
        visible: {
          opacity: 1,
          y: "0%",
          filter: "blur(0px)",
          transition: { duration: 0.95, ease: [0.16, 1, 0.3, 1] },
        },
      };

  return (
    <Tag
      initial={animateOnMount ? "hidden" : undefined}
      animate="visible"
      variants={container}
      className={cn("block", className)}
    >
      {words.map((word, index) => (
        <span
          key={`${word}-${index}`}
          className="inline-block overflow-hidden align-bottom"
        >
          <motion.span
            variants={child}
            className="inline-block will-change-transform"
          >
            {word}
          </motion.span>
          {index < words.length - 1 ? <span className="inline-block">&nbsp;</span> : null}
        </span>
      ))}
    </Tag>
  );
}
