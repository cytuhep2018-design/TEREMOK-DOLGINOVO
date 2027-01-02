"use client";

/**
 * ══════════════════════════════════════════════════════════════════════════
 * STICKY MOBILE BAR — нижняя фиксированная панель на мобильном
 * ══════════════════════════════════════════════════════════════════════════
 * Пока пользователь не добрался до подвала, телефон пекарни держится внизу
 * экрана: один тап — и пекарня на связи. Панель живёт только на мобильном
 * (до `md`), прячется, когда открыто полноэкранное меню, и уползает за нижнюю
 * кромку, как только в зоне видимости появляется подвал-контакты: реквизиты
 * ООО «ГРЕС-плюс» в самом низу страницы панель перекрывать не должна.
 * Компенсирует панель `pb-24 md:pb-0` на `<main>` (см. src/app/page.tsx).
 * ══════════════════════════════════════════════════════════════════════════
 */

import { useEffect, useState } from "react";
import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import { MapPin, PhoneCall } from "lucide-react";
import { useScrollTo } from "@/components/motion/LenisProvider";
import { BAKERY, SECTION_IDS } from "@/data/teremok";
import { onMetrikaLinkClick, trackPhoneClick } from "@/lib/metrika";
import { cn, pickPhone, toPhoneHref } from "@/lib/utils";

/** Заказ принимается только звонком: панель ведёт на номер канала «Заказы». */
const ORDER_PHONE = pickPhone(BAKERY.phones, "order");

/** Маршрут в картах: Яндекс как основной провайдер. */
const PRIMARY_ROUTE = BAKERY.routes[0];

/** Сколько экранов держим панель до подвала: 160px нижнего края футера. */
const FOOTER_MARGIN_PX = 160;

export function StickyMobileBar() {
  const reducedMotion = useReducedMotion();
  const [hidden, setHidden] = useState(false);

  const { scrollToId } = useScrollTo();

  /* Панель уходит, когда подвал-контакты уже на экране: IntersectionObserver
     следит за нижним краем футера и не даёт панели лечь на реквизиты. */
  useEffect(() => {
    const footer = document.getElementById(SECTION_IDS.contacts);
    if (!footer) return;

    const observer = new IntersectionObserver(
      ([entry]) => setHidden(entry.isIntersecting),
      { rootMargin: `0px 0px ${FOOTER_MARGIN_PX}px 0px`, threshold: 0 },
    );

    observer.observe(footer);
    return () => observer.disconnect();
  }, []);

  return (
    <AnimatePresence>
      {!hidden ? (
        <motion.div
          initial={reducedMotion ? false : { y: 80, opacity: 0 }}
          animate={{ y: 0, opacity: 1 }}
          exit={{ y: 80, opacity: 0 }}
          transition={{ duration: 0.4, ease: [0.16, 1, 0.3, 1] }}
          className="fixed inset-x-0 bottom-0 z-[70] px-3 pb-[max(0.75rem,env(safe-area-inset-bottom))] md:hidden"
        >
          <div className="mx-auto flex w-full max-w-[480px] items-center gap-2 rounded-full border border-[color-mix(in_oklab,var(--wm-ink)_14%,transparent)] bg-[color-mix(in_oklab,var(--wm-bg)_86%,transparent)] p-2 shadow-[0_22px_60px_-26px_var(--wm-glow)] backdrop-blur-xl">
            <a
              href={toPhoneHref(ORDER_PHONE.number)}
              onClick={() => trackPhoneClick("cakes")}
              aria-label={`Позвонить в пекарню: ${ORDER_PHONE.display}`}
              className="num flex min-w-0 flex-1 items-center justify-center gap-2 rounded-full bg-[var(--wm-accent)] px-4 py-3 text-sm font-semibold text-night-950"
            >
              <PhoneCall className="size-4 shrink-0" aria-hidden="true" />
              {ORDER_PHONE.display}
            </a>

            <button
              type="button"
              onClick={() => scrollToId(SECTION_IDS.location)}
              aria-label="Как добраться до пекарни"
              className={cn(
                "flex size-11 shrink-0 items-center justify-center rounded-full",
                "border border-[color-mix(in_oklab,var(--wm-ink)_16%,transparent)] text-[var(--wm-muted)]",
                "transition-colors hover:border-[var(--wm-accent)] hover:text-[var(--wm-accent)]",
              )}
            >
              <MapPin className="size-5" aria-hidden="true" />
            </button>

            {PRIMARY_ROUTE ? (
              <a
                href={PRIMARY_ROUTE.href}
                onClick={() => onMetrikaLinkClick("click_map")}
                target="_blank"
                rel="noreferrer noopener"
                aria-label={`Построить маршрут: ${PRIMARY_ROUTE.label}`}
                className="flex size-11 shrink-0 items-center justify-center rounded-full border border-[color-mix(in_oklab,var(--wm-ink)_16%,transparent)] text-[var(--wm-muted)] transition-colors hover:border-[var(--wm-accent)] hover:text-[var(--wm-accent)]"
              >
                <MapPin className="size-5 rotate-45" aria-hidden="true" />
              </a>
            ) : null}
          </div>
        </motion.div>
      ) : null}
    </AnimatePresence>
  );
}
