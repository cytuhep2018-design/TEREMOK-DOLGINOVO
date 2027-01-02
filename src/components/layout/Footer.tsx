"use client";

/**
 * ══════════════════════════════════════════════════════════════════════════
 * ПОДВАЛ — юридическая строка, якоря экранов и телефон пекарни
 * ══════════════════════════════════════════════════════════════════════════
 * Финальный экран одностраничника. Адрес, GPS-координаты, Plus Code, сезонные
 * графики и крупные телефоны живут в одном блоке «Как добраться» (Location):
 * подвал их не повторяет — здесь только юридическая строка ООО «ГРЕС-плюс»,
 * якоря по экранам, кнопка возврата к контактам и подпись автора сайта.
 * Год юридической строки пришёл пропсом из серверного компонента страницы —
 * new Date() внутри клиентского рендера Next посчитал бы prerender
 * нестабильным, и HTML при гидрации мигал бы.
 * ══════════════════════════════════════════════════════════════════════════
 */

import { ArrowUp } from "lucide-react";
import { BrandMark } from "@/components/ui/BrandMark";
import { Icon } from "@/components/ui/Icon";
import { Kicker } from "@/components/ui/Kicker";
import { PhoneLink } from "@/components/ui/PhoneLink";
import { Reveal } from "@/components/motion/Reveal";
import { MagneticButton } from "@/components/motion/MagneticButton";
import { useScrollTo } from "@/components/motion/LenisProvider";
import { BAKERY, NAV_SECTIONS, SECTION_COPY, SECTION_IDS } from "@/data/teremok";
import { trackPhoneClick } from "@/lib/metrika";
import { pickPhone, toPhoneHref } from "@/lib/utils";

/** Заказ принимается только звонком: форма заявки отключена. */
const ORDER_PHONE_HREF = toPhoneHref(pickPhone(BAKERY.phones, "order").number);

/** Телефон заказов для подписи кнопки — номер берут из BAKERY.phones. */
const ORDER_PHONE = pickPhone(BAKERY.phones, "order");

interface FooterProps {
  /**
   * Текущий год: его считает сервер (см. src/app/page.tsx) и передаёт сюда,
   * потому что new Date() в клиентском компоненте Next признаёт нестабильным
   * значением prerender.
   */
  year: number;
}

