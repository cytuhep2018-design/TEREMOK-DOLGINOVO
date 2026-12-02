"use client";

import { useNowStatus } from "@/lib/hooks/useNowStatus";
import { COMPLEX } from "@/data/teremok";
import { cn } from "@/lib/utils";
import type { Schedule } from "@/types/teremok";

interface StatusNowOpenProps {
  schedule?: Schedule;
  timeZone?: string;
  className?: string;
  /** Показывать локальное время Долгиново. */
  showClock?: boolean;
  size?: "sm" | "md";
}

/**
 * Пилюля «Открыто сейчас»: считается по таймзоне Europe/Minsk из графика
 * комплекса. До первой сверки показывает нейтральный скелетон — так нет
 * расхождения серверного и клиентского HTML.
 */
export function StatusNowOpen({
  schedule = COMPLEX.schedule,
  timeZone = COMPLEX.timezone,
  className,
  showClock = false,
  size = "md",
}: StatusNowOpenProps) {
  const status = useNowStatus(schedule, timeZone);

  return (
    <span
      className={cn(
        "inline-flex items-center gap-2.5 rounded-full border border-[color-mix(in_oklab,var(--wm-ink)_14%,transparent)] bg-[color-mix(in_oklab,var(--wm-surface)_60%,transparent)] font-medium whitespace-nowrap backdrop-blur-md",
        size === "sm" ? "px-3 py-1 text-xs" : "px-4 py-2 text-sm",
        className,
      )}
      title={status?.detail ?? "Уточняем статус работы"}
    >
      <span className="relative flex size-2.5 items-center justify-center">
        <span
          className={cn(
            "absolute inset-0 rounded-full",
            status?.isOpen
              ? "animate-blink bg-[var(--wm-accent)]"
              : "bg-[color-mix(in_oklab,var(--wm-muted)_60%,transparent)]",
          )}
        />
        {status?.isOpen ? (
          <span className="absolute -inset-1.5 rounded-full border border-[var(--wm-accent)] opacity-40" />
        ) : null}
      </span>

      <span className={cn(status?.isOpen ? "text-[var(--wm-ink)]" : "text-[var(--wm-muted)]")}>
        {status ? status.label : "Уточняем статус"}
      </span>

      {showClock && status ? (
        <span className="num text-[var(--wm-muted)]">· {status.clock}</span>
      ) : null}
    </span>
  );
}
