"use client";

/**
 * ══════════════════════════════════════════════════════════════════════════
 * О НАС ПИШУТ И СНИМАЮТ — материалы СМИ, сюжеты и видеообзоры пекарни
 * ══════════════════════════════════════════════════════════════════════════
 * Карточки собираются из `PRESS_ITEMS` (src/data/teremok.ts): бейдж издания с
 * датой, заголовок материала, выдержка-цитата и внешняя ссылка. Тип публикации
 * («article» / «video») решает подпись кнопки — «Читать материал» или
 * «Смотреть видео»; тексты подписей живут в SECTION_COPY.press.
 *
 * Каждый переход отправляет цель Яндекс Метрики `click_press` (см.
 * src/lib/metrika.ts): счётчик живёт в layout.tsx, а ссылка уходит в новой
 * вкладке, поэтому отправка синхронная и цель не теряется при переходе.
 *
 * Мобильные 320–430px: сетка `grid-cols-1 md:grid-cols-2 lg:grid-cols-3`, у
 * текстовых колонок `min-w-0`, у заголовков и цитат — `break-words`, поэтому
 * длинные заголовки изданий не распирают карточку за правый край экрана.
 * ══════════════════════════════════════════════════════════════════════════
 */

import { ArrowUpRight, Play } from "lucide-react";
import { GlassPanel } from "@/components/ui/GlassPanel";
import { Icon } from "@/components/ui/Icon";
import { Kicker } from "@/components/ui/Kicker";
import { Reveal } from "@/components/motion/Reveal";
import { SectionHeading } from "@/components/ui/SectionHeading";
import { PRESS_ITEMS, SECTION_COPY, SECTION_IDS } from "@/data/teremok";
import { onMetrikaLinkClick } from "@/lib/metrika";
import { cn } from "@/lib/utils";
import type { PressItem } from "@/types/teremok";

const COPY = SECTION_COPY.press;

/** Иконка формата материала: видео — плей, текст — газетный лист. */
function formatIcon(item: PressItem): "video" | "newspaper" {
  return item.type === "video" ? "video" : "newspaper";
}

/** Подпись кнопки: для видео — «Смотреть видео», для текста — «Читать материал». */
function ctaLabelFor(item: PressItem): string {
  return item.type === "video" ? COPY.videoCta : COPY.articleCta;
}

/**
 * Карточка публикации: бейдж издания, заголовок, цитата и внешняя ссылка.
 * `min-w-0` у текстовых блоков и `break-words` у заголовка с цитатой держат
 * длинные названия изданий внутри карточки даже на 320px.
 */
function PressCard({ item, index }: { item: PressItem; index: number }) {
  return (
    <Reveal from="up" delay={index * 0.05} className="flex h-full">
      <GlassPanel
        radius="2xl"
        flat
        className="flex h-full min-w-0 flex-col gap-4 p-5 transition-colors duration-500 hover:border-[color-mix(in_oklab,var(--wm-accent)_45%,transparent)] sm:p-6"
      >
        <span className="flex flex-wrap items-center gap-x-2.5 gap-y-1.5">
          <span className="inline-flex min-w-0 max-w-full items-center gap-2 rounded-full bg-[var(--wm-accent-soft)] px-3 py-1.5 text-[0.62rem] font-semibold tracking-[0.16em] text-[var(--wm-accent)] uppercase">
            <Icon name={formatIcon(item)} className="size-3.5 shrink-0" />
            <span className="min-w-0 break-words">{item.outlet}</span>
          </span>
          <span className="text-[0.62rem] tracking-[0.16em] text-[var(--wm-muted)] uppercase">
            {item.format}
          </span>
          <span className="num text-[0.62rem] tracking-[0.16em] text-[var(--wm-muted)] uppercase">
            · {item.date ?? COPY.noDateLabel}
          </span>
        </span>

        <h3 className="min-w-0 font-display text-[1.05rem] leading-snug font-semibold break-words hyphens-auto text-[var(--wm-ink)] sm:text-[1.2rem]">
          {item.title}
        </h3>

        <p className="flex min-w-0 flex-1 gap-2.5 border-l border-[color-mix(in_oklab,var(--wm-accent)_45%,transparent)] pl-3.5 text-sm leading-relaxed break-words text-[var(--wm-muted)] italic">
          {item.quote}
        </p>

        <a
          href={item.url}
          target="_blank"
          rel="noopener noreferrer"
          onClick={() => onMetrikaLinkClick("click_press")}
          aria-label={`${COPY.linkAriaLabel}: ${item.outlet} — ${item.title}`}
          className={cn(
            "group/press inline-flex w-fit max-w-full items-center gap-2 rounded-full border px-4 py-2.5 text-sm font-semibold",
            "border-[color-mix(in_oklab,var(--wm-ink)_16%,transparent)] text-[var(--wm-ink)]",
            "transition-colors duration-500 hover:border-[var(--wm-accent)] hover:text-[var(--wm-accent)]",
          )}
        >
          {item.type === "video" ? (
            <Play className="size-4 shrink-0 text-[var(--wm-accent)]" aria-hidden="true" />
          ) : null}
          <span className="min-w-0 break-words">{ctaLabelFor(item)}</span>
          <ArrowUpRight
            className="size-4 shrink-0 transition-transform duration-500 group-hover/press:-translate-y-0.5 group-hover/press:translate-x-0.5"
            aria-hidden="true"
          />
        </a>
      </GlassPanel>
    </Reveal>
  );
}

/** Экран публикаций: СМИ, телеканалы и видеообзоры пекарни. */
export function PressSection() {
  return (
    <section
      id={SECTION_IDS.press}
      className="relative border-t border-[color-mix(in_oklab,var(--wm-ink)_8%,transparent)] py-20 sm:py-24 lg:py-32"
    >
      <div className="mx-auto flex w-full max-w-[1480px] flex-col gap-12 overflow-x-clip px-4 sm:px-6 lg:px-10">
        <Reveal from="up">
          <SectionHeading
            kicker={COPY.kicker}
            kickerIndex={COPY.index}
            title={COPY.title}
            description={COPY.description}
            aside={
              <span className="num inline-flex max-w-sm items-center gap-2 rounded-full border border-[color-mix(in_oklab,var(--wm-ink)_14%,transparent)] px-4 py-2.5 text-xs tracking-[0.18em] text-[var(--wm-muted)] uppercase">
                <Icon name="quote" className="size-4 shrink-0 text-[var(--wm-accent)]" />
                <span className="min-w-0 break-words">
                  {PRESS_ITEMS.length} {COPY.countLabel}
                </span>
              </span>
            }
          />
        </Reveal>

        <div className="grid min-w-0 grid-cols-1 gap-5 md:grid-cols-2 lg:grid-cols-3">
          {PRESS_ITEMS.map((item, index) => (
            <PressCard key={item.id} item={item} index={index} />
          ))}
        </div>

        <Reveal
          from="up"
          className="flex min-w-0 flex-wrap items-center gap-3 text-sm text-[var(--wm-muted)]"
        >
          <Kicker line={false}>{COPY.asideKicker}</Kicker>
          <span className="min-w-0 max-w-2xl leading-relaxed break-words">{COPY.asideHint}</span>
        </Reveal>
      </div>
    </section>
  );
}
