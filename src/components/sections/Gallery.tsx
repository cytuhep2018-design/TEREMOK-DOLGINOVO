"use client";

/**
 * ══════════════════════════════════════════════════════════════════════════
 * ГАЛЕРЕЯ — торты, хлеб, сдоба и витрина пекарни
 * ══════════════════════════════════════════════════════════════════════════
 * Реальные кадры одной смены: караваи и торты, хлеб на закваске, сдоба
 * к утреннему кофе и витрина с входом. Фильтр меняет подборку, карточки
 * переезжают на новые места через layout-анимацию, а клик открывает кадр
 * во весь экран: Lightbox продолжает миниатюру через общий layoutId,
 * а не открывается кросс-фейдом.
 *
 * Размеры миниатюр берутся из интринсик-размеров фотографий, поэтому сетка
 * не прыгает при загрузке (CLS), и next/image не требует заглушек. По этим же
 * пропорциям широкие кадры занимают две колонки, вертикальные — две строки.
 * ══════════════════════════════════════════════════════════════════════════
 */

import { useState } from "react";
import Image from "next/image";
import { AnimatePresence, motion } from "framer-motion";
import { ExternalLink } from "lucide-react";
import { MorphTabs, type MorphTabItem } from "@/components/motion/MorphTabs";
import { Reveal } from "@/components/motion/Reveal";
import { Lightbox } from "@/components/sections/Lightbox";
import { Icon } from "@/components/ui/Icon";
import { SectionHeading } from "@/components/ui/SectionHeading";
import {
  BAKERY,
  GALLERY_COUNTS,
  GALLERY_FILTERS,
  GALLERY_IMAGES,
  SECTION_COPY,
  SECTION_IDS,
} from "@/data/teremok";
import { cn, pluralizeRu } from "@/lib/utils";
import type { GalleryFilterId, GalleryImage } from "@/types/teremok";

const COPY = SECTION_COPY.gallery;

/** Ссылка на карточку пекарни в Яндекс.Картах: там фото, отзывы и маршрут. */
const YANDEX_ROUTE = BAKERY.routes.find((route) => route.provider === "yandex");

/** Вкладки-фильтры: подпись + счётчик кадров в каждой группе. */
const FILTER_TABS: MorphTabItem<GalleryFilterId>[] = GALLERY_FILTERS.map((filter) => ({
  id: filter.id,
  label: filter.label,
  hint: String(GALLERY_COUNTS[filter.id]).padStart(2, "0"),
  icon: <Icon name={filter.icon} className="size-4" />,
}));

/**
 * Крупные ячейки bento: широкие кадры занимают две колонки, вертикальные —
 * две строки, кадры витрины и входа — всегда две колонки сразу. Решают
 * настоящие пропорции снимка из «данных», а не порядковый номер плитки:
 * лента идёт «торты → хлеб → сдоба → витрина», и сетка читается как альбом,
 * а не как таблица одинаковых превью.
 */
function spanFor(image: GalleryImage, index: number): string {
  /* Витрина и вход — широкие кадры улицы, им две колонки идут по пропорции. */
  if (image.group === "hero") return "sm:col-span-2";
  if (index === 0) return "sm:col-span-2 sm:row-span-2";

  const ratio = image.width / image.height;

  if (ratio >= 1.3) return "sm:col-span-2";
  if (ratio <= 1 / 1.3) return "sm:row-span-2";
  return "";
}

