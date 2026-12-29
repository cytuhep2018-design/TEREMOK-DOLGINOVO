"use client";

import { motion, useReducedMotion } from "framer-motion";
import type { ReactNode } from "react";
import { cn } from "@/lib/utils";

export interface MorphTabItem<T extends string> {
  id: T;
  label: string;
  hint?: string;
  icon?: ReactNode;
}

interface MorphTabsProps<T extends string> {
  tabs: MorphTabItem<T>[];
  active: T;
  onChange: (id: T) => void;
  /** Один layoutId на один морфинг — не переиспользуйте его между группами. */
  layoutId: string;
  orientation?: "horizontal" | "vertical";
  className?: string;
  size?: "sm" | "md";
  ariaLabel?: string;
}

/**
 * Вкладки с морфингом пилюли: подсветка переедает между пунктами через
 * layoutId, а не исчезает/появляется.
 */
export function MorphTabs<T extends string>({
  tabs,
  active,
  onChange,
  layoutId,
  orientation = "horizontal",
  className,
  size = "md",
  ariaLabel,
}: MorphTabsProps<T>) {
  const reducedMotion = useReducedMotion();

  return (
    <div
      role="tablist"
      aria-label={ariaLabel}
      className={cn(
        "flex gap-1.5",
        orientation === "vertical" ? "flex-col" : "flex-row",
        className,
      )}
    >
      {tabs.map((tab) => {
        const isActive = tab.id === active;

        return (
          <button
            key={tab.id}
            type="button"
            role="tab"
            aria-selected={isActive}
            onClick={() => onChange(tab.id)}
            className={cn(
              "group relative isolate flex shrink-0 items-center gap-2 rounded-full transition-colors duration-300",
              size === "sm" ? "px-3.5 py-1.5 text-xs" : "px-4.5 py-2.5 text-sm",
              orientation === "vertical" ? "w-full justify-start" : "",
              isActive
                ? "text-night-950"
                : "text-[var(--wm-muted)] hover:text-[var(--wm-ink)]",
            )}
          >
            {isActive ? (
              <motion.span
                layoutId={layoutId}
                transition={
                  reducedMotion ? { duration: 0 } : { type: "spring", stiffness: 330, damping: 32 }
                }
                className="absolute inset-0 -z-10 rounded-full bg-[var(--wm-accent)] shadow-[0_18px_48px_-18px_var(--wm-glow)]"
              />
            ) : (
              <span className="absolute inset-0 -z-10 rounded-full border border-[color-mix(in_oklab,var(--wm-ink)_12%,transparent)] opacity-70 transition group-hover:opacity-100" />
            )}

            {tab.icon ? <span className="flex items-center">{tab.icon}</span> : null}
            <span className="font-medium whitespace-nowrap">{tab.label}</span>
            {tab.hint ? (
              <span
                className={cn(
                  "num text-[0.68rem] tracking-[0.14em] uppercase",
                  size === "md" ? "hidden md:inline" : "inline",
                  isActive ? "text-night-950/60" : "text-[var(--wm-muted)]",
                )}
              >
                {tab.hint}
              </span>
            ) : null}
          </button>
        );
      })}
    </div>
  );
}
