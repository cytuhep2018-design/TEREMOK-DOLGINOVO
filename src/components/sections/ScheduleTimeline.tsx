"use client";

/**
 * ══════════════════════════════════════════════════════════════════════════
 * SCHEDULE TIMELINE — сутки как шкала, шесть графиков на одной линейке
 * ══════════════════════════════════════════════════════════════════════════
 * Ширина полосы = доля суток, посчитанная dayBar() и переведённая в проценты,
 * поэтому таймлайн не зависит от ширины колонки и не врёт о длине дня. Ночная
 * смена бара «перелистывается» через полночь: основной отрезок дотянут до края
 * шкалы, хвост после полуночи нарисован отдельным штрихом.
 *
 * Текущая минута и «сегодня» приходят из внешнего состояния (useNowStatus,
 * useTodayIso): на сервере их нет, поэтому серверный HTML и первый клиентский
 * кадр совпадают, а линия времени дорисовывается после сверки.
 * ══════════════════════════════════════════════════════════════════════════
 */

import { motion, useReducedMotion } from "framer-motion";
import { useScrollTo } from "@/components/motion/LenisProvider";
import { GlassPanel } from "@/components/ui/GlassPanel";
import { Icon } from "@/components/ui/Icon";
import { StatusNowOpen } from "@/components/ui/StatusNowOpen";
import { COMPLEX, DIRECTIONS, SECTION_COPY, TIMELINE_TICKS } from "@/data/teremok";
import { useNowStatus } from "@/lib/hooks/useNowStatus";
import { useTodayIso } from "@/lib/hooks/useTodayIso";
import {
  cn,
  dayBar,
  hoursText,
  isoDayIndex,
  timeToMinutes,
  toPercent,
} from "@/lib/utils";
import type { IconName, Schedule, ScheduleEntry } from "@/types/teremok";

const MINUTES_IN_DAY = 1440;

/** Та же экспонента, что и в остальных экранах: полосы вырастают и замирают. */
const EASE_OUT_EXPO: [number, number, number, number] = [0.16, 1, 0.3, 1];

/** Строка таймлайна: мир или комплекс целиком. */
interface ScheduleRow {
  id: string;
  name: string;
  icon: IconName;
  accent: string;
  schedule: Schedule;
  /** У миров есть своя карточка — название ведёт к ней. */
  anchor?: string;
}

/**
 * Строки собираются один раз при загрузке модуля: здесь нет ни Date, ни
 * случайных значений, поэтому рендер остаётся предсказуемым.
 */
const SCHEDULE_ROWS: ScheduleRow[] = [
  {
    id: "complex",
    name: SECTION_COPY.location.scheduleComplexRow,
    icon: "store",
    accent: "var(--color-brand-400)",
    schedule: COMPLEX.schedule,
  },
  ...DIRECTIONS.map((direction) => ({
    id: direction.id,
    name: direction.shortName,
    icon: direction.icon,
    accent: direction.palette.accent,
    schedule: direction.schedule,
    anchor: direction.anchor,
  })),
];

/** Риски шкалы: 00:00, 06:00, 12:00, 18:00, 24:00 → доли ширины шкалы. */
const TICK_POSITIONS = TIMELINE_TICKS.map(
  (_, index) => index / (TIMELINE_TICKS.length - 1),
);

/** Шестичасовая сетка прямо на дорожке — без десятков лишних узлов. */
const GRID_BACKGROUND =
  "repeating-linear-gradient(90deg, transparent calc(25% - 1px), color-mix(in oklab, var(--wm-ink) 9%, transparent) 25%)";

interface ScheduleTimelineProps {
  className?: string;
}

/**
 * Таблица графиков: полоса на сутки для каждого мира + строка комплекса,
 * подсветка сегодняшнего дня и вертикальная метка текущей минуты.
 */
