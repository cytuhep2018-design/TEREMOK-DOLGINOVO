import type { HTMLAttributes, ReactNode } from "react";
import { cn } from "@/lib/utils";

type Radius = "lg" | "xl" | "2xl" | "3xl";

const RADII: Record<Radius, string> = {
  lg: "rounded-2xl",
  xl: "rounded-3xl",
  "2xl": "rounded-[1.75rem]",
  "3xl": "rounded-5xl",
};

interface GlassPanelProps extends HTMLAttributes<HTMLDivElement> {
  children: ReactNode;
  radius?: Radius;
  /** Акцентная подсветка по верхнему краю панели. */
  glowEdge?: boolean;
  /** Тонкая обводка вместо плотного стекла. */
  flat?: boolean;
}

/** Стеклянная панель — базовый контейнер для карточек и панелей. */
export function GlassPanel({
  children,
  radius = "2xl",
  glowEdge = false,
  flat = false,
  className,
  ...rest
}: GlassPanelProps) {
  return (
    <div
      {...rest}
      className={cn(
        "relative overflow-hidden",
        flat
          ? "border border-[color-mix(in_oklab,var(--wm-ink)_10%,transparent)] bg-[color-mix(in_oklab,var(--wm-surface)_70%,transparent)]"
          : "glass",
        RADII[radius],
        className,
      )}
    >
      {glowEdge ? (
        <span
          aria-hidden="true"
          className="pointer-events-none absolute inset-x-8 -top-px h-px bg-gradient-to-r from-transparent via-[var(--wm-accent)] to-transparent"
        />
      ) : null}
      {children}
    </div>
  );
}
