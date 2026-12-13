"use client";

import type { ReactNode } from "react";
import { motion, useReducedMotion, type Variants } from "framer-motion";
import { useMounted } from "@/lib/hooks/useMounted";
import { cn } from "@/lib/utils";

const DISTANCE = 42;

const OFFSETS = {
  up: { y: DISTANCE },
  down: { y: -DISTANCE },
  left: { x: DISTANCE },
  right: { x: -DISTANCE },
  none: {},
} as const;

interface RevealProps {
  children: ReactNode;
  className?: string;
  /** Направление въезда. */
  from?: keyof typeof OFFSETS;
  delay?: number;
  duration?: number;
  /** Стаггер для дочерних Reveal внутри. */
  staggerChildren?: number;
  /**
   * Сколько блока должно появиться, чтобы начать анимацию. Блокам выше экрана
   * число не подходит: доля их пересечения с вьюпортом всегда меньше порога, и
   * проявление не стартовало бы вовсе. Таким блокам (ленты, мозаики) дают
   * "some" — запуск по первому пикселю на экране.
   */
  amount?: number | "some" | "all";
  once?: boolean;
  as?: "div" | "section" | "li" | "article" | "header" | "footer";
}

/** Мягкое проявление блока по мере прокрутки (blur + смещение). */
export function Reveal({
  children,
  className,
  from = "up",
  delay = 0,
  duration = 0.85,
  staggerChildren = 0,
  amount = 0.25,
  once = true,
  as = "div",
}: RevealProps) {
  const reducedMotion = useReducedMotion();
  const offset = OFFSETS[from];

  /**
   * Скрытое состояние включается только на клиенте: инлайн-стиль opacity: 0,
   * который framer-motion пишет при SSR из `initial`, переживает гидрацию, и
   * блок (лента, мозаика, секция) мог остаться пустым навсегда. В статическом
   * HTML содержимое отдаётся видимым — анимация въезда стартует после mount
   * (см. правило в .clinerules).
   */
  const mounted = useMounted();

  const initial: Variants["hidden"] | undefined = !mounted
    ? undefined
    : reducedMotion
      ? { opacity: 0 }
      : { opacity: 0, filter: "blur(10px)", ...offset };

  const visible: Variants["visible"] = reducedMotion
    ? { opacity: 1, transition: { duration: 0.4, delay } }
    : {
        opacity: 1,
        filter: "blur(0px)",
        x: 0,
        y: 0,
        transition: { duration, delay, ease: [0.16, 1, 0.3, 1], staggerChildren },
      };

  const Tag = motion[as];

  return (
    <Tag
      initial={initial}
      whileInView={visible}
      viewport={{ once, amount }}
      className={cn(className)}
    >
      {children}
    </Tag>
  );
}
