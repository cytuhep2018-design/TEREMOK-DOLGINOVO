"use client";

import { useCallback, useEffect, useRef, useState } from "react";

export type CopyState = "idle" | "copied" | "error";

/**
 * Копирование в буфер с фолбэком на execCommand (для старых браузеров и
 * http-контекста, где Clipboard API недоступен).
 */
export function useCopyToClipboard(resetAfterMs = 2200) {
  const [state, setState] = useState<CopyState>("idle");
  const timerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  const clearTimer = useCallback(() => {
    if (timerRef.current) {
      clearTimeout(timerRef.current);
      timerRef.current = null;
    }
  }, []);

  const reset = useCallback(() => {
    clearTimer();
    setState("idle");
  }, [clearTimer]);

  const copy = useCallback(
    async (value: string) => {
      clearTimer();

      try {
        if (navigator.clipboard?.writeText) {
          await navigator.clipboard.writeText(value);
        } else {
          const field = document.createElement("textarea");
          field.value = value;
          field.setAttribute("readonly", "true");
          field.style.position = "fixed";
          field.style.opacity = "0";
          document.body.appendChild(field);
          field.select();
          document.execCommand("copy");
          document.body.removeChild(field);
        }
        setState("copied");
      } catch {
        setState("error");
      }

      timerRef.current = setTimeout(() => setState("idle"), resetAfterMs);
    },
    [clearTimer, resetAfterMs],
  );

  useEffect(() => clearTimer, [clearTimer]);

  return { state, copy, reset };
}
