"use client";

/**
 * ══════════════════════════════════════════════════════════════════════════
 * ФОТОГАЛЕРЕЯ КОМПЛЕКСА — Bento-мозаика + полноэкранный просмотр
 * ══════════════════════════════════════════════════════════════════════════
 * Кадров много, поэтому сортировка по мирам идёт чипами-фильтрами, а лента —
 * плотной Bento-сеткой: морфинг вкладки (FilterTabs) и общий переход
 * «плитка → кадр во весь экран» (Lightbox) живут одними пружинами, поэтому
 * экран читается как одна непрерывная анимация, а не как три виджета.
 * Палитра экрана наследует активный мир — в галерее мир сбрасывается к
 * бренд-золоту комплекса, и сетка остаётся той же световой тональности,
 * что и шапка с подвалом.
 * ══════════════════════════════════════════════════════════════════════════
 */

import { useMemo, useState } from "react";
import { ExternalLink } from "lucide-react";
import { useScrollTo } from "@/components/motion/LenisProvider";
import { MagneticButton } from "@/components/motion/MagneticButton";
import { Reveal } from "@/components/motion/Reveal";
import { Badge } from "@/components/ui/Badge";
import { GlassPanel } from "@/components/ui/GlassPanel";
import { Icon } from "@/components/ui/Icon";
import { SectionHeading } from "@/components/ui/SectionHeading";
import {
  COMPLEX,
  GALLERY_COUNTS,
  GALLERY_FILTERS,
  GALLERY_ITEMS,
  SECTION_COPY,
  SECTION_IDS,
} from "@/data/teremok";
import { pluralizeRu } from "@/lib/utils";
import type { GalleryFilterId, GalleryItem } from "@/types/teremok";
import { BentoGrid } from "./BentoGrid";
import { FilterTabs } from "./FilterTabs";
import { Lightbox, type LightboxPhoto } from "./Lightbox";

/** Один layoutId на одну связку «плитка → кадр»: свой для этой галереи. */
const LAYOUT_NAMESPACE = "gallery";

/** Формы склонения счётчика: один / несколько / много. */
const PHOTO_FORMS: [string, string, string] = ["кадр", "кадра", "кадров"];

/** Карточка комплекса в Яндекс.Картах: её же показывает Лайтбокс. */
const YANDEX_ROUTE = COMPLEX.routes.find((route) => route.provider === "yandex");

/** Фото → кадр просмотра: подпись мира едет вместе со снимком. */
function toLightboxPhoto(item: GalleryItem, index: number): LightboxPhoto {
  return {
    id: item.id,
    src: item.src,
    alt: item.alt,
    width: item.width,
    height: item.height,
    caption: item.caption ?? item.alt,
    meta: `${item.worldLabel} · кадр ${index + 1}`,
  };
}

