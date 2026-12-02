import type { ReactNode } from "react";
import { cn } from "@/lib/utils";

interface MarqueeProps {
  items: string[];
  /** Скорость полного цикла, с. */
  duration?: number;
  className?: string;
  itemClassName?: string;
  /** Разделитель между словами. */
  separator?: ReactNode;
  reverse?: boolean;
  /** Приглушать строку по краям. */
  fade?: boolean;
}

/**
 * Бегущая строка ключевых слов. Цикл — на CSS-анимации: два одинаковых
 * ряда, сдвиг на -50%, поэтому стык невидим и анимация дешёвая.
 */
export function Marquee({
  items,
  duration = 42,
  className,
  itemClassName,
  separator = "·",
  reverse = false,
  fade = true,
}: MarqueeProps) {
  const row = (
    <div className="flex shrink-0 items-center gap-8 pr-8">
      {items.map((item, index) => (
        <span key={`${item}-${index}`} className="flex items-center gap-8">
          <span className={cn("uppercase text-sm tracking-[0.22em]", itemClassName)}>
            {item}
          </span>
          <span aria-hidden="true" className="text-[var(--wm-accent)]">
            {separator}
          </span>
        </span>
      ))}
    </div>
  );

  return (
    <div
      className={cn(
        "relative flex w-full overflow-hidden",
        fade && "edge-fade-x",
        className,
      )}
      aria-hidden="true"
    >
      <div
        className="flex w-max animate-marquee hover:[animation-play-state:paused]"
        style={{
          animationDuration: `${duration}s`,
          animationDirection: reverse ? "reverse" : "normal",
        }}
      >
        {row}
        {row}
      </div>
    </div>
  );
}
