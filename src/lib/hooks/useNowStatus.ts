"use client";

import { useCallback, useSyncExternalStore } from "react";
import type { Schedule, ScheduleEntry, SeasonId, SeasonSchedule } from "@/types/teremok";
import { WEEKDAYS_LONG, isoMonth, pad2, pickSeason, shiftIsoDate, timeToMinutes } from "@/lib/utils";

/**
 * Живой статус пекарни «открыто / закрыто»: его считают по активному сезону и
 * по местному времени заведения. Часы берут через Intl.DateTimeFormat с timeZone
 * пекарни, поэтому статус одинаковый у гостя из Минска и из Лондона. Месяц для
 * выбора сезона берут из той же зоны, поэтому полночь 1 марта или 1 октября
 * переключает график сразу, без ожидания клиентского рендера.
 */
export interface NowStatus {
  isOpen: boolean;
  /** Короткая подпись для пилюли: «Открыто до 20:00». */
  label: string;
  /** Развёрнутая строка для aria-label и тултипов. */
  detail: string;
  /** Локальное время комплекса, «HH:MM». */
  clock: string;
  /** Индекс дня недели по таймзоне комплекса: 0 — понедельник. */
  dayIndex: number;
  /** Дата комплекса в ISO-формате «ГГГГ-ММ-ДД»: по ней сверяют сезон «завтра». */
  iso: string;
  /** id сезона, по которому посчитан этот статус. */
  seasonId: SeasonId;
  /** Название активного режима: «Осенне-зимний режим». */
  seasonTitle: string;
  /** Подпись периода активного режима: «1 октября – 28 февраля». */
  seasonPeriod: string;
}

const WEEKDAY_INDEX: Record<string, number> = {
  Mon: 0,
  Tue: 1,
  Wed: 2,
  Thu: 3,
  Fri: 4,
  Sat: 5,
  Sun: 6,
};

/** Текущие «локальные» для комплекса день, минуты, часы и ISO-дата. */
function readZonedClock(timeZone: string): {
  dayIndex: number;
  minutes: number;
  clock: string;
  iso: string;
} {
  const parts = new Intl.DateTimeFormat("en-GB", {
    timeZone,
    calendar: "gregory",
    weekday: "short",
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
    hour: "2-digit",
    minute: "2-digit",
    hour12: false,
  }).formatToParts(new Date());

  const read = (type: Intl.DateTimeFormatPartTypes): string =>
    parts.find((part) => part.type === type)?.value ?? "";

  const dayIndex = WEEKDAY_INDEX[read("weekday")] ?? 0;
  const hour = (Number.parseInt(read("hour"), 10) || 0) % 24;
  const minute = Number.parseInt(read("minute"), 10) || 0;

  /* Дата той же зоны, что и часы: день недели и сезон не должны разъехаться. */
  const iso = `${read("year")}-${read("month")}-${read("day")}`;

  return {
    dayIndex,
    minutes: hour * 60 + minute,
    clock: `${pad2(hour)}:${pad2(minute)}`,
    iso,
  };
}

function entryFor(schedule: Schedule, dayIndex: number): ScheduleEntry | null {
  return schedule.entries.find((entry) => entry.days.includes(dayIndex)) ?? null;
}

/**
 * Активный сезон по ISO-дате комплекса. Первый сезон списка — страховка на
 * случай пустого или криво описанного диапазона: без графиков статус считать
 * не по чему, и это ошибка данных, а не рантайма.
 */
function resolveSeason(seasons: SeasonSchedule[], iso: string): SeasonSchedule {
  const season = pickSeason(seasons, isoMonth(iso));
  if (season) return season;

  const fallback = seasons[0];
  if (!fallback) {
    throw new Error("BAKERY.seasons пуст: статус «Открыто сейчас» считать не по чему");
  }

  return fallback;
}

/** Открыто ли направление в указанный момент минут (с учётом графика за полночь). */
function isOpenAt(entry: ScheduleEntry | null, minutes: number): boolean {
  if (!entry?.open || !entry.close) return false;
  const open = timeToMinutes(entry.open);
  const close = timeToMinutes(entry.close);
  if (open === null || close === null) return false;
  if (close > open) return minutes >= open && minutes < close;
  return minutes >= open || minutes < close;
}

/**
 * Ближайшее открытие: сегодня до открытия или в ближайший рабочий день.
 * Искомый день мог перейти в другой сезон (1 марта, 1 октября), поэтому его
 * часы ищут в сезоне того дня, а не в сегодняшнем.
 */
function nextOpening(
  seasons: SeasonSchedule[],
  iso: string,
  dayIndex: number,
  minutes: number,
): { label: string; detail: string } {
  const todaySeason = resolveSeason(seasons, iso);
  const today = entryFor(todaySeason.schedule, dayIndex);
  const todayOpen = timeToMinutes(today?.open ?? null);

  if (today?.open && todayOpen !== null && minutes < todayOpen) {
    return {
      label: `Откроется в ${today.open}`,
      detail: `Сегодня закроемся в ${today.close ?? "—"}, откроемся в ${today.open}`,
    };
  }

  for (let offset = 1; offset <= 7; offset += 1) {
    const day = (dayIndex + offset) % 7;
    const daySeason = resolveSeason(seasons, shiftIsoDate(iso, offset));
    const entry = entryFor(daySeason.schedule, day);
    if (!entry?.open) continue;

    const when = offset === 1 ? "завтра" : `в ${WEEKDAYS_LONG[day]}`;
    /* Если день уже другого сезона — честно говорим, каким графиком он живёт. */
    const crossed = daySeason.id === todaySeason.id ? "" : ` — ${daySeason.title.toLowerCase()}`;

    return {
      label: `Откроемся ${when} в ${entry.open}`,
      detail: `${when} в ${entry.open}${crossed}`,
    };
  }

  return { label: "Уточните часы по телефону", detail: "График по запросу" };
}

