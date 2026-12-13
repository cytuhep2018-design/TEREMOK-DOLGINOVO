"use client";

/**
 * ══════════════════════════════════════════════════════════════════════════
 * ЛОКАЦИЯ — адрес, координаты, график и телефоны пекарни
 * ══════════════════════════════════════════════════════════════════════════
 * Здесь всё, чтобы доехать и позвонить: адрес с фактическими реквизитами,
 * GPS-координаты и Plus Code (копируются в буфер одним нажатием), короткие
 * ссылки на карточку в Яндекс.Картах и Google Maps, график работы в виде
 * семи суточных полос с отметкой «сейчас», переключатель сезонных режимов,
 * телефоны и четыре кнопки заявки.
 *
 * Сегодняшний день, текущая минута и активный сезон приходят из внешнего
 * стора часов (useNowStatus): на сервере снапшот null, поэтому полоски
 * рисуют по первому сезону списка и без подсветки, а отметка появляется после
 * гидрации — расхождения HTML нет.
 * ══════════════════════════════════════════════════════════════════════════
 */

import { useState } from "react";
import Image from "next/image";
import { motion } from "framer-motion";
import { Navigation } from "lucide-react";
import { MagneticButton } from "@/components/motion/MagneticButton";
import { Parallax } from "@/components/motion/Parallax";
import { Reveal } from "@/components/motion/Reveal";
import { GeoCopy } from "@/components/sections/GeoCopy";
import { useOrder } from "@/components/sections/OrderModal";
import { GlassPanel } from "@/components/ui/GlassPanel";
import { Icon } from "@/components/ui/Icon";
import { PhoneLink } from "@/components/ui/PhoneLink";
import { SectionHeading } from "@/components/ui/SectionHeading";
import { StatusNowOpen } from "@/components/ui/StatusNowOpen";
import {
  BAKERY,
  DEFAULT_SEASON_ID,
  ORDER_OPTION_BY_ID,
  SECTION_COPY,
  SECTION_IDS,
  SEASON_BY_ID,
  SEASON_IDS,
} from "@/data/teremok";
import { useNowStatus } from "@/lib/hooks/useNowStatus";
import {
  WEEKDAYS_SHORT,
  clamp,
  cn,
  dayBar,
  hoursText,
  otherSeason,
  scheduleSummary,
  timeToMinutes,
  toPercent,
} from "@/lib/utils";
import type { Schedule, ScheduleEntry, SeasonId } from "@/types/teremok";

const COPY = SECTION_COPY.location;

/** Строка графика для конкретного дня недели: строки объединяют будни. */
function entryForDay(schedule: Schedule, dayIndex: number): ScheduleEntry | null {
  return schedule.entries.find((entry) => entry.days.includes(dayIndex)) ?? null;
}

