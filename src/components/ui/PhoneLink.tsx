"use client";

import { Icon } from "@/components/ui/Icon";
import { trackPhoneClick } from "@/lib/metrika";
import { cn, toPhoneHref } from "@/lib/utils";
import type { PhoneChannel } from "@/types/teremok";

interface PhoneLinkProps {
  channel: PhoneChannel;
  /** row — карточка с иконкой и подписью, inline — только номер. */
  variant?: "row" | "inline" | "compact";
  className?: string;
  showHint?: boolean;
}

/**
 * Цель звонка по каналу: «main» — основной номер пекарни, «order» — канал
 * заказов. Сегментация нужна, чтобы в Метрике развести «уточнить наличие» и
 * «заказать торт» (см. trackPhoneClick в src/lib/metrika.ts).
 */
function phoneGoal(channel: PhoneChannel): "bakery" | "cakes" {
  return channel.id === "order" ? "cakes" : "bakery";
}

/** Телефонная ссылка: tel:-схема + человекочитаемый номер. */
export function PhoneLink({
  channel,
  variant = "row",
  className,
  showHint = true,
}: PhoneLinkProps) {
  const href = toPhoneHref(channel.number);
  /* Цель уходит синхронно в том же тике: tel: уводит страницу в набор номера. */
  const trackClick = () => trackPhoneClick(phoneGoal(channel));

  if (variant === "inline") {
    return (
      <a
        href={href}
        onClick={trackClick}
        className={cn(
          "num font-medium text-[var(--wm-ink)] underline-offset-4 transition-colors hover:text-[var(--wm-accent)] hover:underline",
          className,
        )}
      >
        {channel.display}
      </a>
    );
  }

  if (variant === "compact") {
    return (
      <a
        href={href}
        onClick={trackClick}
        aria-label={`${channel.label}: ${channel.display}`}
        className={cn(
          "inline-flex items-center gap-2 rounded-full border border-[color-mix(in_oklab,var(--wm-ink)_14%,transparent)] px-3 py-2 text-sm text-[var(--wm-muted)] transition-colors hover:border-[var(--wm-accent)] hover:text-[var(--wm-accent)]",
          className,
        )}
      >
        <Icon name={channel.icon} className="size-4" />
        <span className="num">{channel.display}</span>
      </a>
    );
  }

  return (
    <a
      href={href}
      onClick={trackClick}
      className={cn(
        "group flex items-start gap-4 rounded-2xl p-3 transition-colors duration-300 hover:bg-[color-mix(in_oklab,var(--wm-ink)_6%,transparent)]",
        className,
      )}
    >
      <span className="mt-0.5 flex size-10 shrink-0 items-center justify-center rounded-full border border-[color-mix(in_oklab,var(--wm-accent)_35%,transparent)] text-[var(--wm-accent)] transition-transform duration-300 group-hover:scale-110">
        <Icon name={channel.icon} className="size-4.5" />
      </span>
      <span className="flex min-w-0 flex-col gap-0.5">
        <span className="num text-lg leading-tight font-semibold break-words text-[var(--wm-ink)]">
          {channel.display}
        </span>
        <span className="text-xs tracking-[0.06em] text-[var(--wm-muted)] uppercase">
          {channel.label}
        </span>
        {showHint ? (
          <span className="text-sm leading-snug text-[var(--wm-muted)]">{channel.hint}</span>
        ) : null}
      </span>
    </a>
  );
}
