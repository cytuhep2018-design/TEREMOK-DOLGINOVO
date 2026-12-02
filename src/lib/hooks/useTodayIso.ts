"use client";

import { useCallback, useSyncExternalStore } from "react";
import { todayIso } from "@/lib/utils";

const MINUTE_MS = 60_000;

/** Кэш снапшота: useSyncExternalStore требует стабильное значение, а не новое. */
interface CachedDay {
  /** Минута, на которой посчитано значение. */
  bucket: number;
  timeZone: string;
  value: string;
}

let cache: CachedDay | null = null;

/** «Сегодня» пересчитывается только вместе с минутой — иначе рендер зациклится. */
function readDay(timeZone: string): string {
  const bucket = Math.floor(Date.now() / MINUTE_MS);
  if (cache && cache.bucket === bucket && cache.timeZone === timeZone) return cache.value;

  const value = todayIso(timeZone);
  cache = { bucket, timeZone, value };

  return value;
}

/** Серверный снапшот — пустая строка: сервер не имеет права на «сегодня». */
function readEmptyDay(): string {
  return "";
}

/**
 * Сегодняшняя ISO-дата («ГГГГ-ММ-ДД») по таймзоне комплекса.
 *
 * Часы — внешний по отношению к React источник, поэтому читаем их через
 * useSyncExternalStore с серверным снапшотом "": new Date() никогда не
 * попадает в клиентский рендер, а серверный HTML и первый клиентский
 * совпадают до минуты (см. тот же приём в useNowStatus).
 */
export function useTodayIso(timeZone: string): string {
  const subscribe = useCallback((onStoreChange: () => void) => {
    const id = setInterval(onStoreChange, MINUTE_MS);
    return () => clearInterval(id);
  }, []);

  const getSnapshot = useCallback(() => readDay(timeZone), [timeZone]);

  return useSyncExternalStore<string>(subscribe, getSnapshot, readEmptyDay);
}
