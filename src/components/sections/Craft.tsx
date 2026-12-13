"use client";

/**
 * ══════════════════════════════════════════════════════════════════════════
 * РЕМЕСЛО — экран философии пекарни
 * ══════════════════════════════════════════════════════════════════════════
 * Заголовок стоит в липкой колонке и «держится» за прокруткой, пока справа
 * проходят три столпа ремесла: закваска, печь, ручная работа. Каждый столп —
 * реальная фотография цеха (Parallax внутри кадра) и fact-подпись.
 *
 * Цитата пекаря и четыре коротких обещания идут следом: они объясняют, почему
 * выпечка за день одна — и почему её съедают до вечера.
 * ══════════════════════════════════════════════════════════════════════════
 */

import Image from "next/image";
import { Reveal } from "@/components/motion/Reveal";
import { Parallax } from "@/components/motion/Parallax";
import { TiltCard } from "@/components/motion/TiltCard";
import { LineMaskText } from "@/components/motion/LineMaskText";
import { GlassPanel } from "@/components/ui/GlassPanel";
import { Icon } from "@/components/ui/Icon";
import { SectionHeading } from "@/components/ui/SectionHeading";
import {
  BAKERY,
  CRAFT_FEATURES,
  CRAFT_PILLARS,
  CRAFT_QUOTE,
  CRAFT_SHOWCASE,
  SECTION_COPY,
  SECTION_IDS,
} from "@/data/teremok";

const COPY = SECTION_COPY.craft;

