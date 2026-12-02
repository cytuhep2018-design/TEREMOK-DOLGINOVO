"use client";

/**
 * ══════════════════════════════════════════════════════════════════════════
 * BENTO-СЕТКА — плотная мозаика кадров с морфингом «плитка → кадр»
 * ══════════════════════════════════════════════════════════════════════════
 * Плитки не перестраиваются рывком: `AnimatePresence mode="popLayout"`
 * выбрасывает ушедшие кадры из потока, а оставшиеся доезжают на свои места
 * пружинной layout-анимацией. Размер плитки берётся из ориентации самого
 * снимка: широкие занимают две колонки, вертикальные — две строки, редкие
 * «якоря» — квадрат 2×2. Плотная раскладка (`grid-flow-row-dense`) закрывает
 * дыры, которые образуются после фильтрации.
 * ══════════════════════════════════════════════════════════════════════════
 */

import Image from "next/image";
import { AnimatePresence, motion } from "framer-motion";
import { Maximize2 } from "lucide-react";
import { Icon } from "@/components/ui/Icon";
import { cn } from "@/lib/utils";
import type { GalleryItem } from "@/types/teremok";

/** Пружина перестроения сетки — общая с морфингом вкладки-фильтра. */
const GRID_SPRING = { type: "spring", stiffness: 300, damping: 34 } as const;
const EASE_OUT_EXPO: [number, number, number, number] = [0.16, 1, 0.3, 1];

/**
 * Размер плитки: ориентация снимка плюс редкие крупные «якоря». Правила
 * детерминированы индексом, поэтому сетка не гуляет при возврате к
 * прежнему фильтру.
 */
function spanOf(item: GalleryItem, index: number): string {
  const portrait = item.height > item.width * 1.05;
  const landscape = item.width > item.height * 1.35;

  if (index % 11 === 0) return "col-span-2 row-span-2";
  if (portrait) return "col-span-1 row-span-2";
  if (landscape && index % 5 === 2) return "col-span-2 row-span-1";
  return "col-span-1 row-span-1";
}

interface BentoGridProps {
  items: GalleryItem[];
  /** Префикс layoutId — общий с Лайтбоксом этой галереи. */
  layoutNamespace: string;
  onOpen: (item: GalleryItem) => void;
}

export function BentoGrid({ items, layoutNamespace, onOpen }: BentoGridProps) {
  return (
    <ul className="grid auto-rows-[6.25rem] grid-flow-row-dense grid-cols-2 gap-2.5 sm:auto-rows-[8rem] sm:grid-cols-3 lg:auto-rows-[9.5rem] lg:grid-cols-4">
      <AnimatePresence mode="popLayout" initial={false}>
        {items.map((item, index) => (
          <motion.li
            key={item.id}
            layout
            initial={{ opacity: 0, scale: 0.9 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0, scale: 0.88 }}
            transition={{
              layout: GRID_SPRING,
              default: {
                duration: 0.5,
                ease: EASE_OUT_EXPO,
                delay: Math.min(index * 0.028, 0.32),
              },
            }}
            className={cn("min-h-0", spanOf(item, index))}
          >
            <motion.figure
              layoutId={`${layoutNamespace}-${item.id}`}
              className="group relative h-full w-full overflow-hidden rounded-[1.35rem] ring-1 ring-[color-mix(in_oklab,var(--wm-ink)_10%,transparent)]"
            >
              <button
                type="button"
                onClick={() => onOpen(item)}
                aria-label={`Открыть кадр во весь экран: ${item.alt}`}
                className="absolute inset-0 z-30 cursor-zoom-in"
              />
              <Image
                src={item.src}
                alt={item.alt}
                fill
                loading={index < 6 ? "eager" : "lazy"}
                decoding="async"
                sizes="(max-width: 640px) 46vw, (max-width: 1024px) 31vw, 23vw"
                className="object-cover transition-transform duration-[900ms] ease-out group-hover:scale-[1.07]"
              />
              <span
                aria-hidden="true"
                className="pointer-events-none absolute inset-x-0 bottom-0 z-10 bg-gradient-to-t from-[rgba(5,4,8,0.88)] via-[rgba(5,4,8,0.2)] to-transparent pt-16"
              />
              <span
                aria-hidden="true"
                className="pointer-events-none absolute top-2.5 left-2.5 z-20 inline-flex max-w-[86%] items-center gap-1.5 rounded-full bg-[rgba(7,6,10,0.52)] px-2.5 py-1 text-[0.58rem] leading-none font-semibold tracking-[0.14em] text-[var(--wm-ink)] uppercase backdrop-blur-md"
              >
                <span className="flex shrink-0" style={{ color: item.accent }}>
                  <Icon name={item.worldIcon} className="size-3" strokeWidth={2.4} />
                </span>
                <span className="truncate">{item.worldLabel}</span>
              </span>
              <span
                aria-hidden="true"
                className="pointer-events-none absolute right-2.5 bottom-2.5 z-20 flex size-8 translate-y-1.5 items-center justify-center rounded-full bg-[var(--wm-accent)] text-night-950 opacity-0 transition-all duration-300 group-hover:translate-y-0 group-hover:opacity-100"
              >
                <Maximize2 className="size-4" strokeWidth={2.4} />
              </span>
              {item.caption ? (
                <figcaption className="pointer-events-none absolute inset-x-3.5 bottom-3.5 z-20 translate-y-2 pr-9 text-[0.7rem] leading-snug text-[var(--wm-ink)] opacity-0 transition-all duration-300 group-hover:translate-y-0 group-hover:opacity-100">
                  {item.caption}
                </figcaption>
              ) : null}
            </motion.figure>
          </motion.li>
        ))}
      </AnimatePresence>
    </ul>
  );
}