export function ScheduleTimeline({ className }: ScheduleTimelineProps) {
  const meta = SECTION_COPY.location;
  const reducedMotion = useReducedMotion() ?? false;
  const { scrollToId } = useScrollTo();

  /* Часы комплекса задают шкалу времени: все миры живут в одной таймзоне. */
  const complexStatus = useNowStatus(COMPLEX.schedule, COMPLEX.timezone);
  const isoToday = useTodayIso(COMPLEX.timezone);
  const dayIndex = isoDayIndex(isoToday);
  const nowMinutes = timeToMinutes(complexStatus?.clock ?? null);
  const nowLeft = nowMinutes === null ? null : toPercent(nowMinutes / MINUTES_IN_DAY);

  return (
    <GlassPanel
      flat
      radius="2xl"
      className={cn("flex flex-col gap-4 p-5 sm:p-6", className)}
    >
      <div className="flex flex-wrap items-start justify-between gap-3">
        <span className="flex items-center gap-2.5 text-[0.64rem] font-semibold tracking-[0.24em] text-[var(--wm-muted)] uppercase">
          <Icon name="clock" className="size-4 text-[var(--wm-accent)]" />
          {meta.scheduleLabel}
        </span>
        <StatusNowOpen size="sm" showClock />
      </div>

      <p className="text-[0.68rem] leading-relaxed text-[var(--wm-muted)]">{meta.scheduleHint}</p>

      {/* Риски шкалы: 00:00, 03:00, … 21:00 — по ним ровняются все полосы. */}
      <div className="relative h-4 pl-[5.75rem] pr-[8.5rem]">
        {TIMELINE_TICKS.map((label, index) => (
          <span
            key={label}
            style={{ left: toPercent(TICK_POSITIONS[index] ?? 0) }}
            className={cn(
              "num absolute top-0 text-[0.6rem] tracking-[0.12em] text-[var(--wm-muted)]",
              index === 0
                ? "translate-x-0"
                : index === TIMELINE_TICKS.length - 1
                  ? "-translate-x-full"
                  : "-translate-x-1/2",
            )}
          >
            {label}
          </span>
        ))}
      </div>

      <ul className="flex flex-col">
        {SCHEDULE_ROWS.map((row) => (
          <li
            key={row.id}
            className="border-t border-[color-mix(in_oklab,var(--wm-ink)_8%,transparent)] py-3.5 first:border-t-0 first:pt-0"
          >
            <div className="mb-2.5 flex flex-wrap items-center gap-2.5">
              <span className="flex" style={{ color: row.accent }}>
                <Icon name={row.icon} className="size-4" />
              </span>
              {row.anchor ? (
                <button
                  type="button"
                  onClick={() => scrollToId(row.anchor ?? "")}
                  className="text-sm font-semibold whitespace-nowrap text-[var(--wm-ink)] transition-colors hover:text-[var(--wm-accent)]"
                >
                  {row.name}
                </button>
              ) : (
                <span className="text-sm font-semibold whitespace-nowrap text-[var(--wm-ink)]">
                  {row.name}
                </span>
              )}
              <StatusNowOpen schedule={row.schedule} size="sm" className="ml-auto" />
            </div>

            <div className="flex flex-col gap-1.5">
              {row.schedule.entries.map((entry, index) => (
                <EntryTrack
                  key={`${row.id}-${index}`}
                  entry={entry}
                  accent={row.accent}
                  isToday={dayIndex !== null && entry.days.includes(dayIndex)}
                  nowLeft={nowLeft}
                  reducedMotion={reducedMotion}
                  nightLabel={meta.nightLabel}
                />
              ))}
            </div>
          </li>
        ))}
      </ul>

      <div
        aria-label={meta.legendAriaLabel}
        className="flex flex-wrap items-center gap-x-5 gap-y-2 border-t border-[color-mix(in_oklab,var(--wm-ink)_8%,transparent)] pt-4 text-[0.66rem] leading-relaxed text-[var(--wm-muted)]"
      >
        <span className="flex items-center gap-2">
          <span className="h-2 w-7 rounded-full bg-[var(--wm-accent)]" />
          {meta.todayLabel}
        </span>
        <span className="flex items-center gap-2">
          <span className="h-2 w-7 rounded-full bg-[repeating-linear-gradient(90deg,var(--wm-ink)_0_3px,transparent_3px_6px)] opacity-45" />
          {meta.nightLabel}
        </span>
      </div>
    </GlassPanel>
  );
}