/** Экран ремесла: три столпа, слово пекаря и четыре обещания гостю. */
export function Craft() {
  return (
    <section
      id={SECTION_IDS.craft}
      className="relative border-t border-[color-mix(in_oklab,var(--wm-ink)_8%,transparent)] py-20 sm:py-24 lg:py-32"
    >
      <div className="mx-auto grid w-full max-w-[1480px] gap-14 px-4 sm:px-6 lg:grid-cols-[minmax(0,0.85fr)_minmax(0,1.15fr)] lg:gap-16 lg:px-10">
        {/* Липкая колонка заголовка: пока правая часть едет, текст держится. */}
        <div className="lg:sticky lg:top-[calc(var(--header-height)+2.5rem)] lg:self-start">
          <Reveal from="up" className="flex flex-col gap-10">
            <SectionHeading
              kicker={COPY.kicker}
              kickerIndex={COPY.index}
              title={COPY.title}
              description={COPY.description}
            />

            <div className="flex flex-col gap-4">
              <span className="text-[0.62rem] tracking-[0.24em] text-[var(--wm-muted)] uppercase">
                {COPY.statLabel}
              </span>
              <ul className="flex flex-col">
                {BAKERY.facts.map((fact) => (
                  <li
                    key={fact.label}
                    className="flex items-baseline justify-between gap-6 border-b border-[color-mix(in_oklab,var(--wm-ink)_8%,transparent)] py-3 last:border-b-0"
                  >
                    <span className="text-sm leading-snug text-[var(--wm-muted)]">
                      {fact.label}
                    </span>
                    <span className="num shrink-0 text-lg font-semibold text-[var(--wm-accent)]">
                      {fact.prefix}
                      {fact.value}
                      {fact.suffix}
                    </span>
                  </li>
                ))}
              </ul>
            </div>

            {/* Большой кадр цеха: каравай на закваске держит вертикаль колонки. */}
            <figure className="flex flex-col gap-4">
              <div className="relative aspect-[3/4] overflow-hidden rounded-[1.6rem] ring-1 ring-[color-mix(in_oklab,var(--wm-ink)_14%,transparent)]">
                <Parallax className="absolute inset-0" y={22}>
                  <Image
                    src={CRAFT_SHOWCASE.src}
                    alt={CRAFT_SHOWCASE.alt}
                    width={CRAFT_SHOWCASE.width}
                    height={CRAFT_SHOWCASE.height}
                    sizes="(max-width: 1024px) 92vw, 34vw"
                    className="size-full scale-110 object-cover"
                  />
                </Parallax>
                <span
                  aria-hidden="true"
                  className="pointer-events-none absolute inset-0 bg-gradient-to-t from-night-950/78 via-night-950/6 to-transparent"
                />
                <span className="absolute inset-x-4 bottom-4 flex items-center gap-2.5 text-[0.62rem] tracking-[0.2em] text-[var(--wm-ink)] uppercase">
                  <Icon
                    name={CRAFT_SHOWCASE.icon}
                    className="size-3.5 shrink-0 text-[var(--wm-accent)]"
                  />
                  {CRAFT_SHOWCASE.caption}
                </span>
              </div>
              <figcaption className="min-w-0 text-sm leading-relaxed break-words hyphens-auto text-[var(--wm-muted)]">
                {CRAFT_SHOWCASE.note}
              </figcaption>
            </figure>

            <figure className="flex flex-col gap-4 rounded-[1.6rem] border border-[color-mix(in_oklab,var(--wm-accent)_28%,transparent)] bg-[var(--wm-accent-soft)] p-6">
              <Icon name="quote" className="size-6 text-[var(--wm-accent)]" />
              <blockquote className="min-w-0 font-display text-[1.25rem] leading-snug font-medium break-words hyphens-auto text-[var(--wm-ink)] sm:text-[1.5rem]">
                {CRAFT_QUOTE.text}
              </blockquote>
              <figcaption className="text-[0.62rem] tracking-[0.24em] text-[var(--wm-muted)] uppercase">
                {COPY.quoteLabel} · {CRAFT_QUOTE.author}
              </figcaption>
            </figure>
          </Reveal>
        </div>

        {/* Столпы ремесла: кадры цеха едут за прокруткой чуть быстрее текста. */}
        <div className="flex flex-col gap-8">
          <Reveal from="up" className="flex items-center gap-3">
            <span className="text-[0.62rem] tracking-[0.24em] text-[var(--wm-muted)] uppercase">
              {COPY.photoLabel}
            </span>
            <span
              aria-hidden="true"
              className="h-px flex-1 bg-gradient-to-r from-[color-mix(in_oklab,var(--wm-accent)_55%,transparent)] to-transparent"
            />
          </Reveal>

          {CRAFT_PILLARS.map((pillar, index) => (
            <Reveal
              key={pillar.id}
              from="up"
              delay={index * 0.06}
              as="article"
              className="flex"
            >
              <TiltCard intensity={5} glare={false} className="w-full">
                <GlassPanel radius="2xl" glowEdge className="flex flex-col gap-6 p-5 sm:p-7">
                  <div className="flex items-center gap-4">
                    <span className="flex size-11 shrink-0 items-center justify-center rounded-2xl bg-[var(--wm-accent-soft)] text-[var(--wm-accent)]">
                      <Icon name={pillar.icon} className="size-5" />
                    </span>
                    <span className="flex min-w-0 flex-1 flex-col gap-1">
                      <span className="num text-[0.62rem] tracking-[0.3em] text-[var(--wm-muted)]">
                        {pillar.index} / 03
                      </span>
                      <span className="truncate text-[0.68rem] font-semibold tracking-[0.18em] text-[var(--wm-accent)] uppercase">
                        {pillar.stat}
                      </span>
                    </span>
                  </div>

                  {/* Кадр цеха: фотография медленно едет внутри рамки. */}
                  <div className="relative aspect-[4/3] overflow-hidden rounded-[1.3rem] sm:aspect-[16/10]">
                    <Parallax className="absolute inset-0" y={26}>
                      <Image
                        src={pillar.photo.src}
                        alt={pillar.photo.alt}
                        width={pillar.photo.width}
                        height={pillar.photo.height}
                        sizes="(max-width: 1024px) 92vw, 52vw"
                        className="size-full scale-110 object-cover"
                      />
                    </Parallax>
                    <span
                      aria-hidden="true"
                      className="pointer-events-none absolute inset-0 bg-gradient-to-t from-night-950/80 via-night-950/5 to-transparent"
                    />
                    {pillar.photo.caption ? (
                      <span className="absolute bottom-3 left-3 rounded-full bg-night-950/72 px-3 py-1.5 text-[0.62rem] tracking-[0.18em] text-[var(--wm-ink)] uppercase backdrop-blur-md">
                        {pillar.photo.caption}
                      </span>
                    ) : null}
                  </div>

                  <h3 className="min-w-0 font-display text-[1.4rem] leading-tight font-semibold break-words hyphens-auto text-[var(--wm-ink)] sm:text-[1.75rem]">
                    {pillar.title}
                  </h3>
                  <p className="text-[0.98rem] leading-relaxed text-[var(--wm-muted)]">
                    {pillar.text}
                  </p>
                </GlassPanel>
              </TiltCard>
            </Reveal>
          ))}

          <LineMaskText
            lines={[CRAFT_QUOTE.author, "печём каждый день — с хлебом, сдобой и тортами"]}
            delay={0.1}
            className="mt-2 flex flex-col gap-1 text-[0.68rem] tracking-[0.24em] text-[var(--wm-muted)] uppercase"
          />

          {/* Четыре обещания: короткий список причин вернуться. */}
          <Reveal from="up" className="mt-2 grid gap-4 sm:grid-cols-2">
            {CRAFT_FEATURES.map((feature, index) => (
              <div
                key={feature.title}
                className="group flex flex-col gap-3 rounded-[1.4rem] border border-[color-mix(in_oklab,var(--wm-ink)_10%,transparent)] p-5 transition-colors duration-500 hover:border-[color-mix(in_oklab,var(--wm-accent)_45%,transparent)]"
              >
                <span className="flex items-center justify-between gap-3">
                  <span className="flex size-10 items-center justify-center rounded-xl border border-[color-mix(in_oklab,var(--wm-accent)_30%,transparent)] text-[var(--wm-accent)] transition-transform duration-500 group-hover:rotate-6 group-hover:scale-110">
                    <Icon name={feature.icon} className="size-4.5" />
                  </span>
                  <span className="num text-[0.62rem] tracking-[0.28em] text-[var(--wm-muted)]">
                    {String(index + 1).padStart(2, "0")}
                  </span>
                </span>
                <h4 className="text-base leading-snug font-semibold text-[var(--wm-ink)]">
                  {feature.title}
                </h4>
                <p className="text-sm leading-relaxed text-[var(--wm-muted)]">{feature.text}</p>
              </div>
            ))}
          </Reveal>
        </div>
      </div>
    </section>
  );
}
