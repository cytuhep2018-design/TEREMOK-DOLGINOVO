"use client";

import { Check, Copy, MapPin, Navigation } from "lucide-react";
import { BrandMark } from "@/components/ui/BrandMark";
import { GlassPanel } from "@/components/ui/GlassPanel";
import { Kicker } from "@/components/ui/Kicker";
import { PhoneLink } from "@/components/ui/PhoneLink";
import { StatusNowOpen } from "@/components/ui/StatusNowOpen";
import { Reveal } from "@/components/motion/Reveal";
import { useScrollTo } from "@/components/motion/LenisProvider";
import { useWorld } from "@/components/motion/WorldThemeProvider";
import { useCopyToClipboard } from "@/lib/hooks/useCopyToClipboard";
import { COMPLEX, DIRECTIONS, SECTION_IDS } from "@/data/teremok";
import { cn, hoursText } from "@/lib/utils";
import type { DirectionId } from "@/types/teremok";

interface FooterProps {
  /**
   * Текущий год: его считает сервер (см. src/app/page.tsx) и передаёт сюда,
   * потому что new Date() в клиентском компоненте Next признаёт нестабильным
   * значением prerender.
   */
  year: number;
}

/** Подвал: контакты, реквизиты, адрес с GPS и юридические данные. */
export function Footer({ year }: FooterProps) {
  const { scrollToId } = useScrollTo();
  const { setActiveWorld } = useWorld();
  const { state, copy } = useCopyToClipboard();

  const openWorld = (id: DirectionId) => {
    setActiveWorld(id);
    scrollToId(SECTION_IDS.worlds);
  };

  return (
    <footer
      id={SECTION_IDS.contacts}
      data-world-anchor={SECTION_IDS.contacts}
      className="relative border-t border-[color-mix(in_oklab,var(--wm-ink)_10%,transparent)] bg-[color-mix(in_oklab,var(--wm-surface)_35%,var(--wm-bg))]"
    >
      <div className="mx-auto flex w-full max-w-[1480px] flex-col gap-16 px-4 py-20 sm:px-6 lg:px-10 lg:py-28">
        <Reveal className="flex flex-col gap-8 lg:flex-row lg:items-end lg:justify-between">
          <div className="flex flex-col gap-6">
            <Kicker index="05">Контакты комплекса</Kicker>
            <h2 className="max-w-xl text-3xl leading-[1.08] font-extrabold sm:text-4xl lg:text-5xl">
              Один звонок — и мы подскажем, куда идти
            </h2>
            <p className="max-w-lg text-base leading-relaxed text-[var(--wm-muted)]">
              {COMPLEX.tagline}: {COMPLEX.description}
            </p>
            <StatusNowOpen showClock />
          </div>

          <div className="flex flex-wrap gap-3">
            {COMPLEX.routes.map((route) => (
              <a
                key={route.provider}
                href={route.href}
                target="_blank"
                rel="noreferrer noopener"
                className="inline-flex items-center gap-2.5 rounded-full border border-[color-mix(in_oklab,var(--wm-ink)_16%,transparent)] px-4 py-2.5 text-sm text-[var(--wm-ink)] transition-colors hover:border-[var(--wm-accent)] hover:text-[var(--wm-accent)]"
              >
                <Navigation className="size-4 text-[var(--wm-accent)]" aria-hidden="true" />
                {route.label}
              </a>
            ))}
          </div>
        </Reveal>

        <div className="grid gap-6 lg:grid-cols-[1.15fr_1fr_1fr]">
          {/* Адрес и GPS */}
          <Reveal from="up" className="flex flex-col gap-5">
            <GlassPanel radius="2xl" glowEdge className="flex flex-col gap-5 p-6">
              <span className="flex items-center gap-3 text-[var(--wm-accent)]">
                <MapPin className="size-5" aria-hidden="true" />
                <span className="text-sm font-semibold tracking-[0.16em] uppercase">
                  Адрес и координаты
                </span>
              </span>

              <p className="text-lg leading-relaxed font-semibold text-[var(--wm-ink)]">
                {COMPLEX.actualAddress}
              </p>

              <button
                type="button"
                onClick={() => copy(COMPLEX.geo.value)}
                aria-label={`Скопировать координаты: ${COMPLEX.geo.value}`}
                className={cn(
                  "group flex items-center justify-between gap-4 rounded-2xl border px-4 py-3 transition-colors duration-300",
                  state === "copied"
                    ? "border-[var(--wm-accent)] bg-[var(--wm-accent-soft)]"
                    : "border-[color-mix(in_oklab,var(--wm-ink)_14%,transparent)] hover:border-[var(--wm-accent)]",
                )}
              >
                <span className="num text-base tracking-[0.06em] text-[var(--wm-ink)]">
                  {COMPLEX.geo.value}
                </span>
                <span className="flex items-center gap-2 text-xs tracking-[0.14em] text-[var(--wm-muted)] uppercase">
                  {state === "copied" ? (
                    <>
                      <Check className="size-4 text-[var(--wm-accent)]" aria-hidden="true" />
                      скопировано
                    </>
                  ) : (
                    <>
                      <Copy className="size-4" aria-hidden="true" />
                      копировать
                    </>
                  )}
                </span>
              </button>

              <div className="flex flex-col gap-2 text-sm text-[var(--wm-muted)]">
                <span className="num">Plus Code: {COMPLEX.geo.plusCode}</span>
                <span>Часовой пояс: {COMPLEX.timezone} (UTC+3)</span>
              </div>

              <div className="flex flex-col gap-2 border-t border-[color-mix(in_oklab,var(--wm-ink)_10%,transparent)] pt-4 text-sm text-[var(--wm-muted)]">
                <span className="font-semibold text-[var(--wm-ink)]">
                  {COMPLEX.schedule.headline}
                </span>
                {COMPLEX.schedule.entries.map((entry) => (
                  <span key={entry.label} className="flex justify-between gap-4">
                    <span>{entry.label}</span>
                    <span className="num">{hoursText(entry)}</span>
                  </span>
                ))}
                {COMPLEX.schedule.note ? (
                  <span className="pt-1 text-xs italic">{COMPLEX.schedule.note}</span>
                ) : null}
              </div>
            </GlassPanel>
          </Reveal>

          {/* Телефоны */}
          <Reveal from="up" delay={0.08} className="flex flex-col gap-4">
            <h3 className="text-sm font-semibold tracking-[0.16em] text-[var(--wm-muted)] uppercase">
              Телефоны
            </h3>
            <div className="flex flex-col gap-1">
              {COMPLEX.phones.map((phone) => (
                <PhoneLink key={phone.id} channel={phone} />
              ))}
            </div>
          </Reveal>

          {/* Направления */}
          <Reveal from="up" delay={0.16} className="flex flex-col gap-4">
            <h3 className="text-sm font-semibold tracking-[0.16em] text-[var(--wm-muted)] uppercase">
              Пять миров комплекса
            </h3>
            <ul className="flex flex-col">
              {DIRECTIONS.map((direction) => (
                <li key={direction.id}>
                  <button
                    type="button"
                    onClick={() => openWorld(direction.id)}
                    className="group flex w-full items-center justify-between gap-4 border-b border-[color-mix(in_oklab,var(--wm-ink)_8%,transparent)] py-3 text-left transition-colors hover:text-[var(--wm-accent)]"
                  >
                    <span className="flex items-center gap-3">
                      <span
                        aria-hidden="true"
                        className="size-2 rounded-full transition-transform duration-300 group-hover:scale-150"
                        style={{ background: direction.palette.accent }}
                      />
                      <span className="text-base text-[var(--wm-ink)] group-hover:text-[var(--wm-accent)]">
                        {direction.name}
                      </span>
                    </span>
                    <span className="num text-xs text-[var(--wm-muted)]">
                      0{direction.order}
                    </span>
                  </button>
                </li>
              ))}
            </ul>
          </Reveal>
        </div>

        {/* Юридическая строка */}
        <div className="flex flex-col gap-6 border-t border-[color-mix(in_oklab,var(--wm-ink)_10%,transparent)] pt-8 text-sm text-[var(--wm-muted)] lg:flex-row lg:items-center lg:justify-between">
          <div className="flex flex-col gap-2">
            <BrandMark withWordmark={false} className="gap-2" />
            <p className="max-w-xl leading-relaxed">
              {COMPLEX.legalName} · юр. адрес: {COMPLEX.legalAddress} ·{" "}
              {COMPLEX.actualAddress}
            </p>
          </div>

          <div className="flex flex-col items-start gap-2 lg:items-end">
            <span className="num">© {year} {COMPLEX.legalName}</span>
            <span className="text-xs">
              Сайт-визитка: без цен и корзины. Часть кадров — стоковые иллюстрации.
            </span>
          </div>
        </div>
      </div>
    </footer>
  );
}