export function Gallery() {
  const meta = SECTION_COPY.gallery;
  const { scrollToId } = useScrollTo();

  const [filter, setFilter] = useState<GalleryFilterId>("all");
  const [activeId, setActiveId] = useState<string | null>(null);

  const items = useMemo<GalleryItem[]>(
    () =>
      filter === "all"
        ? GALLERY_ITEMS
        : GALLERY_ITEMS.filter((item) => item.world === filter),
    [filter],
  );

  const photos = useMemo<LightboxPhoto[]>(() => items.map(toLightboxPhoto), [items]);

  const activeLabel =
    GALLERY_FILTERS.find((option) => option.id === filter)?.label ?? "";

  /* Смена фильтра закрывает просмотр: кадр мог уйти из подборки, а держать
     открытым кадр, которого в сетке уже нет, хуже, чем вернуть к мозаике. */
  const changeFilter = (next: GalleryFilterId) => {
    setActiveId(null);
    setFilter(next);
  };

  return (
    <section
      id={SECTION_IDS.gallery}
      className="palette-morph relative isolate bg-[var(--wm-bg)] py-16 sm:py-20 lg:py-24"
    >
      <div
        aria-hidden="true"
        className="scene-glow pointer-events-none absolute inset-x-0 top-0 -z-10 h-[40rem]"
      />
      <div
        aria-hidden="true"
        className="dot-grid pointer-events-none absolute inset-0 -z-10 opacity-45 [mask-image:radial-gradient(72%_58%_at_50%_18%,#000,transparent)]"
      />

      <div className="relative mx-auto flex w-full max-w-[1480px] flex-col gap-10 px-4 sm:px-6 lg:px-10">
        <Reveal from="up">
          <SectionHeading
            kickerIndex={meta.index}
            kicker={meta.kicker}
            title={meta.title}
            description={meta.description}
            aside={
              <>
                <Badge tone="accent" icon={<Icon name="sparkles" className="size-3.5" />}>
                  {GALLERY_ITEMS.length} {pluralizeRu(GALLERY_ITEMS.length, PHOTO_FORMS)}
                </Badge>
                <MagneticButton
                  variant="outline"
                  onClick={() => scrollToId(SECTION_IDS.location)}
                  iconLeft={<Icon name="map-pin" className="size-4" />}
                >
                  Как доехать
                </MagneticButton>
              </>
            }
          />
        </Reveal>

        <FilterTabs
          options={GALLERY_FILTERS}
          counts={GALLERY_COUNTS}
          value={filter}
          onChange={changeFilter}
        />

        <div className="flex flex-wrap items-center justify-between gap-3">
          <p aria-live="polite" className="num text-xs text-[var(--wm-muted)]">
            показано {items.length} {pluralizeRu(items.length, PHOTO_FORMS)} ·{" "}
            {activeLabel.toLowerCase()}
          </p>
          <p className="text-xs text-[var(--wm-muted)]">
            клик по кадру — полноэкранный просмотр, ← и → листают, Esc закрывает
          </p>
        </div>

        {items.length > 0 ? (
          <BentoGrid
            items={items}
            layoutNamespace={LAYOUT_NAMESPACE}
            onOpen={(item) => setActiveId(item.id)}
          />
        ) : (
          <GlassPanel
            flat
            radius="2xl"
            className="flex flex-col items-center gap-4 p-12 text-center"
          >
            <Icon name="store" className="size-8 text-[var(--wm-accent)]" />
            <p className="text-sm text-[var(--wm-muted)]">
              В этом мире пока нет кадров — вернитесь к общему фильтру.
            </p>
            <MagneticButton variant="outline" onClick={() => changeFilter("all")}>
              Показать все миры
            </MagneticButton>
          </GlassPanel>
        )}

        <Reveal from="up">
          <GlassPanel
            flat
            radius="2xl"
            glowEdge
            className="flex flex-col gap-6 p-6 sm:p-8 lg:flex-row lg:items-center lg:justify-between"
          >
            <div className="flex items-start gap-4">
              <span className="flex size-12 shrink-0 items-center justify-center rounded-2xl bg-[var(--wm-accent-soft)] text-[var(--wm-accent)]">
                <Icon name="map-pin" className="size-6" />
              </span>
              <div className="flex flex-col gap-1.5">
                <span className="text-lg leading-snug font-bold">{meta.yandexLabel}</span>
                <span className="max-w-xl text-sm leading-relaxed text-[var(--wm-muted)]">
                  {meta.yandexHint}
                </span>
              </div>
            </div>
            <MagneticButton
              href={YANDEX_ROUTE?.href}
              external
              ariaLabel={meta.yandexAriaLabel}
              iconRight={<ExternalLink className="size-4" />}
            >
              {meta.openLabel}
            </MagneticButton>
          </GlassPanel>
        </Reveal>
      </div>

      <Lightbox
        photos={photos}
        activeId={activeId}
        onClose={() => setActiveId(null)}
        onNavigate={setActiveId}
        layoutNamespace={LAYOUT_NAMESPACE}
        title={`Галерея «${COMPLEX.name}» · ${activeLabel.toLowerCase()}`}
        href={YANDEX_ROUTE?.href}
        hrefLabel={meta.openLabel}
      />
    </section>
  );
}
