"use client";

/**
 * ══════════════════════════════════════════════════════════════════════════
 * ГАЛЕРЕЯ — торты, хлеб, сдоба и витрина пекарни
 * ══════════════════════════════════════════════════════════════════════════
 * Реальные кадры одной смены: караваи и торты, свежий хлеб, сдоба
 * к завтраку и витрина с входом. Фильтр меняет подборку, карточки
 * переезжают на новые места через layout-анимацию, а клик открывает кадр
 * во весь экран: Lightbox продолжает миниатюру через общий layoutId,
 * а не открывается кросс-фейдом.
 *
 * Высоту плитки задаёт класс aspect-*, а не её содержимое: ячейка занимает
 * место, даже если <Image /> ещё грузится, поэтому мозаика не схлопывается в
 * ноль и не остаётся невидимой. Сам класс выбирают настоящие пропорции снимка:
 * широкие кадры стоят две колонки в рамке 4/3, квадратные — 1:1, вертикальные —
 * 3/4. Кадры подаются порциями по PAGE_SIZE, Лайтбокс же листает всю подборку.
 * ══════════════════════════════════════════════════════════════════════════
 */

import { useState } from "react";
import Image from "next/image";
import { AnimatePresence, motion } from "framer-motion";
import { ChevronDown, ExternalLink } from "lucide-react";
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
  isChronologyYearLabel,
  SECTION_COPY,
  SECTION_IDS,
} from "@/data/teremok";
import { cn, pluralizeRu } from "@/lib/utils";
import { trackInterestCakes, trackMapClick } from "@/lib/metrika";
import type { GalleryFilterId, GalleryImage } from "@/types/teremok";

const COPY = SECTION_COPY.gallery;

/** Кадров на первом экране ленты: остальные добираются кнопкой. */
const PAGE_SIZE = 12;

/** Ссылка на карточку пекарни в Яндекс.Картах: там фото, отзывы и маршрут. */
const YANDEX_ROUTE = BAKERY.routes.find((route) => route.provider === "yandex");

/**
 * Вкладки-фильтры: подпись + счётчик кадров. Годовые чипы помечены `compact`
 * в данных — здесь они получают size="sm" и плотный перенос, чтобы на 360px
 * строка «Все годы · 2026 … 2021» помещалась в экран и не лезла за правый край.
 */
const SUBJECT_TABS: MorphTabItem<GalleryFilterId>[] = GALLERY_FILTERS.filter(
  (filter) => !filter.compact,
).map((filter) => ({
  id: filter.id,
  label: filter.label,
  hint: String(GALLERY_COUNTS[filter.id]).padStart(2, "0"),
  icon: <Icon name={filter.icon} className="size-4" />,
}));

const YEAR_TABS: MorphTabItem<GalleryFilterId>[] = GALLERY_FILTERS.filter(
  (filter) => filter.compact,
).map((filter) => ({
  id: filter.id,
  label: filter.label,
  hint: String(GALLERY_COUNTS[filter.id]),
  icon: <Icon name={filter.icon} className="size-3.5" />,
}));

/**
 * Чип «Все годы» живёт отдельно от YEAR_TABS: у него свой layoutId, поэтому
 * пилюля переезжает между «Все годы» и конкретным годом плавно и не сталкивается
 * с подсветкой соседней группы кнопок. Счётчик — все хроникальные кадры сразу.
 */
const YEAR_ALL_TAB: MorphTabItem<GalleryFilterId>[] = [
  {
    id: "chronology",
    label: COPY.yearAllLabel,
    hint: String(GALLERY_COUNTS.chronology),
    icon: <Icon name="hourglass" className="size-3.5" />,
  },
];

/**
 * Какие кадры показывает фильтр: все, одна группа сюжетов или один год хроники.
 * Год — часть данных (`image.year`), поэтому переключение года ничего не пересобирает.
 */
function photosForFilter(filter: GalleryFilterId): GalleryImage[] {
  if (filter === "all") return GALLERY_IMAGES;

  if (isChronologyYearLabel(filter)) {
    const year = Number(filter);
    return GALLERY_IMAGES.filter((image) => image.year === year);
  }

  return GALLERY_IMAGES.filter((image) => image.group === filter);
}

