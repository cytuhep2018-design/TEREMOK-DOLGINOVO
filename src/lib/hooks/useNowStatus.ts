"use client";

import { useCallback, useSyncExternalStore } from "react";
import type { Schedule, ScheduleEntry } from "@/types/teremok";
import { WEEKDAYS_LONG, pad2, timeToMinutes } from "@/lib/utils";

export interface NowStatus {
  isOpen: boolean;
  /** Короткая подпись для пилюли: «Открыто до 21:00». */
  label: string;
  /** Развёрнутая строка для aria-label и тултипов. */
  detail: string;
  /** Локальное время комплекса, «HH:MM». */
  clock: string;
  /** Индекс дня недели по таймзоне комплекса: 0 — понедельник. */
  dayIndex: number;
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

/** Текущие «локальные» для комплекса день, минуты и часы. */
function readZonedClock(timeZone: string): {
  dayIndex: number;
  minutes: number;
  clock: string;
} {
  const parts = new Intl.DateTimeFormat("en-GB", {
    timeZone,
    weekday: "short",
    hour: "2-digit",
    minute: "2-digit",
    hour12: false,
  }).formatToParts(new Date());

  const read = (type: Intl.DateTimeFormatPartTypes): string =>
    parts.find((part) => part.type === type)?.value ?? "";

  const dayIndex = WEEKDAY_INDEX[read("weekday")] ?? 0;
  const hour = (Number.parseInt(read("hour"), 10) || 0) % 24;
  const minute = Number.parseInt(read("minute"), 10) || 0;

  return { dayIndex, minutes: hour * 60 + minute, clock: `${pad2(hour)}:${pad2(minute)}` };
}

function entryFor(schedule: Schedule, dayIndex: number): ScheduleEntry | null {
  return schedule.entries.find((entry) => entry.days.includes(dayIndex)) ?? null;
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

function nextOpening(
  schedule: Schedule,
  dayIndex: number,
  minutes: number,
): { label: string; detail: string } {
  const today = entryFor(schedule, dayIndex);
  const todayOpen = timeToMinutes(today?.open ?? null);

  if (today?.open && todayOpen !== null && minutes < todayOpen) {
    return {
      label: `Откроется в ${today.open}`,
      detail: `Сегодня закроемся в ${today.close ?? "—"}, откроемся в ${today.open}`,
    };
  }

  for (let offset = 1; offset <= 7; offset += 1) {
    const day = (dayIndex + offset) % 7;
    const entry = entryFor(schedule, day);
    if (entry?.open) {
      const when = offset === 1 ? "завтра" : `в ${WEEKDAYS_LONG[day]}`;
      return {
        label: `Откроемся ${offset === 1 ? `завтра в ${entry.open}` : `${when} в ${entry.open}`}`,
        detail: `${when} в ${entry.open}`,
      };
    }
  }

  return { label: "Уточните часы по телефону", detail: "График по запросу" };
}

function computeStatus(schedule: Schedule, timeZone: string): NowStatus {
  const { dayIndex, minutes, clock } = readZonedClock(timeZone);
  const today = entryFor(schedule, dayIndex);
  const yesterday = entryFor(schedule, (dayIndex + 6) % 7);

  /* Ночной хвост вчерашнего графика: бар работает «до 02:00». */
  if (yesterday?.open && yesterday.close) {
    const open = timeToMinutes(yesterday.open);
    const close = timeToMinutes(yesterday.close);
    if (open !== null && close !== null && close < open && minutes < close) {
      return {
        isOpen: true,
        label: `Открыто до ${yesterday.close}`,
        detail: `Ночная смена: график ${yesterday.label}, закрытие в ${yesterday.close}`,
        clock,
        dayIndex,
      };
    }
  }

  if (today && isOpenAt(today, minutes)) {
    return {
      isOpen: true,
      label: `Открыто до ${today.close}`,
      detail: `${today.label}: ${today.open} — ${today.close}. Сейчас ${clock}`,
      clock,
      dayIndex,
    };
  }

  const closing = nextOpening(schedule, dayIndex, minutes);
  return {
    isOpen: false,
    label: closing.label,
    detail: `${closing.detail}. Сейчас ${clock} по времени Долгиново`,
    clock,
    dayIndex,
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

/** Подпись графика — чтобы ключ кэша не зависел от ссылки на объект. */
function scheduleSignature(schedule: Schedule): string {
  return schedule.entries
    .map((entry) => `${entry.days.join(",")}@${entry.open ?? "-"}-${entry.close ?? "-"}`)
    .join(";");
}

/**
 * Снапшот часов: статус меняется только вместе с минутой, поэтому пересчёт
 * привязан к ней. Без кэша каждое обращение к getSnapshot отдавало бы новый
 * объект, и React зацикливал бы рендер.
 */
function readSnapshot(schedule: Schedule, timeZone: string): NowStatus {
  const minute = Math.floor(Date.now() / MINUTE_MS);
  const key = `${timeZone}|${minute}|${scheduleSignature(schedule)}`;
  const cached = snapshotCache.get(key);
  if (cached) return cached.status;

  const status = computeStatus(schedule, timeZone);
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
 * Статус «Открыто сейчас» по таймзоне комплекса. Часы — внешний по отношению
 * к React источник, поэтому читаем их через useSyncExternalStore: подписка на
 * тик (refreshMs) + снапшот, стабильный в пределах минуты. Никаких setState
 * внутри эффекта — статус приходит сам, когда меняется минута или график.
 */
export function useNowStatus(
  schedule: Schedule,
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
    () => readSnapshot(schedule, timeZone),
    [schedule, timeZone],
  );

  return useSyncExternalStore<NowStatus | null>(subscribe, getSnapshot, readServerSnapshot);
}