/** Экран галереи: фильтр, bento-сетка кадров и полноэкранный просмотр. */
export function Gallery() {
  const [filter, setFilter] = useState<GalleryFilterId>("all");
  const [activeId, setActiveId] = useState<string | null>(null);

  const photos: GalleryImage[] =
    filter === "all"
      ? GALLERY_IMAGES
      : GALLERY_IMAGES.filter((image) => image.group === filter);

  /* Меняя фильтр, закрываем просмотр: кадр старой группы не должен остаться
     открытым внутри новой подборки. */
  const changeFilter = (next: GalleryFilterId) => {
    setFilter(next);
    setActiveId(null);
  };

  return (
    <section
      id={SECTION_IDS.gallery}
      className="relative border-t border-[color-mix(in_oklab,var(--wm-ink)_8%,transparent)] py-20 sm:py-24 lg:py-32"
    >
      <div className="mx-auto flex w-full max-w-[1480px] flex-col gap-12 px-4 sm:px-6 lg:px-10">
        <Reveal from="up">
          <SectionHeading
            kicker={COPY.kicker}
            kickerIndex={COPY.index}
            title={COPY.title}
            description={COPY.description}
            aside={
              YANDEX_ROUTE ? (
                <a
                  href={YANDEX_ROUTE.href}
                  target="_blank"
                  rel="noreferrer noopener"
                  aria-label={COPY.yandexAriaLabel}
                  className="group inline-flex max-w-sm items-start gap-3 rounded-[1.2rem] border border-[color-mix(in_oklab,var(--wm-ink)_14%,transparent)] p-4 text-sm transition-colors duration-500 hover:border-[color-mix(in_oklab,var(--wm-accent)_55%,transparent)]"
                >
                  <ExternalLink
                    className="mt-0.5 size-4 shrink-0 text-[var(--wm-accent)] transition-transform duration-500 group-hover:-translate-y-0.5"
                    aria-hidden="true"
                  />
                  <span className="flex flex-col gap-1">
                    <span className="font-semibold text-[var(--wm-ink)]">
                      {COPY.yandexLabel}
                    </span>
                    <span className="text-xs leading-relaxed text-[var(--wm-muted)]">
                      {COPY.yandexHint}
                    </span>
                  </span>
                </a>
              ) : null
            }
          />
        </Reveal>

        <Reveal from="up" className="flex flex-col gap-6">
          <div className="flex flex-wrap items-center justify-between gap-6">
            <MorphTabs
              tabs={FILTER_TABS}
              active={filter}
              onChange={changeFilter}
              layoutId="gallery-filter-pill"
              ariaLabel={COPY.filterAriaLabel}
              className="flex-wrap"
            />

            <span className="num text-xs tracking-[0.2em] text-[var(--wm-muted)] uppercase">
              {photos.length} {pluralizeRu(photos.length, COPY.photoWord)}
            </span>
          </div>

          {/* Bento-сетка: крупные кадры пекарни, мелкие — деталь и фасад. */}
          <motion.div
            layout
            className="grid grid-flow-row-dense auto-rows-[168px] grid-cols-2 gap-3 sm:auto-rows-[210px] sm:grid-cols-3 lg:auto-rows-[230px] lg:grid-cols-4"
          >
            <AnimatePresence mode="popLayout" initial={false}>
              {photos.map((image, index) => (
                <motion.button
                  key={image.id}
                  layout
                  type="button"
                  onClick={() => setActiveId(image.id)}
                  aria-label={`${COPY.openLabel}: ${image.alt}`}
                  initial={{ opacity: 0, scale: 0.94 }}
                  animate={{ opacity: 1, scale: 1 }}
                  exit={{ opacity: 0, scale: 0.94 }}
                  transition={{
                    duration: 0.45,
                    ease: [0.16, 1, 0.3, 1],
                    layout: { duration: 0.55, ease: [0.16, 1, 0.3, 1] },
                  }}
                  className={cn(
                    "group relative overflow-hidden rounded-[1.3rem]",
                    spanFor(image, index),
                  )}
                >
                  <motion.span
                    layoutId={`gallery-frame-${image.id}`}
                    className="pointer-events-none absolute inset-0 z-10 rounded-[1.3rem] ring-1 ring-[color-mix(in_oklab,var(--wm-ink)_14%,transparent)]"
                  />

                  <Image
                    src={image.src}
                    alt={image.alt}
                    width={image.width}
                    height={image.height}
                    priority={index < 4}
                    sizes="(max-width: 640px) 46vw, (max-width: 1024px) 30vw, 23vw"
                    className="size-full object-cover transition-transform duration-[900ms] ease-[cubic-bezier(0.16,1,0.3,1)] group-hover:scale-[1.08]"
                  />

                  <span className="pointer-events-none absolute inset-x-0 bottom-0 flex flex-col gap-1 bg-gradient-to-t from-night-950/92 via-night-950/45 to-transparent p-4 opacity-0 transition-opacity duration-500 group-hover:opacity-100">
                    <span className="flex items-center gap-2 text-[0.6rem] tracking-[0.2em] text-[var(--wm-accent)] uppercase">
                      <Icon name={image.groupIcon} className="size-3.5" />
                      {image.groupLabel}
                    </span>
                    <span className="text-sm leading-snug font-semibold text-[var(--wm-ink)]">
                      {image.caption ?? image.alt}
                    </span>
                  </span>
                </motion.button>
              ))}
            </AnimatePresence>
          </motion.div>
        </Reveal>

        <Lightbox
          photos={photos}
          activeId={activeId}
          onClose={() => setActiveId(null)}
          onNavigate={setActiveId}
          layoutNamespace="gallery"
          title={COPY.lightboxTitle}
          href={YANDEX_ROUTE?.href}
          hrefLabel={COPY.yandexLabel}
        />
      </div>
    </section>
  );
}