/**
 * Рамка плитки: настоящие пропорции снимка из «данных» решают, какой аспект он
 * получает и занимает ли две колонки. Пороги — ±30% от квадрата: 1280×960 (4:3)
 * и 1280×853 (3:2) становятся широкими ячейками 4/3, 960×1280 (3:4) — рамкой
 * 3/4, всё остальное — квадратом. Явный аспект обязателен: без него высота
 * ячейки зависла бы от загруженной картинки и часть мозаики встала бы нулевой.
 * Лента идёт «торты → хлеб → сдоба → витрина», поэтому сетка читается как
 * альбом, а не как таблица одинаковых превью.
 */
function tileFrameFor(image: GalleryImage, index: number): string {
  /* Витрина и вход — широкие кадры улицы, им две колонки идут по пропорции. */
  if (image.group === "hero") return "aspect-[4/3] sm:col-span-2";

  /* Первый кадр подборки — главный, он всегда шире остальных. */
  if (index === 0) return "aspect-[4/3] sm:col-span-2";

  const ratio = image.width / image.height;

  if (ratio >= 1.3) return "aspect-[4/3] sm:col-span-2";
  if (ratio <= 1 / 1.3) return "aspect-[3/4]";
  return "aspect-square";
}

/** Экран галереи: фильтр, bento-сетка кадров и полноэкранный просмотр. */
export function Gallery() {
  const [filter, setFilter] = useState<GalleryFilterId>("all");
  const [activeId, setActiveId] = useState<string | null>(null);
  const [shown, setShown] = useState(PAGE_SIZE);

  const photos: GalleryImage[] = photosForFilter(filter);

  /* Годы имеют смысл только там, где хроника видна целиком: во «Всех кадрах» и
     в самой хронике. У сюжетной группы (торты, хлеб, сдоба, витрина) своих лет
     нет, поэтому строка годов там прячется, а год сам собой сбрасывается —
     клик по теме уходит в changeFilter и уносит фильтр года вместе с ним. */
  const showYearRow = filter === "all" || filter === "chronology" || isChronologyYearLabel(filter);

  /* На экране только начало подборки: лента остаётся быстрой и короткой. */
  const tiles = photos.slice(0, shown);
  const hidden = photos.length - tiles.length;

  /* Меняя фильтр, закрываем просмотр и откатываем ленту в начало: кадр старой
     группы не должен остаться открытым внутри новой подборки. Кондитерская
     витрина — сигнал интереса к тортам, поэтому туда уходит отдельная цель. */
  const changeFilter = (next: GalleryFilterId) => {
    setFilter(next);
    setActiveId(null);
    setShown(PAGE_SIZE);

    if (next === "cakes") {
      trackInterestCakes();
    }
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
                  onClick={trackMapClick}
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

        {/* Мозаика выше экрана: порог по доле видимости она бы не взяла. */}
        <Reveal from="up" amount="some" className="flex flex-col gap-6">
          <div className="flex flex-wrap items-center justify-between gap-6">
            <MorphTabs
              tabs={SUBJECT_TABS}
              active={isChronologyYearLabel(filter) ? "all" : filter}
              onChange={changeFilter}
              layoutId="gallery-filter-pill"
              ariaLabel={COPY.filterAriaLabel}
              className="flex-wrap"
            />

            <span className="num text-xs tracking-[0.2em] text-[var(--wm-muted)] uppercase">
              {photos.length} {pluralizeRu(photos.length, COPY.photoWord)}
            </span>
          </div>

          {/* Компактная строка годов хроники: «Все годы» + 2026…2021 со счётчиками.
              Показываем её только там, где годы имеют смысл — в «Всех кадрах» и в
              хронике; внутри сюжетной группы (торты, хлеб) годовых чипов не нужно.
              size="sm" и flex-wrap gap-2 держат строку в паре рядов на 360px —
              широкие сюжетные чипы сюда не лезут, поэтому правый край не
              продавливается. Год сбрасывает сама тема: «Все кадры» или
              «Хроника пекарни» возвращают всю подборку. */}
          {showYearRow ? (
            <div className="flex max-w-full flex-wrap items-center gap-2">
              <span className="mr-1 text-[0.62rem] tracking-[0.2em] text-[var(--wm-muted)] uppercase">
                {COPY.yearFilterLabel}
              </span>
              <MorphTabs
                tabs={YEAR_ALL_TAB}
                active={filter === "chronology" || isChronologyYearLabel(filter) ? filter : "all"}
                onChange={changeFilter}
                layoutId="gallery-year-all-pill"
                ariaLabel={COPY.yearFilterAriaLabel}
                size="sm"
              />
              <span className="mx-1 hidden h-4 w-px bg-[color-mix(in_oklab,var(--wm-ink)_16%,transparent)] sm:block" />
              <MorphTabs
                tabs={YEAR_TABS}
                active={isChronologyYearLabel(filter) ? filter : "chronology"}
                onChange={changeFilter}
                layoutId="gallery-year-pill"
                ariaLabel={COPY.yearFilterAriaLabel}
                size="sm"
                className="flex-wrap gap-2"
              />
            </div>
          ) : null}

          {/* Bento-сетка: крупные кадры пекарни, мелкие — деталь и фасад. */}
          <motion.div
            layout
            className="grid grid-flow-row-dense grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-4"
          >
            <AnimatePresence mode="popLayout" initial={false}>
              {tiles.map((image, index) => (
                <motion.button
                  key={image.id}
                  layout
                  type="button"
                  onClick={() => {
                    // На мобильном панель звонка перекрывает нижний край кадра —
                    // снимаем её, пока открыт лайтбокс, и возвращаем при закрытии.
                    document.documentElement.dataset.lightbox = "open";
                    setActiveId(image.id);
                  }}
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
                    tileFrameFor(image, index),
                  )}
                >
                  <motion.span
                    layoutId={`gallery-frame-${image.id}`}
                    className="pointer-events-none absolute inset-0 z-10 rounded-[1.3rem] ring-1 ring-[color-mix(in_oklab,var(--wm-ink)_14%,transparent)]"
                  />

                  {/* Ячейка уже получила размер от aspect-*, поэтому картинка
                      заполняет её через fill и не ждёт собственных размеров. */}
                  <Image
                    src={image.src}
                    alt={image.alt}
                    fill
                    priority={index < 4}
                    sizes="(max-width: 640px) 46vw, (max-width: 1024px) 30vw, 23vw"
                    className="object-cover transition-transform duration-[900ms] ease-[cubic-bezier(0.16,1,0.3,1)] group-hover:scale-[1.08]"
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

          {/* Хвост ленты: остальное добирают своей же кнопкой, без скрытого
              скролла. Счётчик над сеткой при этом показывает весь фильтр. */}
          {hidden > 0 ? (
            <div className="flex flex-col items-center gap-3">
              <button
                type="button"
                onClick={() => setShown((current) => current + PAGE_SIZE)}
                className="glass inline-flex items-center gap-2 rounded-full px-6 py-3 text-sm font-semibold text-[var(--wm-ink)] transition-colors duration-500 hover:border-[color-mix(in_oklab,var(--wm-accent)_60%,transparent)] hover:text-[var(--wm-accent)]"
              >
                <ChevronDown className="size-4" aria-hidden="true" />
                Показать ещё {hidden} {pluralizeRu(hidden, COPY.photoWord)}
              </button>
              <span className="num text-[0.62rem] tracking-[0.2em] text-[var(--wm-muted)] uppercase">
                на экране {String(tiles.length).padStart(2, "0")} /{" "}
                {String(photos.length).padStart(2, "0")}
              </span>
            </div>
          ) : null}
        </Reveal>

        <Lightbox
          photos={photos}
          activeId={activeId}
          onClose={() => {
            delete document.documentElement.dataset.lightbox;
            setActiveId(null);
          }}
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
