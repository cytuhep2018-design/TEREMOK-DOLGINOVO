"use client";

import { useNowStatus } from "@/lib/hooks/useNowStatus";
import { BAKERY } from "@/data/teremok";
import { cn } from "@/lib/utils";
import type { SeasonSchedule } from "@/types/teremok";

interface StatusNowOpenProps {
  /** Режимы, по которым считают статус; по умолчанию — все сезоны пекарни. */
  seasons?: SeasonSchedule[];
  timeZone?: string;
  className?: string;
  /** Показывать локальное время Долгиново. */
  showClock?: boolean;
  /** Показывать, каким режимом посчитан статус: «Осенне-зимний режим». */
  showSeason?: boolean;
  size?: "sm" | "md";
}

/**
 * Пилюля «Открыто сейчас»: считается по активному сезонному графику и по
 * таймзоне Europe/Minsk. До первой сверки показывает нейтральный скелетон —
 * так нет расхождения серверного и клиентского HTML.
 */
export function StatusNowOpen({
  seasons = BAKERY.seasons,
  timeZone = BAKERY.timezone,
  className,
  showClock = false,
  showSeason = false,
  size = "md",
}: StatusNowOpenProps) {
  const status = useNowStatus(seasons, timeZone);

  return (
    <span
      className={cn(
        /* На 320–430px пилюля статус вместе с часами не влезает в строку:
           flex-wrap + break-words переносят подпись на вторую строку, а не
           режут её за правым краем экрана. */
        "inline-flex max-w-full flex-wrap items-center gap-x-2.5 gap-y-1 rounded-full border border-[color-mix(in_oklab,var(--wm-ink)_14%,transparent)] bg-[color-mix(in_oklab,var(--wm-surface)_60%,transparent)] font-medium break-words backdrop-blur-md",
        size === "sm" ? "px-3 py-1 text-xs" : "px-4 py-2 text-sm",
        className,
      )}
      title={status?.detail ?? "Уточняем статус работы"}
    >
      <span className="relative flex size-2.5 shrink-0 items-center justify-center">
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

      {showSeason && status ? (
        <span className="text-[var(--wm-muted)]">· {status.seasonTitle}</span>
      ) : null}

      {showClock && status ? (
        <span className="num text-[var(--wm-muted)]">· {status.clock}</span>
      ) : null}
    </span>
  );
}