interface EntryTrackProps {
  entry: ScheduleEntry;
  accent: string;
  isToday: boolean;
  nowLeft: string | null;
  reducedMotion: boolean;
  nightLabel: string;
}

/**
 * Одна дорожка графика: слева подпись дней, по центру полоса на сутки,
 * справа точное время. Ночная смена дотянута до края шкалы, а её хвост
 * после полуночи отмечен штриховкой в начале шкалы.
 */
function EntryTrack({
  entry,
  accent,
  isToday,
  nowLeft,
  reducedMotion,
  nightLabel,
}: EntryTrackProps) {
  const bar = dayBar(entry);

  if (!bar) {
    return (
      <div className="flex items-center gap-3">
        <span className="w-[5rem] shrink-0 text-[0.66rem] font-medium tracking-[0.08em] text-[var(--wm-muted)] uppercase">
          {entry.label}
        </span>
        <span className="flex-1 text-[0.68rem] text-[var(--wm-muted)]">выходной</span>
        <span className="num w-[8.5rem] shrink-0 text-right text-[0.7rem] text-[var(--wm-muted)]">
          —
        </span>
      </div>
    );
  }

  return (
    <div className="flex items-center gap-3">
      <span
        className={cn(
          "w-[5rem] shrink-0 text-[0.66rem] font-medium tracking-[0.08em] uppercase",
          isToday ? "text-[var(--wm-ink)]" : "text-[var(--wm-muted)]",
        )}
      >
        {entry.label}
      </span>

      <div
        style={{ backgroundImage: GRID_BACKGROUND }}
        className="relative h-4 flex-1 overflow-hidden rounded-full bg-[color-mix(in_oklab,var(--wm-ink)_5%,transparent)]"
      >
        <motion.span
          initial={reducedMotion ? undefined : { scaleX: 0 }}
          whileInView={reducedMotion ? undefined : { scaleX: 1 }}
          viewport={{ once: true, amount: 0.6 }}
          transition={{ duration: 0.9, ease: EASE_OUT_EXPO }}
          style={{
            left: toPercent(bar.start),
            right: bar.late ? 0 : undefined,
            width: bar.late ? undefined : toPercent(bar.width),
            background: `linear-gradient(90deg, ${accent}, color-mix(in oklab, ${accent} 45%, transparent))`,
          }}
          className={cn(
            "absolute inset-y-[3px] origin-left rounded-full",
            isToday && "shadow-[0_0_18px_color-mix(in_oklab,var(--wm-accent)_35%,transparent)]",
          )}
        />

        {bar.late && bar.tail > 0 ? (
          <span
            style={{ width: toPercent(bar.tail), backgroundColor: accent }}
            className="absolute inset-y-[3px] left-0 rounded-l-full opacity-70 [background-image:repeating-linear-gradient(90deg,transparent_0,transparent_3px,rgba(0,0,0,0.4)_3px,rgba(0,0,0,0.4)_5px)]"
          />
        ) : null}

        {isToday && nowLeft ? (
          <span style={{ left: nowLeft }} className="absolute inset-y-0 w-px bg-[var(--wm-ink)]">
            <span className="absolute -top-px left-1/2 size-1.5 -translate-x-1/2 rounded-full bg-[var(--wm-ink)]" />
          </span>
        ) : null}
      </div>

      <span className="num w-[8.5rem] shrink-0 text-right text-[0.7rem] whitespace-nowrap text-[var(--wm-muted)]">
        {hoursText(entry)}
        {bar.late ? (
          <span className="ml-1.5 text-[0.58rem] tracking-[0.1em] text-[var(--wm-accent)] uppercase">
            {nightLabel}
          </span>
        ) : null}
      </span>
    </div>
  );
}

