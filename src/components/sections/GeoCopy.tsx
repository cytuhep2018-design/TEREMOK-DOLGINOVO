"use client";

/**
 * ══════════════════════════════════════════════════════════════════════════
 * GEOCOPY — строка координат или Plus Code с копированием в один тап
 * ══════════════════════════════════════════════════════════════════════════
 * Значение показывается так, чтобы его можно было выделить мышью, а кнопка
 * кладёт точную строку в буфер и на секунду показывает «Скопировано».
 * Секретарь копирования — общий хук useCopyToClipboard: он же чистит таймеры.
 * ══════════════════════════════════════════════════════════════════════════
 */

import { Check, Copy } from "lucide-react";
import { useCopyToClipboard } from "@/lib/hooks/useCopyToClipboard";
import { trackGpsCopy } from "@/lib/metrika";
import { Icon } from "@/components/ui/Icon";
import { SECTION_COPY } from "@/data/teremok";
import { cn } from "@/lib/utils";
import type { IconName } from "@/types/teremok";

interface GeoCopyProps {
  /** Подпись над значением: «GPS-координаты», «Plus Code». */
  label: string;
  /** Что показываем и что кладём в буфер — всегда одной строкой. */
  value: string;
  hint?: string;
  /** Иконки берём из реестра: рядом всегда есть текст, поэтому они декоративны. */
  icon?: IconName;
  /** Координаты и код набираем Inter: в них важнее цифры, а не каллиграфия. */
  numeric?: boolean;
  className?: string;
}

export function GeoCopy({
  label,
  value,
  hint,
  icon = "map-pin",
  numeric = true,
  className,
}: GeoCopyProps) {
  const meta = SECTION_COPY.location;
  const { state, copy } = useCopyToClipboard();
  const isCopied = state === "copied";
  const isError = state === "error";

  return (
    <div
      className={cn(
        "flex flex-wrap items-center gap-3 rounded-2xl border border-[color-mix(in_oklab,var(--wm-ink)_12%,transparent)] bg-[color-mix(in_oklab,var(--wm-ink)_4%,transparent)] p-3 transition-colors duration-300 hover:border-[color-mix(in_oklab,var(--wm-accent)_38%,transparent)]",
        className,
      )}
    >
      <span className="flex min-w-0 flex-1 flex-col gap-1">
        <span className="flex items-center gap-2 text-[0.6rem] font-semibold tracking-[0.24em] text-[var(--wm-muted)] uppercase">
          <Icon name={icon} className="size-3.5 text-[var(--wm-accent)]" />
          {label}
        </span>
        <span
          className={cn(
            "text-sm leading-snug font-medium break-all text-[var(--wm-ink)]",
            numeric && "num",
          )}
        >
          {value}
        </span>
        {hint ? (
          <span className="text-[0.68rem] leading-snug text-[var(--wm-muted)]">{hint}</span>
        ) : null}
      </span>

      <button
        type="button"
        onClick={() => {
          void copy(value);
          /* Цель ставим для любых копируемых координат: GPS, Plus Code, часовой пояс. */
          trackGpsCopy();
        }}
        aria-label={`${meta.copyLabel}: ${label}`}
        className={cn(
          "inline-flex shrink-0 items-center gap-2 rounded-full border px-3 py-2 transition-all duration-300 active:scale-95",
          isCopied
            ? "border-[var(--color-success-400)] text-[var(--color-success-400)]"
            : isError
              ? "border-[var(--color-danger-400)] text-[var(--color-danger-400)]"
              : "border-[color-mix(in_oklab,var(--wm-ink)_16%,transparent)] text-[var(--wm-muted)] hover:border-[var(--wm-accent)] hover:text-[var(--wm-accent)]",
        )}
      >
        {isCopied ? (
          <Check className="size-4" aria-hidden="true" />
        ) : (
          <Copy className="size-4" aria-hidden="true" />
        )}
        <span aria-live="polite" className="text-[0.64rem] font-semibold tracking-[0.14em] uppercase">
          {isError ? meta.copyErrorLabel : isCopied ? meta.copiedLabel : meta.copyLabel}
        </span>
      </button>
    </div>
  );
}
