import type { ReactNode } from "react";
import { cn } from "@/lib/utils";

export type BadgeTone = "accent" | "outline" | "muted" | "solid";

const TONES: Record<BadgeTone, string> = {
  accent:
    "border-[color-mix(in_oklab,var(--wm-accent)_45%,transparent)] bg-[var(--wm-accent-soft)] text-[var(--wm-accent)]",
  outline:
    "border-[color-mix(in_oklab,var(--wm-ink)_18%,transparent)] text-[var(--wm-muted)]",
  muted: "border-transparent bg-[color-mix(in_oklab,var(--wm-ink)_8%,transparent)] text-[var(--wm-muted)]",
  solid: "border-transparent bg-[var(--wm-accent)] text-night-950",
};

interface BadgeProps {
  children: ReactNode;
  tone?: BadgeTone;
  className?: string;
  icon?: ReactNode;
}

/** Пилюля-бейдж: статусы, теги, счётчики. */
export function Badge({ children, tone = "outline", className, icon }: BadgeProps) {
  return (
    <span
      className={cn(
        "inline-flex items-center gap-2 rounded-full border px-3 py-1 text-xs font-medium tracking-[0.04em]",
        TONES[tone],
        className,
      )}
    >
      {icon ? <span className="flex items-center">{icon}</span> : null}
      {children}
    </span>
  );
}
