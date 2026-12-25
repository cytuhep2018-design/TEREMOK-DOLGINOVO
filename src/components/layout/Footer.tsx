"use client";

/**
 * ══════════════════════════════════════════════════════════════════════════
 * ПОДВАЛ — контакты, реквизиты и навигация пекарни
 * ══════════════════════════════════════════════════════════════════════════
 * Финальный экран одностраничника: статус работы, маршруты до пекарни,
 * адрес с копируемыми координатами, оба сезонных графика, телефоны и якоря
 * по экранам. Активный сезон помечают точкой — его дают часы внешнего стора.
 * Год юридической строки пришёл пропсом из серверного компонента страницы —
 * new Date() внутри клиентского рендера Next посчитал бы prerender
 * нестабильным, и HTML при гидрации мигал бы.
 * ══════════════════════════════════════════════════════════════════════════
 */

import { ArrowUp } from "lucide-react";
import { BrandMark } from "@/components/ui/BrandMark";
import { GlassPanel } from "@/components/ui/GlassPanel";
import { GeoCopy } from "@/components/sections/GeoCopy";
import { Icon } from "@/components/ui/Icon";
import { Kicker } from "@/components/ui/Kicker";
import { PhoneLink } from "@/components/ui/PhoneLink";
import { StatusNowOpen } from "@/components/ui/StatusNowOpen";
import { Reveal } from "@/components/motion/Reveal";
import { MagneticButton } from "@/components/motion/MagneticButton";
import { useScrollTo } from "@/components/motion/LenisProvider";
import { BAKERY, NAV_SECTIONS, SECTION_IDS } from "@/data/teremok";
import { useNowStatus } from "@/lib/hooks/useNowStatus";
import { onMetrikaLinkClick } from "@/lib/metrika";
import { hoursText, pickPhone, toPhoneHref } from "@/lib/utils";

/** Заказ принимается только звонком: форма заявки отключена. */
const ORDER_PHONE_HREF = toPhoneHref(pickPhone(BAKERY.phones, "order").number);

interface FooterProps {
  /**
   * Текущий год: его считает сервер (см. src/app/page.tsx) и передаёт сюда,
   * потому что new Date() в клиентском компоненте Next признаёт нестабильным
   * значением prerender.
   */
  year: number;
}

