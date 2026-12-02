"use client";

import { motion, useReducedMotion } from "framer-motion";
import { ArrowUpRight } from "lucide-react";
import { GlassPanel } from "@/components/ui/GlassPanel";
import { Icon } from "@/components/ui/Icon";
import { useScrollTo } from "@/components/motion/LenisProvider";
import { useWorld } from "@/components/motion/WorldThemeProvider";
import { DIRECTIONS, SECTION_IDS } from "@/data/teremok";
import { cn, resolveAnchor } from "@/lib/utils";
import type { Direction } from "@/types/teremok";

/**
 * Быстрая панель пяти «миров» внутри первого экрана.
 * Наведение — мгновенно перекрашивает весь сайт в палитру направления
 * (WorldThemeProvider меняет data-world на <html>), клик — катит к карточке
 * мира, а если секция направления ещё не собрана — к блоку «Миры».
 */
export function DirectionQuickDock({ className }: { className?: string }) {
  const { activeWorld, setActiveWorld } = useWorld();
  const { scrollToId } = useScrollTo();
  const reducedMotion = useReducedMotion() ?? false;

  const openWorld = (direction: Direction) => {
    setActiveWorld(direction.id);
    /* Секции мира ещё нет (Этап 2) — катим к общему блоку «Миры». */
    scrollToId(resolveAnchor(direction.anchor, SECTION_IDS.worlds));
  };

  return (
    <GlassPanel flat radius="2xl" glowEdge className={cn("p-2 sm:p-3", className)}>
      <nav aria-label="Пять миров комплекса">
        <ul className="grid grid-cols-2 gap-2 sm:grid-cols-3 lg:grid-cols-5">
          {DIRECTIONS.map((direction) => {
            const isActive = activeWorld === direction.id;

            return (
              <li key={direction.id} className="col-span-2 sm:col-span-1">
                <motion.button
                  type="button"
                  onClick={() => openWorld(direction)}
                  onMouseEnter={() => setActiveWorld(direction.id)}
                  onFocus={() => setActiveWorld(direction.id)}
                  whileHover={reducedMotion ? undefined : { y: -6 }}
                  whileTap={reducedMotion ? undefined : { scale: 0.98 }}
                  transition={{ type: "spring", stiffness: 280, damping: 24 }}
                  aria-label={`${direction.name} — открыть мир`}
                  className="group relative isolate flex h-full w-full flex-col gap-3 rounded-[1.35rem] px-4 py-4 text-left"
                >
                  {isActive ? (
                    <motion.span
                      layoutId="hero-dock-active"
                      transition={
                        reducedMotion
                          ? { duration: 0 }
                          : { type: "spring", stiffness: 300, damping: 30 }
                      }
                      className="absolute inset-0 -z-10 rounded-[1.35rem] bg-[var(--wm-accent-soft)] ring-1 ring-[color-mix(in_oklab,var(--wm-accent)_45%,transparent)]"
                    />
                  ) : (
                    <span className="absolute inset-0 -z-10 rounded-[1.35rem] border border-[color-mix(in_oklab,var(--wm-ink)_10%,transparent)] transition-colors duration-300 group-hover:border-[color-mix(in_oklab,var(--wm-accent)_35%,transparent)]" />
                  )}

                  <span className="flex items-center justify-between gap-2">
                    <span className="num text-[0.68rem] font-semibold tracking-[0.28em] text-[var(--wm-muted)]">
                      {String(direction.order).padStart(2, "0")}
                    </span>
                    <Icon
                      name={direction.icon}
                      className="size-5 shrink-0 text-[var(--wm-accent)] transition-transform duration-300 group-hover:scale-110"
                    />
                  </span>

                  <span
                    className={cn(
                      "font-display text-[0.95rem] leading-tight font-bold transition-colors duration-300",
                      isActive
                        ? "text-[var(--wm-accent)]"
                        : "text-[var(--wm-ink)] group-hover:text-[var(--wm-accent)]",
                    )}
                  >
                    {direction.shortName}
                  </span>

                  <span className="hidden text-xs leading-snug text-[var(--wm-muted)] sm:block">
                    {direction.tagline}
                  </span>

                  <span className="mt-auto hidden items-center gap-1.5 text-[0.66rem] tracking-[0.2em] text-[var(--wm-muted)] uppercase transition-colors duration-300 group-hover:text-[var(--wm-accent)] sm:flex">
                    открыть
                    <ArrowUpRight className="size-3.5 transition-transform duration-300 group-hover:-translate-y-0.5" aria-hidden="true" />
                  </span>
                </motion.button>
              </li>
            );
          })}
        </ul>
      </nav>
    </GlassPanel>
  );
}
