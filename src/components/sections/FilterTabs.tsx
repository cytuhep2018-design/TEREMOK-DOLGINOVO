"use client";

/**
 * ══════════════════════════════════════════════════════════════════════════
 * ФИЛЬТРЫ ГАЛЕРЕИ — морфирующаяся пилюля под активной вкладкой
 * ══════════════════════════════════════════════════════════════════════════
 * Пилюля живёт по общему `layoutId` и перетекает пружинной морфинг-логикой
 * `LAYOUT_SPRING`, а не перелетает туда-сюда. Панель прижимается к верху
 * экрана на время прокрутки ленты; лента в этот момент под светлым стеклом.
 * ══════════════════════════════════════════════════════════════════════════
 */

import { useId } from "react";
import { motion } from "framer-motion";
import { Icon } from "@/components/ui/Icon";
import { cn } from "@/lib/utils";
import type { GalleryFilter, GalleryFilterId } from "@/types/teremok";

/** Та же пружина, что у вкладок Навигатора и шапки: морфинг, а не перелёт. */
const PILL_SPRING = { type: "spring", stiffness: 320, damping: 32 } as const;

interface FilterTabsProps {
  options: readonly GalleryFilter[];
  /** Сколько кадров спрятано за каждой вкладкой — считается в данных. */
  counts: Record<GalleryFilterId, number>;
  value: GalleryFilterId;
  onChange: (value: GalleryFilterId) => void;
}

export function FilterTabs({ options, counts, value, onChange }: FilterTabsProps) {
  /* Префикс useId защищает layoutId от пересечения, если фильтров на странице
     окажется несколько. */
  const groupId = useId();

  return (
    <div className="no-scrollbar -mx-4 sticky top-[calc(var(--header-height)+0.75rem)] z-30 overflow-x-auto px-4 pb-3 sm:-mx-6 sm:px-6 lg:-mx-10 lg:px-10">
      <div
        role="group"
        aria-label="Фильтр кадров по мирам"
        className="flex min-w-max items-center gap-1.5 rounded-full border border-[color-mix(in_oklab,var(--wm-ink)_12%,transparent)] bg-[color-mix(in_oklab,var(--wm-bg)_82%,transparent)] p-1.5 backdrop-blur-xl"
      >
        {options.map((option) => {
          const isActive = option.id === value;
          const count = counts[option.id];

          return (
            <button
              key={option.id}
              type="button"
              onClick={() => onChange(option.id)}
              aria-pressed={isActive}
              className={cn(
                "relative isolate flex shrink-0 cursor-pointer items-center gap-2 rounded-full px-3.5 py-2.5 text-xs leading-none font-semibold whitespace-nowrap transition-colors duration-300 sm:px-4 sm:text-sm",
                isActive
                  ? "text-[#07060c]"
                  : "text-[var(--wm-muted)] hover:text-[var(--wm-ink)]",
              )}
            >
              {option.icon ? (
                <Icon
                  name={option.icon}
                  className={cn(
                    "size-4 shrink-0 transition-transform duration-300",
                    isActive && "scale-110",
                  )}
                />
              ) : null}
              {option.label}
              <span
                className={cn(
                  "num text-[0.62rem] leading-none tracking-[0.12em] transition-colors duration-300",
                  isActive ? "text-[rgba(7,6,12,0.6)]" : "text-[var(--wm-muted)]",
                )}
              >
                {count}
              </span>
              {isActive ? (
                <motion.span
                  layoutId={`${groupId}-filter-pill`}
                  transition={PILL_SPRING}
                  className="absolute inset-0 -z-10 rounded-full bg-[linear-gradient(120deg,var(--wm-accent),color-mix(in_oklab,var(--wm-accent),var(--wm-accent-2)_45%))]"
                />
              ) : null}
            </button>
          );
        })}
      </div>
    </div>
  );
}