/** Подвал: контакты, реквизиты, адрес с GPS, график и якоря по экранам. */
export function Footer({ year }: FooterProps) {
  const { scrollToId, scrollToTop } = useScrollTo();
  const status = useNowStatus(BAKERY.seasons, BAKERY.timezone);

  return (
    <footer
      id={SECTION_IDS.contacts}
      className="relative border-t border-[color-mix(in_oklab,var(--wm-ink)_10%,transparent)] bg-[color-mix(in_oklab,var(--wm-surface)_35%,var(--wm-bg))]"
    >
      <div className="mx-auto flex w-full max-w-[1480px] flex-col gap-16 px-4 py-20 sm:px-6 lg:px-10 lg:py-28">
        <Reveal className="flex flex-col gap-8 lg:flex-row lg:items-end lg:justify-between">
          <div className="flex flex-col gap-6">
            <Kicker index="06">Контакты пекарни</Kicker>
            <h2 className="max-w-xl min-w-0 text-[1.75rem] leading-[1.08] font-extrabold break-words hyphens-auto sm:text-4xl lg:text-5xl">
              Заходите на запах хлеба — остальное подскажем по телефону
            </h2>
            <p className="max-w-lg text-base leading-relaxed text-[var(--wm-muted)]">
              {BAKERY.tagline}: {BAKERY.description}
            </p>
            <div className="flex flex-wrap items-center gap-4">
              <StatusNowOpen showClock />
              <MagneticButton
                href={ORDER_PHONE_HREF}
                size="sm"
                variant="outline"
                ariaLabel="Позвонить: +375 (29) 608-82-82"
              >
                Позвонить: +375 (29) 608-82-82
              </MagneticButton>
            </div>
          </div>

          <div className="flex flex-wrap gap-3">
            {BAKERY.routes.map((route) => (
              <a
                key={route.provider}
                href={route.href}
                onClick={() => onMetrikaLinkClick("click_map")}
                target="_blank"
                rel="noreferrer noopener"
                className="inline-flex items-center gap-2.5 rounded-full border border-[color-mix(in_oklab,var(--wm-ink)_16%,transparent)] px-4 py-2.5 text-sm text-[var(--wm-ink)] transition-colors hover:border-[var(--wm-accent)] hover:text-[var(--wm-accent)]"
              >
                <Icon name="navigation" className="size-4 text-[var(--wm-accent)]" />
                {route.label}
              </a>
            ))}
          </div>
        </Reveal>

        <div className="grid gap-6 lg:grid-cols-[1.15fr_1fr_1fr]">
          <Reveal from="up" className="flex flex-col gap-5">
            <GlassPanel radius="2xl" glowEdge className="flex flex-col gap-5 p-6">
              <span className="flex items-center gap-3 text-[var(--wm-accent)]">
                <Icon name="map-pin" className="size-5" />
                <span className="text-sm font-semibold tracking-[0.16em] uppercase">
                  Адрес и координаты
                </span>
              </span>

              <p className="text-lg leading-relaxed font-semibold text-[var(--wm-ink)]">
                {BAKERY.actualAddress}
              </p>

              <GeoCopy
                label="GPS-координаты"
                value={BAKERY.geo.value}
                hint="Скопируйте и вставьте в навигатор — выведет прямо к витрине."
                icon="map-pin"
              />

              <div className="flex flex-col gap-3">
                <GeoCopy
                  label="Plus Code"
                  value={BAKERY.geo.plusCode}
                  hint="Работает даже там, где дом ещё не нанесли на карту."
                  icon="navigation"
                />
                <GeoCopy
                  label="Часовой пояс"
                  value={`${BAKERY.timezone} · UTC+3`}
                  hint="По этому времени пекарня открывает и закрывает витрину."
                  icon="clock"
                />
              </div>

              <div className="flex flex-col gap-4 border-t border-[color-mix(in_oklab,var(--wm-ink)_10%,transparent)] pt-4 text-sm text-[var(--wm-muted)]">
                {BAKERY.seasons.map((season) => (
                  <div key={season.id} className="flex flex-col gap-1.5">
                    <span className="flex flex-wrap items-center gap-2 font-semibold text-[var(--wm-ink)]">
                      {season.title}
                      {status?.seasonId === season.id ? (
                        <span className="flex items-center gap-1.5 text-[0.62rem] tracking-[0.18em] text-[var(--wm-accent)] uppercase">
                          <span className="animate-blink size-1.5 rounded-full bg-[var(--wm-accent)]" />
                          сейчас
                        </span>
                      ) : null}
                    </span>

                    <span className="num text-[0.62rem] tracking-[0.18em] uppercase">
                      {season.periodLabel}
                    </span>

                    {season.schedule.entries.map((entry) => (
                      <span key={entry.label} className="flex justify-between gap-4">
                        <span>{entry.label}</span>
                        <span className="num">{hoursText(entry)}</span>
                      </span>
                    ))}

                    {season.schedule.note ? (
                      <span className="pt-1 text-xs italic">{season.schedule.note}</span>
                    ) : null}
                  </div>
                ))}
              </div>
            </GlassPanel>
          </Reveal>
          <Reveal from="up" delay={0.08} className="flex flex-col gap-4">
            <h3 className="text-sm font-semibold tracking-[0.16em] text-[var(--wm-muted)] uppercase">
              Телефоны
            </h3>

            <div className="flex flex-col gap-1">
              {BAKERY.phones.map((phone) => (
                <PhoneLink key={phone.id} channel={phone} />
              ))}
            </div>

            <p className="text-sm leading-relaxed text-[var(--wm-muted)]">
              Звоните с утра: пока печь дышит, трубку берут сразу и сразу называют,
              какой хлеб придёт к вашему приходу и сколько его останется.
            </p>

            <div className="flex flex-col gap-2 border-t border-[color-mix(in_oklab,var(--wm-ink)_10%,transparent)] pt-4 text-sm text-[var(--wm-muted)]">
              <span className="font-semibold text-[var(--wm-ink)]">Как заказать</span>
              <span>Заказать торт, каравай или партию хлеба можно по телефонам пекарни с 08:00 до 20:00.</span>
              <span>Дежурную партию можно отложить по телефону: назовут время, пока она ещё тёплая.</span>
            </div>
          </Reveal>

          <Reveal from="up" delay={0.16} className="flex flex-col gap-4">
            <h3 className="text-sm font-semibold tracking-[0.16em] text-[var(--wm-muted)] uppercase">
              Экраны сайта
            </h3>

            <ul className="flex flex-col">
              {NAV_SECTIONS.map((section, index) => (
                <li key={section.anchor}>
                  <button
                    type="button"
                    onClick={() => scrollToId(section.anchor)}
                    className="group flex w-full items-center justify-between gap-4 border-b border-[color-mix(in_oklab,var(--wm-ink)_8%,transparent)] py-3 text-left transition-colors hover:text-[var(--wm-accent)]"
                  >
                    <span className="text-base text-[var(--wm-ink)] transition-colors group-hover:text-[var(--wm-accent)]">
                      {section.label}
                    </span>
                    <span className="num text-xs text-[var(--wm-muted)]">
                      {String(index + 1).padStart(2, "0")}
                    </span>
                  </button>
                </li>
              ))}
            </ul>

            <button
              type="button"
              onClick={scrollToTop}
              className="group mt-2 inline-flex items-center gap-2 text-sm text-[var(--wm-muted)] transition-colors hover:text-[var(--wm-accent)]"
            >
              <ArrowUp
                className="size-4 transition-transform duration-300 group-hover:-translate-y-0.5"
                aria-hidden="true"
              />
              Наверх, к утренней витрине
            </button>
          </Reveal>
        </div>

        <div className="flex flex-col gap-6 border-t border-[color-mix(in_oklab,var(--wm-ink)_10%,transparent)] pt-8 text-sm text-[var(--wm-muted)] lg:flex-row lg:items-center lg:justify-between">
          <div className="flex flex-col gap-2">
            <BrandMark withWordmark={false} className="gap-2" />
            <p className="max-w-xl leading-relaxed break-words hyphens-auto">
              {BAKERY.legalName} · УНП {BAKERY.unp} · юр. адрес:{" "}
              <span className="break-words">{BAKERY.legalAddress}</span> · фактический адрес:{" "}
              <span className="break-words">{BAKERY.actualAddress}</span>
            </p>
          </div>

          <div className="flex flex-col items-start gap-2 lg:items-end">
            <span className="num">© {year} {BAKERY.legalName}</span>
            <span className="text-xs">
              Сайт-визитка: без цен и корзины. Все кадры — реальные снимки пекарни
              и фасада в Долгиново.
            </span>
          </div>
        </div>
      </div>
    </footer>
  );
}
