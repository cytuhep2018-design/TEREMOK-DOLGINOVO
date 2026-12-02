"use client";

import { useCountUp } from "@/lib/hooks/useCountUp";
import { cn } from "@/lib/utils";
import type { Fact } from "@/types/teremok";

interface CounterProps {
  fact: Fact;
  className?: string;
  valueClassName?: string;
  labelClassName?: string;
  /** Длительность нарастания числа, мс. */
  duration?: number;
}

/** Живой счётчик факта: число нарастает, когда блок попал во вьюпорт. */
export function Counter({
  fact,
  className,
  valueClassName,
  labelClassName,
  duration = 1500,
}: CounterProps) {
  const { ref, display } = useCountUp<HTMLSpanElement>(fact.value, { duration });

  return (
    <div className={cn("flex flex-col gap-1.5", className)}>
      <span className={cn("num font-display text-4xl leading-none font-extrabold text-[var(--wm-accent)] sm:text-5xl", valueClassName)}>
        {fact.prefix ? <span>{fact.prefix}</span> : null}
        <span ref={ref}>{display}</span>
        {fact.suffix ? <span className="text-[0.6em]">{fact.suffix}</span> : null}
      </span>
      <span className={cn("text-sm leading-snug text-[var(--wm-muted)]", labelClassName)}>
        {fact.label}
      </span>
    </div>
  );
}
