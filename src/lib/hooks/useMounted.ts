"use client";

import { useCallback, useSyncExternalStore } from "react";

/** Подписчиков нет: «смонтировано» — факт, а не событие, которое меняется. */
const subscribe = () => () => {};

/** Серверный снапшот: на сервере компонент ещё не смонтирован. */
const readServerSnapshot = () => false;

/** Клиентский снапшот: стабильное значение, чтобы рендер не зациклился. */
const readClientSnapshot = () => true;

/**
 * Флаг «компонент на клиенте». Нужен там, где анимация или живой текст
 * не должны уезжать в скрытое состояние ещё до гидрации: серверный HTML
 * остаётся видимым, а клиентское движение стартует после mount.
 *
 * setState внутри эффекта запрещён правилом проекта (react-hooks/
 * set-state-in-effect), поэтому читаем флаг через useSyncExternalStore —
 * тот же приём, что в useNowStatus и useTodayIso.
 */
export function useMounted(): boolean {
  const getSnapshot = useCallback(() => readClientSnapshot(), []);

  return useSyncExternalStore<boolean>(subscribe, getSnapshot, readServerSnapshot);
}