function computeStatus(seasons: SeasonSchedule[], timeZone: string): NowStatus {
  const { dayIndex, minutes, clock, iso } = readZonedClock(timeZone);
  const season = resolveSeason(seasons, iso);
  const today = entryFor(season.schedule, dayIndex);

  /*
   * Часы и подписи сезона не меняются ни при какой ветке, поэтому собираем их
   * один раз и подмешиваем в каждый возврат.
   */
  const clockState = {
    clock,
    dayIndex,
    iso,
    seasonId: season.id,
    seasonTitle: season.title,
    seasonPeriod: season.periodLabel,
  };

  /*
   * Ночной хвост вчерашнего графика: вчера ищем в его собственном сезоне —
   * 1 марта в 00:30 вечер зимнего режима ещё доигрывает.
   */
  const yesterdaySeason = resolveSeason(seasons, shiftIsoDate(iso, -1));
  const yesterday = entryFor(yesterdaySeason.schedule, (dayIndex + 6) % 7);

  if (yesterday?.open && yesterday.close) {
    const open = timeToMinutes(yesterday.open);
    const close = timeToMinutes(yesterday.close);
    if (open !== null && close !== null && close < open && minutes < close) {
      return {
        ...clockState,
        isOpen: true,
        label: `Открыто до ${yesterday.close}`,
        detail: `Ночная смена: график ${yesterday.label}, закрытие в ${yesterday.close}`,
      };
    }
  }

  if (today && isOpenAt(today, minutes)) {
    return {
      ...clockState,
      isOpen: true,
      label: `Открыто до ${today.close}`,
      detail: `${today.label}: ${today.open} — ${today.close}. Сейчас ${clock}`,
    };
  }

  const closing = nextOpening(seasons, iso, dayIndex, minutes);
  return {
    ...clockState,
    isOpen: false,
    label: closing.label,
    detail: `${closing.detail}. Сейчас ${clock} по времени Долгиново`,
  };
}

/** Кэш снапшота: useSyncExternalStore требует стабильную ссылку на значение. */
interface CachedStatus {
  /** Минута, на которой посчитан статус. */
  minute: number;
  status: NowStatus;
}

const MINUTE_MS = 60_000;
const CACHE_LIMIT = 32;
const snapshotCache = new Map<string, CachedStatus>();

/**
 * Подпись сезонов — чтобы ключ кэша не зависел от ссылки на объект и чтобы
 * смена графика (или состава сезонов) мгновенно сбрасывала устаревший снапшот.
 */
function seasonsSignature(seasons: SeasonSchedule[]): string {
  return seasons
    .map(
      (season) =>
        `${season.id}@${season.schedule.entries
          .map((entry) => `${entry.days.join(",")}@${entry.open ?? "-"}-${entry.close ?? "-"}`)
          .join(";")}`,
    )
    .join("|");
}

/**
 * Снапшот часов: статус меняется только вместе с минутой, поэтому пересчёт
 * привязан к ней. Без кэша каждое обращение к getSnapshot отдавало бы новый
 * объект, и React зацикливал бы рендер.
 */
function readSnapshot(seasons: SeasonSchedule[], timeZone: string): NowStatus {
  const minute = Math.floor(Date.now() / MINUTE_MS);
  const key = `${timeZone}|${minute}|${seasonsSignature(seasons)}`;
  const cached = snapshotCache.get(key);
  if (cached) return cached.status;

  const status = computeStatus(seasons, timeZone);
  snapshotCache.set(key, { minute, status });

  if (snapshotCache.size > CACHE_LIMIT) {
    for (const [oldKey, entry] of snapshotCache) {
      if (entry.minute !== minute) snapshotCache.delete(oldKey);
    }
  }

  return status;
}

/** Серверный снапшот — null: так шапка и hero не расходятся при гидрации. */
function readServerSnapshot(): NowStatus | null {
  return null;
}

/**
 * Статус «Открыто сейчас» по сезонному графику и таймзоне комплекса. Часы —
 * внешний по отношению к React источник, поэтому читаем их через
 * useSyncExternalStore: подписка на тик (refreshMs) + снапшот, стабильный в
 * пределах минуты. Никаких setState внутри эффекта — статус приходит сам,
 * когда меняется минута, сезон или график.
 *
 * До первой сверки с клиентом возвращается null (см. readServerSnapshot):
 * сервер не знает ни часа, ни месяца, поэтому и статус, и активный режим на
 * первом рендере не показываются вовсе — гидрация не мигает.
 */
export function useNowStatus(
  seasons: SeasonSchedule[],
  timeZone: string,
  refreshMs = 30_000,
): NowStatus | null {
  const subscribe = useCallback(
    (onStoreChange: () => void) => {
      const id = setInterval(onStoreChange, refreshMs);
      return () => clearInterval(id);
    },
    [refreshMs],
  );

  const getSnapshot = useCallback(
    () => readSnapshot(seasons, timeZone),
    [seasons, timeZone],
  );

  return useSyncExternalStore<NowStatus | null>(subscribe, getSnapshot, readServerSnapshot);
}
