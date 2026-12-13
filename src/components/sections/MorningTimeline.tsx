"use client";

/**
 * ══════════════════════════════════════════════════════════════════════════
 * УТРО ПЕКАРНИ — таймлайн утра: от замеса до полной полки
 * ══════════════════════════════════════════════════════════════════════════
 * Семь шагов утра: подъём в 04:00, первая партия на под в полшестого,
 * открытие в восемь, вся дневная выпечка на полке к 10:00, торты на заказ к
 * одиннадцати. По шкале бежит
 * отметка «сейчас», а минуты и активный сезон приходят из внешнего стора часов
 * (useNowStatus поверх useSyncExternalStore): сезон показывают строкой под
 * часами, а «хлеб печём до 10:00» читается в связке с активным графиком.
 *
 * На сервере снапшот часов — null: первый байт HTML выходит без отметки и без
 * прогресса, поэтому гидрация не мигает, а new Date() внутри клиентского
 * рендера Next не считается нестабильным значением prerender.
 * ══════════════════════════════════════════════════════════════════════════
 */

import { Check } from "lucide-react";
import { motion } from "framer-motion";
import { Reveal } from "@/components/motion/Reveal";
import { Icon } from "@/components/ui/Icon";
import { SectionHeading } from "@/components/ui/SectionHeading";
import { StatusNowOpen } from "@/components/ui/StatusNowOpen";
import { BAKERY, MORNING_TIMELINE, SECTION_COPY, SECTION_IDS } from "@/data/teremok";
import { useNowStatus } from "@/lib/hooks/useNowStatus";
import { clamp, cn, timeToMinutes, toPercent } from "@/lib/utils";

const COPY = SECTION_COPY.morning;

/** Границы шкалы: первый и последний шаг дня в минутах от полуночи. */
const FIRST_MINUTES = timeToMinutes(MORNING_TIMELINE[0]?.time ?? "04:00") ?? 240;
const LAST_MINUTES =
  timeToMinutes(MORNING_TIMELINE[MORNING_TIMELINE.length - 1]?.time ?? "11:00") ?? 660;
const SPAN = Math.max(LAST_MINUTES - FIRST_MINUTES, 1);

