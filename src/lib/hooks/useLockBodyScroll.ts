"use client";

import { useEffect } from "react";
import { getScrollController } from "@/lib/utils";

/**
 * Блокирует прокрутку при открытом оверлеее: останавливает Lenis и
 * подпирвает html, чтобы фон не «прыгал».
 */
export function useLockBodyScroll(locked: boolean): void {
  useEffect(() => {
    if (!locked) return;

    const lenis = getScrollController();
    const { documentElement, body } = document;
    const previousOverflow = documentElement.style.overflow;
    const previousPadding = body.style.paddingRight;
    const scrollbarWidth = window.innerWidth - documentElement.clientWidth;

    lenis?.stop();
    documentElement.style.overflow = "hidden";
    if (scrollbarWidth > 0) {
      body.style.paddingRight = `${scrollbarWidth}px`;
    }

    return () => {
      lenis?.start();
      documentElement.style.overflow = previousOverflow;
      body.style.paddingRight = previousPadding;
      lenis?.resize();
    };
  }, [locked]);
}