/** Подвал: юридическая строка, якоря по экранам, телефоны и автор сайта. */
export function Footer({ year }: FooterProps) {
  const COPY = SECTION_COPY.footer;
  const { scrollToId, scrollToTop } = useScrollTo();

  return (
    <footer
      id={SECTION_IDS.contacts}
      className="relative border-t border-[color-mix(in_oklab,var(--wm-ink)_10%,transparent)] bg-[color-mix(in_oklab,var(--wm-surface)_35%,var(--wm-bg))]"
    >
      <div className="mx-auto flex w-full max-w-[1480px] flex-col gap-14 overflow-x-clip px-4 py-16 sm:px-6 lg:px-10 lg:py-24">
        {/* Верх подвала: приглашение + один шаг к финальному блоку контактов. */}
        <Reveal className="flex min-w-0 flex-col gap-7 lg:flex-row lg:items-end lg:justify-between">
          <div className="flex min-w-0 max-w-2xl flex-col gap-5">
            <Kicker index={COPY.kickerIndex}>{COPY.kicker}</Kicker>
            <h2 className="min-w-0 text-[1.6rem] leading-[1.08] font-extrabold break-words hyphens-auto sm:text-4xl lg:text-[2.75rem]">
              {COPY.title}
            </h2>
            <p className="min-w-0 max-w-lg text-base leading-relaxed break-words text-[var(--wm-muted)]">
              {COPY.navHint}
            </p>
          </div>

          <div className="flex w-full min-w-0 flex-col gap-3 sm:flex-row sm:flex-wrap sm:items-center lg:justify-end">
            <MagneticButton
              href={ORDER_PHONE_HREF}
              onClick={() => trackPhoneClick("cakes")}
              size="sm"
              ariaLabel={`Позвонить: ${ORDER_PHONE.display}`}
            >
              {`${COPY.callCta}: ${ORDER_PHONE.display}`}
            </MagneticButton>

            <button
              type="button"
              onClick={() => scrollToId(SECTION_IDS.location)}
              className="inline-flex w-fit max-w-full items-center gap-2.5 rounded-full border border-[color-mix(in_oklab,var(--wm-ink)_16%,transparent)] px-4 py-2.5 text-sm text-[var(--wm-ink)] transition-colors hover:border-[var(--wm-accent)] hover:text-[var(--wm-accent)]"
            >
              <Icon name="map-pin" className="size-4 shrink-0 text-[var(--wm-accent)]" />
              <span className="min-w-0 break-words">{COPY.toLocationCta}</span>
            </button>
          </div>
        </Reveal>

        {/* Два столбца: телефоны и якоря экранов (адрес и графики — в Location). */}
        <div className="grid min-w-0 gap-8 md:grid-cols-2 lg:gap-14">
          <Reveal from="up" className="flex min-w-0 flex-col gap-4">
            <h3 className="text-sm font-semibold tracking-[0.16em] text-[var(--wm-muted)] uppercase">
              {COPY.phonesLabel}
            </h3>

            <div className="flex min-w-0 flex-col gap-1">
              {BAKERY.phones.map((phone) => (
                <PhoneLink key={phone.id} channel={phone} />
              ))}
            </div>

            <p className="min-w-0 text-sm leading-relaxed break-words text-[var(--wm-muted)]">
              {COPY.callMorningHint}
            </p>
          </Reveal>

          <Reveal from="up" delay={0.08} className="flex min-w-0 flex-col gap-4">
            <h3 className="text-sm font-semibold tracking-[0.16em] text-[var(--wm-muted)] uppercase">
              {COPY.screensLabel}
            </h3>

            <ul className="flex min-w-0 flex-col">
              {NAV_SECTIONS.map((section, index) => (
                <li key={section.anchor}>
                  <button
                    type="button"
                    onClick={() => scrollToId(section.anchor)}
                    className="group flex w-full min-w-0 items-center justify-between gap-4 border-b border-[color-mix(in_oklab,var(--wm-ink)_8%,transparent)] py-3 text-left transition-colors hover:text-[var(--wm-accent)]"
                  >
                    <span className="min-w-0 text-base break-words text-[var(--wm-ink)] transition-colors group-hover:text-[var(--wm-accent)]">
                      {section.label}
                    </span>
                    <span className="num shrink-0 text-xs text-[var(--wm-muted)]">
                      {String(index + 1).padStart(2, "0")}
                    </span>
                  </button>
                </li>
              ))}
            </ul>

            <div className="flex min-w-0 flex-col gap-1.5 pt-1 text-sm leading-relaxed break-words text-[var(--wm-muted)]">
              {COPY.howToOrder.map((line) => (
                <span key={line}>{line}</span>
              ))}
            </div>

            <button
              type="button"
              onClick={scrollToTop}
              className="group mt-2 inline-flex w-fit max-w-full items-center gap-2 text-sm break-words text-[var(--wm-muted)] transition-colors hover:text-[var(--wm-accent)]"
            >
              <ArrowUp
                className="size-4 shrink-0 transition-transform duration-300 group-hover:-translate-y-0.5"
                aria-hidden="true"
              />
              {COPY.upLabel}
            </button>
          </Reveal>
        </div>


        {/* Низ подвала: реквизиты, копирайт и авторство сайта. */}
        <div className="flex min-w-0 flex-col gap-6 border-t border-[color-mix(in_oklab,var(--wm-ink)_10%,transparent)] pt-8 text-sm text-[var(--wm-muted)] lg:flex-row lg:items-end lg:justify-between">
          <div className="flex min-w-0 flex-col gap-2">
            <BrandMark withWordmark={false} className="gap-2" />
            <p className="min-w-0 max-w-xl leading-relaxed break-words hyphens-auto">
              {BAKERY.legalName} · УНП {BAKERY.unp} · юр. адрес:{" "}
              <span className="break-words">{BAKERY.legalAddress}</span> · фактический адрес:{" "}
              <span className="break-words">{BAKERY.actualAddress}</span>
            </p>
          </div>

          <div className="flex min-w-0 flex-col items-start gap-2 lg:items-end">
            <span className="num break-words">© {year} {BAKERY.legalName}</span>
            <span className="max-w-md text-xs leading-relaxed break-words">
              Сайт-визитка: без цен и корзины. Все кадры — реальные снимки пекарни
              и фасада в Долгиново.
            </span>
            {/* Авторство разработки — отдельная строка под копирайтом. */}
            <span className="max-w-md text-xs leading-relaxed break-words">
              {COPY.authorCredit}
            </span>
          </div>
        </div>
      </div>
    </footer>
  );
}

