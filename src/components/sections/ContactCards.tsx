"use client";

/**
 * ══════════════════════════════════════════════════════════════════════════
 * CONTACT CARDS — четыре телефона комплекса одним списком
 * ══════════════════════════════════════════════════════════════════════════
 * Карточка целиком — ссылка tel:, поэтому набрать номер можно с любого
 * устройства, а не только нажатием по мелкому номеру. Данные берутся из
 * COMPLEX.phones: добавить или поменять канал — правка одного объекта.
 * ══════════════════════════════════════════════════════════════════════════
 */

import { PhoneCall } from "lucide-react";
import { Icon } from "@/components/ui/Icon";
import { COMPLEX, SECTION_COPY } from "@/data/teremok";
import { cn, toPhoneHref } from "@/lib/utils";

interface ContactCardsProps {
  className?: string;
}

export function ContactCards({ className }: ContactCardsProps) {
  const meta = SECTION_COPY.location;

  return (
    <div className={cn("flex flex-col gap-4", className)}>
      <div className="flex flex-wrap items-center gap-2.5 text-[0.64rem] font-semibold tracking-[0.24em] text-[var(--wm-muted)] uppercase">
        <Icon name="phone" className="size-4 text-[var(--wm-accent)]" />
        {meta.contactsLabel}
      </div>

      <ul className="grid gap-3 sm:grid-cols-2">
        {COMPLEX.phones.map((channel) => (
          <li key={channel.id}>
            <a
              href={toPhoneHref(channel.number)}
              className="group relative flex h-full flex-col gap-2.5 overflow-hidden rounded-2xl border border-[color-mix(in_oklab,var(--wm-ink)_12%,transparent)] bg-[color-mix(in_oklab,var(--wm-ink)_4%,transparent)] p-4 transition-all duration-300 hover:-translate-y-1 hover:border-[color-mix(in_oklab,var(--wm-accent)_45%,transparent)] hover:shadow-[0_18px_44px_-24px_color-mix(in_oklab,var(--wm-accent)_55%,transparent)]"
            >
              <span className="absolute inset-x-6 top-0 h-px bg-gradient-to-r from-transparent via-[var(--wm-accent)] to-transparent opacity-0 transition-opacity duration-300 group-hover:opacity-100" />

              <span className="flex items-center gap-2 text-[0.6rem] font-semibold tracking-[0.2em] text-[var(--wm-muted)] uppercase">
                <Icon name={channel.icon} className="size-3.5 text-[var(--wm-accent)]" />
                {channel.label}
              </span>

              <span className="num text-xl leading-tight font-semibold text-[var(--wm-ink)] transition-colors duration-300 group-hover:text-[var(--wm-accent)]">
                {channel.display}
              </span>

              <span className="text-xs leading-snug text-[var(--wm-muted)]">{channel.hint}</span>

              <span className="mt-auto flex items-center gap-1.5 pt-1 text-[0.6rem] font-semibold tracking-[0.18em] text-[var(--wm-accent)] uppercase">
                <PhoneCall className="size-3.5" aria-hidden="true" />
                {meta.callActionLabel}
              </span>
            </a>
          </li>
        ))}
      </ul>

      <p className="text-[0.68rem] leading-relaxed text-[var(--wm-muted)]">
        {meta.contactsHint}
      </p>
    </div>
  );
}