/** Экран утра пекарни: шаги дня + живая отметка текущего момента. */
export function MorningTimeline() {
  const status = useNowStatus(BAKERY.seasons, BAKERY.timezone);

  /* Статус может быть null до первой сверки с клиентом: тогда шкала пустая. */
  const nowMinutes = status ? (timeToMinutes(status.clock) ?? null) : null;
  const progress = nowMinutes === null ? 0 : clamp((nowMinutes - FIRST_MINUTES) / SPAN, 0, 1);

  /* Активный шаг — последний наступивший; до 04:00 наступивших нет вовсе (-1). */
  const activeIndex =
    nowMinutes === null
      ? -1
      : MORNING_TIMELINE.reduce(
          (current, step, index) =>
            (timeToMinutes(step.time) ?? 0) <= nowMinutes ? index : current,
          -1,
        );

  /* Подпись текущей фазы: до открытия и после закрытия — «пекарня закрыта». */
  const phaseLabel =
    nowMinutes === null
      ? null
      : nowMinutes < FIRST_MINUTES || !status?.isOpen
        ? COPY.beforeCloseLabel
        : COPY.liveLabel;

  return (
    <section
      id={SECTION_IDS.morning}
      className="relative border-t border-[color-mix(in_oklab,var(--wm-ink)_8%,transparent)] py-20 sm:py-24 lg:py-32"
    >
      <div className="mx-auto grid w-full max-w-[1480px] gap-14 px-4 sm:px-6 lg:grid-cols-[minmax(0,0.9fr)_minmax(0,1.1fr)] lg:gap-16 lg:px-10">
        <div className="lg:sticky lg:top-[calc(var(--header-height)+2.5rem)] lg:self-start">
          <Reveal from="up" className="flex flex-col gap-8">
            <SectionHeading
              kicker={COPY.kicker}
              kickerIndex={COPY.index}
              title={COPY.title}
              description={COPY.description}
            />

            <div className="flex flex-col gap-5">
              <StatusNowOpen showClock size="md" />

              {/* Живая шкала дня: полоса заполнена до текущего момента. */}
              <div
                className="flex flex-col gap-3 rounded-[1.4rem] border border-[color-mix(in_oklab,var(--wm-ink)_10%,transparent)] p-5"
                aria-label={COPY.clockLabel}
              >
                <div className="flex items-baseline justify-between gap-4">
                  <span className="text-[0.62rem] tracking-[0.24em] text-[var(--wm-muted)] uppercase">
                    {COPY.clockLabel}
                  </span>
                  <span className="num text-2xl font-semibold text-[var(--wm-accent)]">
                    {status?.clock ?? "--:--"}
                  </span>
                </div>

                <span className="relative block h-2 overflow-hidden rounded-full bg-[color-mix(in_oklab,var(--wm-ink)_10%,transparent)]">
                  <motion.span
                    aria-hidden="true"
                    initial={{ width: 0 }}
                    animate={{ width: toPercent(progress) }}
                    transition={{ duration: 1.1, ease: [0.16, 1, 0.3, 1] }}
                    className="absolute inset-y-0 left-0 rounded-full bg-gradient-to-r from-[var(--wm-accent-2)] via-[var(--wm-accent)] to-[var(--wm-accent)]"
                  />
                </span>

                <span className="flex flex-wrap items-center gap-x-4 gap-y-1 text-xs text-[var(--wm-muted)]">
                  <span className="num">{MORNING_TIMELINE[0]?.time}</span>
                  <span className="flex-1 border-t border-dashed border-[color-mix(in_oklab,var(--wm-ink)_18%,transparent)]" />
                  <span className="num">{MORNING_TIMELINE[MORNING_TIMELINE.length - 1]?.time}</span>
                </span>

                {phaseLabel ? (
                  <span className="text-sm leading-snug text-[var(--wm-ink)]">{phaseLabel}</span>
                ) : null}

                {/* Какой режим действует сегодня: вечерние часы закрытия
                    читают именно по нему, а не по привычке «закрываемся в семь». */}
                {status ? (
                  <span className="text-xs leading-snug text-[var(--wm-muted)]">
                    {COPY.seasonLabel}:{" "}
                    <span className="text-[var(--wm-ink)]">{status.seasonTitle}</span> ·{" "}
                    <span className="num">{status.seasonPeriod}</span>
                  </span>
                ) : null}
              </div>

              {/* Условные обозначения: наступивший, пройденный и будущий шаг. */}
              <ul className="flex flex-col gap-2 text-xs text-[var(--wm-muted)]">
                <li className="flex items-center gap-2.5">
                  <span className="size-2.5 rounded-full bg-[var(--wm-accent)]" />
                  {COPY.liveLabel}
                </li>
                <li className="flex items-center gap-2.5">
                  <span className="size-2.5 rounded-full bg-[color-mix(in_oklab,var(--wm-accent)_35%,transparent)]" />
                  {COPY.beforeLabel}
                </li>
                <li className="flex items-center gap-2.5">
                  <span className="size-2.5 rounded-full border border-[color-mix(in_oklab,var(--wm-ink)_22%,transparent)]" />
                  {COPY.afterLabel}
                </li>
              </ul>
            </div>
          </Reveal>
        </div>

        <div className="relative">
          {/* Рельса таймлайна и живая отметка текущего момента на ней. */}
          <span
            aria-hidden="true"
            className="absolute top-4 bottom-4 left-[27px] w-px bg-[color-mix(in_oklab,var(--wm-ink)_12%,transparent)] sm:left-[31px]"
          />
          {nowMinutes !== null ? (
            <motion.span
              aria-hidden="true"
              initial={{ top: "0%" }}
              animate={{ top: toPercent(progress) }}
              transition={{ duration: 1.2, ease: [0.16, 1, 0.3, 1] }}
              className="absolute left-[22px] z-10 size-3 -translate-y-1/2 rounded-full bg-[var(--wm-accent)] shadow-[0_0_0_6px_var(--wm-accent-soft)] sm:left-[26px]"
            />
          ) : null}

          <ol className="flex flex-col gap-5">
            {MORNING_TIMELINE.map((step, index) => {
              const isDone = index < activeIndex;
              const isNow = index === activeIndex;

              return (
                <Reveal
                  key={step.time}
                  as="li"
                  from="up"
                  delay={index * 0.04}
                  amount={0.2}
                  className="relative pl-[4.5rem] sm:pl-[5.25rem]"
                >
                  <span
                    className={cn(
                      "absolute top-0 left-0 flex size-14 items-center justify-center rounded-2xl border transition-colors duration-500 sm:size-16",
                      isNow
                        ? "border-[var(--wm-accent)] bg-[var(--wm-accent-soft)] text-[var(--wm-accent)]"
                        : isDone
                          ? "border-[color-mix(in_oklab,var(--wm-accent)_35%,transparent)] text-[var(--wm-accent)]"
                          : "border-[color-mix(in_oklab,var(--wm-ink)_12%,transparent)] text-[var(--wm-muted)]",
                    )}
                  >
                    {isDone ? (
                      <Check className="size-5" strokeWidth={1.8} aria-hidden="true" />
                    ) : (
                      <Icon name={step.icon} className="size-6 sm:size-7" />
                    )}
                  </span>

                  <div
                    className={cn(
                      "flex flex-col gap-2.5 rounded-[1.3rem] border p-5 transition-colors duration-500",
                      isNow
                        ? "border-[color-mix(in_oklab,var(--wm-accent)_55%,transparent)] bg-[color-mix(in_oklab,var(--wm-accent)_8%,transparent)]"
                        : "border-[color-mix(in_oklab,var(--wm-ink)_8%,transparent)] hover:border-[color-mix(in_oklab,var(--wm-accent)_30%,transparent)]",
                    )}
                  >
                    <div className="flex flex-wrap items-center gap-3">
                      <span className="num text-lg font-semibold text-[var(--wm-accent)]">
                        {step.time}
                      </span>
                      {step.meta ? (
                        <span className="rounded-full border border-[color-mix(in_oklab,var(--wm-ink)_12%,transparent)] px-2.5 py-1 text-[0.62rem] tracking-[0.18em] text-[var(--wm-muted)] uppercase">
                          {step.meta}
                        </span>
                      ) : null}
                      {isNow ? (
                        <span className="flex items-center gap-1.5 text-[0.62rem] tracking-[0.2em] text-[var(--wm-accent)] uppercase">
                          <span className="animate-blink size-1.5 rounded-full bg-[var(--wm-accent)]" />
                          {COPY.liveLabel}
                        </span>
                      ) : null}
                    </div>

                    <h3 className="min-w-0 break-words hyphens-auto text-lg leading-snug font-semibold text-[var(--wm-ink)]">
                      {step.title}
                    </h3>
                    <p className="text-[0.95rem] leading-relaxed text-[var(--wm-muted)]">
                      {step.text}
                    </p>
                  </div>
                </Reveal>
              );
            })}
          </ol>
        </div>
      </div>
    </section>
  );
}