/** Экран локации: адрес, координаты, маршруты, график и телефоны. */
export function Location() {
  const [pickedSeasonId, setPickedSeasonId] = useState<SeasonId | null>(null);
  const status = useNowStatus(BAKERY.seasons, BAKERY.timezone);
  const { open } = useOrder();

  /*
   * Сезон на экране: выбранный вручную, иначе активный по часам, иначе первый
   * из списка. Третий случай совпадает с серверным рендером — сервер не знает
   * месяца, поэтому HTML и первый клиентский рендер рисуют один и тот же
   * график, и гидрация не мигает.
   */
  const seasonId: SeasonId = pickedSeasonId ?? status?.seasonId ?? DEFAULT_SEASON_ID;
  const season = SEASON_BY_ID[seasonId];

  /* Второй режим: его показывают отдельной карточкой, чтобы сравнить полосы. */
  const silentSeason = otherSeason(BAKERY.seasons, seasonId);

  /* Кнопка «по календарю» нужна, только когда график смотрят вручную. */
  const isSeasonAuto = pickedSeasonId === null || pickedSeasonId === status?.seasonId;

  /* Доля суток, прошедшая к текущему моменту: по ней бегут отметки «сегодня». */
  const nowFraction = status
    ? clamp((timeToMinutes(status.clock) ?? 0) / 1440, 0, 1)
    : null;

  return (
    <section
      id={SECTION_IDS.location}
      className="relative border-t border-[color-mix(in_oklab,var(--wm-ink)_8%,transparent)] py-20 sm:py-24 lg:py-32"
    >
      <div className="mx-auto grid w-full max-w-[1480px] gap-12 px-4 sm:px-6 lg:grid-cols-[minmax(0,1fr)_minmax(0,1fr)] lg:gap-14 lg:px-10">
        <div className="flex flex-col gap-10">
          <Reveal from="up">
            <SectionHeading
              kicker={COPY.kicker}
              kickerIndex={COPY.index}
              title={COPY.title}
              description={COPY.description}
            />
          </Reveal>

          <Reveal from="up" delay={0.06}>
            <GlassPanel radius="2xl" glowEdge className="flex flex-col gap-6 p-6 sm:p-7">
              <div className="flex items-start gap-4">
                <span className="mt-0.5 flex size-11 shrink-0 items-center justify-center rounded-2xl bg-[var(--wm-accent-soft)] text-[var(--wm-accent)]">
                  <Icon name="map-pin" className="size-5" />
                </span>
                <span className="flex min-w-0 flex-col gap-2">
                  <span className="text-[0.62rem] tracking-[0.24em] text-[var(--wm-muted)] uppercase">
                    {COPY.addressLabel}
                  </span>
                  <span className="text-[1.05rem] leading-snug font-semibold text-[var(--wm-ink)]">
                    {BAKERY.actualAddress}
                  </span>
                  <span className="text-sm leading-relaxed text-[var(--wm-muted)]">
                    {COPY.addressHint}
                  </span>
                </span>
              </div>

              {/* Координаты, Plus Code и часовой пояс копируются в буфер. */}
              <div className="flex flex-col gap-3">
                <GeoCopy
                  label={COPY.geoLabel}
                  value={BAKERY.geo.value}
                  hint={COPY.geoHint}
                  icon="map-pin"
                />
                <div className="grid gap-3 sm:grid-cols-2">
                  <GeoCopy
                    label={COPY.plusCodeLabel}
                    value={BAKERY.geo.plusCode}
                    hint={COPY.plusCodeHint}
                    icon="navigation"
                  />
                  <GeoCopy
                    label={COPY.timezoneLabel}
                    value={`${BAKERY.timezone} · UTC+3`}
                    hint={COPY.timezoneHint}
                    icon="clock"
                  />
                </div>
              </div>

              <div className="flex flex-col gap-4 border-t border-[color-mix(in_oklab,var(--wm-ink)_10%,transparent)] pt-5">
                <span className="flex flex-col gap-1">
                  <span className="text-[0.62rem] tracking-[0.24em] text-[var(--wm-muted)] uppercase">
                    {COPY.routeLabel}
                  </span>
                  <span className="text-xs leading-relaxed text-[var(--wm-muted)]">
                    {COPY.routeHint}
                  </span>
                </span>

                <div className="flex flex-wrap gap-3">
                  {BAKERY.routes.map((route) => (
                    <a
                      key={route.provider}
                      href={route.href}
                      target="_blank"
                      rel="noreferrer noopener"
                      className="inline-flex items-center gap-2.5 rounded-full border border-[color-mix(in_oklab,var(--wm-ink)_16%,transparent)] px-4 py-2.5 text-sm text-[var(--wm-ink)] transition-colors hover:border-[var(--wm-accent)] hover:text-[var(--wm-accent)]"
                    >
                      <Navigation className="size-4 text-[var(--wm-accent)]" aria-hidden="true" />
                      {route.label}
                    </a>
                  ))}
                </div>
              </div>
            </GlassPanel>
          </Reveal>

          {/* Реквизиты: кто именно печёт и продаёт выпечку в Долгиново. */}
          <Reveal from="up" delay={0.12}>
            <div className="flex flex-col gap-4 rounded-[1.4rem] border border-[color-mix(in_oklab,var(--wm-ink)_10%,transparent)] p-6">
              <span className="flex flex-col gap-1">
                <span className="text-[0.62rem] tracking-[0.24em] text-[var(--wm-muted)] uppercase">
                  {COPY.legalLabel}
                </span>
                <span className="text-xs leading-relaxed text-[var(--wm-muted)]">
                  {COPY.legalHint}
                </span>
              </span>

              <span className="text-lg leading-snug font-semibold text-[var(--wm-ink)]">
                {BAKERY.legalName}
              </span>

              <span className="flex flex-col gap-1.5 text-sm leading-relaxed text-[var(--wm-muted)]">
                <span>
                  {COPY.legalLegalAddressLabel}:{" "}
                  <span className="text-[var(--wm-ink)]">{BAKERY.legalAddress}</span>
                </span>
                <span>
                  {COPY.legalUnpLabel}:{" "}
                  <span className="text-[var(--wm-ink)]">{BAKERY.unp}</span>
                </span>
                <span>
                  {COPY.legalActualAddressLabel}:{" "}
                  <span className="text-[var(--wm-ink)]">{BAKERY.actualAddress}</span>
                </span>
              </span>
            </div>
          </Reveal>
        </div>

        <div className="flex flex-col gap-8">
          {/* Фасад пекарни: реальный снимок здания на улице Советской. */}
          <Reveal from="up" delay={0.06}>
            <div className="relative aspect-[16/10] overflow-hidden rounded-[1.6rem]">
              <Parallax className="absolute inset-0" y={30}>
                <Image
                  src={BAKERY.facade[0].src}
                  alt={BAKERY.facade[0].alt}
                  width={BAKERY.facade[0].width}
                  height={BAKERY.facade[0].height}
                  sizes="(max-width: 1024px) 92vw, 46vw"
                  className="size-full scale-110 object-cover"
                />
              </Parallax>
              <span
                aria-hidden="true"
                className="pointer-events-none absolute inset-0 bg-gradient-to-t from-night-950/80 via-night-950/10 to-night-950/25"
              />
              {BAKERY.facade[0].caption ? (
                <span className="absolute bottom-4 left-4 rounded-full bg-night-950/72 px-3.5 py-2 text-[0.62rem] tracking-[0.2em] text-[var(--wm-ink)] uppercase backdrop-blur-md">
                  {BAKERY.facade[0].caption}
                </span>
              ) : null}
              <span className="absolute top-4 right-4">
                <StatusNowOpen size="sm" showClock />
              </span>
            </div>
          </Reveal>

          {/* График: семь суточных полос. Сегодняшний день подсвечен, по нему
              бежит отметка текущего момента (часы — внешний стор useNowStatus). */}
          <Reveal from="up" delay={0.1}>
            <GlassPanel radius="2xl" className="flex flex-col gap-5 p-6">
              <span className="flex flex-col gap-1.5">
                <span className="text-[0.62rem] tracking-[0.24em] text-[var(--wm-muted)] uppercase">
                  {COPY.scheduleLabel}
                </span>
                <span className="text-xs leading-relaxed text-[var(--wm-muted)]">
                  {COPY.scheduleHint}
                </span>
              </span>

              {/* Переключатель сезонов: активный по календарю помечен точкой,
                  второй можно посмотреть и сравнить полосы. */}
              <div className="flex flex-col gap-2.5">
                <span className="text-[0.62rem] tracking-[0.24em] text-[var(--wm-muted)] uppercase">
                  {COPY.seasonSwitchLabel}
                </span>

                <div role="group" aria-label={COPY.seasonSwitchLabel} className="flex flex-wrap gap-2">
                  {SEASON_IDS.map((id) => {
                    const item = SEASON_BY_ID[id];
                    const isActive = status?.seasonId === id;
                    const isShown = id === seasonId;

                    return (
                      <button
                        key={id}
                        type="button"
                        aria-pressed={isShown}
                        onClick={() => setPickedSeasonId(id)}
                        title={item.periodLabel}
                        className={cn(
                          "flex min-w-[13rem] flex-1 flex-col gap-1.5 rounded-2xl border p-4 text-left transition-colors duration-300",
                          isShown
                            ? "border-[var(--wm-accent)] bg-[var(--wm-accent-soft)]"
                            : "border-[color-mix(in_oklab,var(--wm-ink)_12%,transparent)] hover:border-[color-mix(in_oklab,var(--wm-accent)_45%,transparent)]",
                        )}
                      >
                        <span className="flex flex-wrap items-center gap-2 text-[0.62rem] tracking-[0.2em] uppercase">
                          <span
                            className={isShown ? "text-[var(--wm-accent)]" : "text-[var(--wm-muted)]"}
                          >
                            {item.chipLabel}
                          </span>
                          {isActive ? (
                            <span className="flex items-center gap-1.5 text-[var(--wm-accent)]">
                              <span className="animate-blink size-1.5 rounded-full bg-[var(--wm-accent)]" />
                              {COPY.seasonNowLabel}
                            </span>
                          ) : null}
                        </span>

                        <span className="text-sm font-semibold text-[var(--wm-ink)]">
                          {item.title}
                        </span>
                        <span className="num text-xs whitespace-nowrap text-[var(--wm-muted)]">
                          {scheduleSummary(item.schedule)}
                        </span>
                      </button>
                    );
                  })}
                </div>

                <span className="text-xs leading-relaxed text-[var(--wm-muted)]">
                  {COPY.seasonSwitchHint}
                </span>

                {!isSeasonAuto ? (
                  <button
                    type="button"
                    onClick={() => setPickedSeasonId(null)}
                    className="inline-flex w-fit items-center gap-2 rounded-full border border-[color-mix(in_oklab,var(--wm-ink)_16%,transparent)] px-4 py-2 text-xs text-[var(--wm-muted)] transition-colors hover:border-[var(--wm-accent)] hover:text-[var(--wm-accent)]"
                  >
                    <Icon name="clock" className="size-4" />
                    {COPY.seasonAutoLabel}
                  </button>
                ) : null}
              </div>

              <ul className="flex flex-col gap-2">
                {WEEKDAYS_SHORT.map((day, dayIndex) => {
                  const entry = entryForDay(season.schedule, dayIndex);
                  const bar = entry ? dayBar(entry) : null;
                  const isToday = status?.dayIndex === dayIndex;

                  return (
                    <li
                      key={day}
                      aria-label={`${day}: ${entry ? hoursText(entry) : COPY.closedLabel}`}
                      className={cn(
                        "grid grid-cols-[3rem_minmax(0,1fr)_auto] items-center gap-3 rounded-xl px-2 py-1.5 transition-colors duration-500",
                        isToday && "bg-[color-mix(in_oklab,var(--wm-accent)_10%,transparent)]",
                      )}
                    >
                      <span
                        className={cn(
                          "text-[0.68rem] tracking-[0.18em] uppercase",
                          isToday ? "text-[var(--wm-accent)]" : "text-[var(--wm-muted)]",
                        )}
                      >
                        {day}
                      </span>

                      {/* Полоса = целые сутки; залита только часть открытия. */}
                      <span className="relative block h-3 overflow-hidden rounded-full bg-[color-mix(in_oklab,var(--wm-ink)_8%,transparent)]">
                        {bar ? (
                          <motion.span
                            initial={{ width: 0, left: toPercent(bar.start) }}
                            animate={{ width: toPercent(bar.width), left: toPercent(bar.start) }}
                            transition={{
                              duration: 0.9,
                              ease: [0.16, 1, 0.3, 1],
                              delay: dayIndex * 0.05,
                            }}
                            className={cn(
                              "absolute inset-y-0 rounded-full",
                              isToday
                                ? "bg-gradient-to-r from-[var(--wm-accent-2)] to-[var(--wm-accent)]"
                                : "bg-[color-mix(in_oklab,var(--wm-accent)_55%,transparent)]",
                            )}
                          />
                        ) : null}

                        {isToday && nowFraction !== null ? (
                          <motion.span
                            aria-hidden="true"
                            initial={{ left: 0 }}
                            animate={{ left: toPercent(nowFraction) }}
                            transition={{ duration: 0.9, ease: [0.16, 1, 0.3, 1] }}
                            className="absolute inset-y-[-3px] w-0.5 rounded-full bg-[var(--wm-ink)]"
                          />
                        ) : null}
                      </span>

                      <span className="num text-xs whitespace-nowrap text-[var(--wm-muted)]">
                        {entry ? hoursText(entry) : COPY.closedLabel}
                      </span>
                    </li>
                  );
                })}
              </ul>

              {/* Ось суток: каждая полоса — это целые сутки от 00:00 до 24:00. */}
              <span
                aria-hidden="true"
                className="flex items-center justify-between pl-[3.75rem] text-[0.6rem] tracking-[0.18em] text-[var(--wm-muted)] uppercase"
              >
                {COPY.axisLabel.map((tick) => (
                  <span key={tick} className="num">
                    {tick}
                  </span>
                ))}
              </span>

              <span
                aria-label={COPY.legendAriaLabel}
                className="flex flex-wrap items-center gap-x-5 gap-y-2 text-xs text-[var(--wm-muted)]"
              >
                <span className="flex items-center gap-2">
                  <span className="h-3 w-8 rounded-full bg-gradient-to-r from-[var(--wm-accent-2)] to-[var(--wm-accent)]" />
                  {COPY.todayLabel}
                </span>
                <span className="flex items-center gap-2">
                  <span className="h-3 w-8 rounded-full bg-[color-mix(in_oklab,var(--wm-accent)_55%,transparent)]" />
                  {season.schedule.headline}
                </span>
                <span className="flex items-center gap-2">
                  <span className="h-3 w-8 rounded-full bg-[color-mix(in_oklab,var(--wm-ink)_8%,transparent)]" />
                  {COPY.closedLabel}
                </span>
              </span>

              <StatusNowOpen size="md" showClock showSeason />

              {season.schedule.note ? (
                <p className="text-xs leading-relaxed text-[var(--wm-muted)]">
                  {season.schedule.note}
                </p>
              ) : null}
            </GlassPanel>
          </Reveal>

          {/* Второй сезон: как витрина работает вне показанного периода —
              полосы сравнивают по часам, а не по памяти о прошлом годе. */}
          {silentSeason ? (
            <Reveal from="up" delay={0.14}>
              <div className="flex flex-col gap-4 rounded-[1.4rem] border border-dashed border-[color-mix(in_oklab,var(--wm-ink)_16%,transparent)] p-6">
                <span className="flex flex-col gap-1.5">
                  <span className="text-[0.62rem] tracking-[0.24em] text-[var(--wm-muted)] uppercase">
                    {COPY.otherSeasonTitle} · {silentSeason.chipLabel} · {silentSeason.periodLabel}
                  </span>
                  <span className="text-xs leading-relaxed text-[var(--wm-muted)]">
                    {COPY.otherSeasonHint}
                  </span>
                </span>

                <div className="flex flex-col gap-1.5 text-sm text-[var(--wm-muted)]">
                  {silentSeason.schedule.entries.map((entry) => (
                    <span key={entry.label} className="flex justify-between gap-4">
                      <span>{entry.label}</span>
                      <span className="num">{hoursText(entry)}</span>
                    </span>
                  ))}
                </div>

                <p className="text-xs leading-relaxed text-[var(--wm-muted)]">
                  {silentSeason.schedule.note}
                </p>

                <button
                  type="button"
                  onClick={() => setPickedSeasonId(silentSeason.id)}
                  className="inline-flex w-fit items-center gap-2 rounded-full border border-[color-mix(in_oklab,var(--wm-ink)_16%,transparent)] px-4 py-2 text-xs text-[var(--wm-muted)] transition-colors hover:border-[var(--wm-accent)] hover:text-[var(--wm-accent)]"
                >
                  <Icon name="sparkles" className="size-4" />
                  {COPY.otherSeasonCta}
                </button>
              </div>
            </Reveal>
          ) : null}

          {/* Телефоны: три канала связи, звонок и копирование номера. */}
          <Reveal from="up" delay={0.14}>
            <div className="flex flex-col gap-4 rounded-[1.4rem] border border-[color-mix(in_oklab,var(--wm-ink)_10%,transparent)] p-6">
              <span className="flex flex-col gap-1.5">
                <span className="text-[0.62rem] tracking-[0.24em] text-[var(--wm-muted)] uppercase">
                  {COPY.contactsLabel}
                </span>
                <span className="text-xs leading-relaxed text-[var(--wm-muted)]">
                  {COPY.contactsHint}
                </span>
              </span>

              <div className="flex flex-col">
                {BAKERY.phones.map((channel) => (
                  <PhoneLink key={channel.id} channel={channel} />
                ))}
              </div>
            </div>
          </Reveal>

          {/* Заявка: четыре сценария из формы — торты, караваи, партии, вопрос. */}
          <Reveal from="up" delay={0.18}>
            <GlassPanel radius="2xl" glowEdge className="flex flex-col gap-5 p-6">
              <span className="flex items-center gap-3">
                <Icon name="cake-slice" className="size-5 text-[var(--wm-accent)]" />
                <span className="text-[0.62rem] tracking-[0.24em] text-[var(--wm-muted)] uppercase">
                  {COPY.bookingLabel}
                </span>
              </span>

              <p className="text-sm leading-relaxed text-[var(--wm-muted)]">
                {COPY.bookingText}
              </p>

              <div className="flex flex-wrap gap-3">
                <MagneticButton
                  onClick={() => open("cake")}
                  iconLeft={<Icon name={ORDER_OPTION_BY_ID.cake.icon} className="size-4" />}
                >
                  {COPY.bookingCakeCta}
                </MagneticButton>

                <MagneticButton
                  variant="outline"
                  onClick={() => open("karavai")}
                  iconLeft={<Icon name={ORDER_OPTION_BY_ID.karavai.icon} className="size-4" />}
                >
                  {COPY.bookingKaravaiCta}
                </MagneticButton>

                <MagneticButton
                  variant="outline"
                  onClick={() => open("batch")}
                  iconLeft={<Icon name={ORDER_OPTION_BY_ID.batch.icon} className="size-4" />}
                >
                  {COPY.bookingBatchCta}
                </MagneticButton>

                <MagneticButton
                  variant="ghost"
                  onClick={() => open("question")}
                  iconLeft={<Icon name={ORDER_OPTION_BY_ID.question.icon} className="size-4" />}
                >
                  {COPY.bookingCta}
                </MagneticButton>
              </div>
            </GlassPanel>
          </Reveal>
        </div>
      </div>
    </section>
  );
}
