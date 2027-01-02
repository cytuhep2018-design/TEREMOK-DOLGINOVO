"use client";

/**
 * ══════════════════════════════════════════════════════════════════════════
 * ШАПКА — фиксированная навигация одностраничника пекарни
 * ══════════════════════════════════════════════════════════════════════════
 * Прозрачная над первым экраном, тёплое стекло — как только страница
 * сдвинулась с места. Пункты меню катят к экранам через Lenis, активный
 * экран подсвечивается пилюлей с общим layoutId, а справа живут телефон и
 * кнопка заявки, которая открывает модалку в нужном сценарии.
 * ══════════════════════════════════════════════════════════════════════════
 */

import { useState } from "react";
import { motion, useMotionValueEvent, useScroll } from "framer-motion";
import { CalendarClock, Menu, PhoneCall } from "lucide-react";
import { MobileNav } from "@/components/layout/MobileNav";
import { MagneticButton } from "@/components/motion/MagneticButton";
import { useScrollTo } from "@/components/motion/LenisProvider";
import { BrandMark } from "@/components/ui/BrandMark";
import { BAKERY, NAV_SECTIONS, SPY_SECTION_IDS } from "@/data/teremok";
import { trackPhoneClick } from "@/lib/metrika";
import { useActiveSection } from "@/lib/hooks/useActiveSection";
import { useMounted } from "@/lib/hooks/useMounted";
import { cn, pickPhone, toPhoneHref } from "@/lib/utils";

const MAIN_PHONE = pickPhone(BAKERY.phones, "main");

export function Header() {
  const [scrolled, setScrolled] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);

  const { scrollY } = useScroll();
  useMotionValueEvent(scrollY, "change", (value) => setScrolled(value > 28));

  const { scrollToId, scrollToTop } = useScrollTo();
  const activeSection = useActiveSection(SPY_SECTION_IDS);

  /** Въезд шапки стартует только на клиенте: в статическом HTML она видима. */
  const mounted = useMounted();

  const goAnchor = (anchor: string) => {
    if (!anchor) return;
    scrollToId(anchor);
    setMenuOpen(false);
  };

  const goTop = () => {
    scrollToTop();
    setMenuOpen(false);
  };

  return (
    <>
      <motion.header
        initial={mounted ? { y: -80, opacity: 0 } : undefined}
        animate={{ y: 0, opacity: 1 }}
        transition={{ duration: 0.7, ease: [0.16, 1, 0.3, 1], delay: 0.15 }}
        className={cn(
          "fixed inset-x-0 top-0 z-[90] transition-all duration-500",
          scrolled
            ? "border-b border-[color-mix(in_oklab,var(--wm-ink)_10%,transparent)] bg-[color-mix(in_oklab,var(--wm-bg)_78%,transparent)] backdrop-blur-xl"
            : "border-b border-transparent bg-transparent",
        )}
      >
        <div className="mx-auto flex h-[var(--header-height)] w-full max-w-[1480px] items-center justify-between gap-3 overflow-hidden px-3 sm:gap-6 sm:px-6 lg:px-10">
          <button
            type="button"
            onClick={goTop}
            aria-label={`${BAKERY.name} — в начало страницы`}
            className="flex min-w-0 items-center"
          >
            <BrandMark subtitle={BAKERY.shortAddress} />
          </button>

          <nav className="hidden items-center gap-1 lg:flex" aria-label="Разделы пекарни">
            {NAV_SECTIONS.map((section) => {
              const isActive = activeSection === section.anchor;

              return (
                <button
                  key={section.anchor}
                  type="button"
                  onClick={() => goAnchor(section.anchor)}
                  aria-current={isActive ? "true" : undefined}
                  className={cn(
                    "relative rounded-full px-3.5 py-2 text-sm transition-colors duration-300",
                    isActive
                      ? "text-[var(--wm-accent)]"
                      : "text-[var(--wm-muted)] hover:text-[var(--wm-ink)]",
                  )}
                >
                  {isActive ? (
                    <motion.span
                      layoutId="header-nav-active"
                      transition={{ type: "spring", stiffness: 320, damping: 30 }}
                      className="absolute inset-0 -z-10 rounded-full bg-[var(--wm-accent-soft)]"
                    />
                  ) : null}
                  {section.label}
                </button>
              );
            })}
          </nav>

          <div className="flex min-w-0 items-center gap-2 sm:gap-3">
            <a
              href={toPhoneHref(MAIN_PHONE.number)}
              onClick={() => trackPhoneClick("bakery")}
              aria-label={`Позвонить: ${MAIN_PHONE.display}`}
              className="num hidden items-center gap-2 rounded-full border border-[color-mix(in_oklab,var(--wm-ink)_14%,transparent)] px-3.5 py-2 text-sm text-[var(--wm-muted)] transition-colors hover:border-[var(--wm-accent)] hover:text-[var(--wm-accent)] xl:inline-flex"
            >
              <PhoneCall className="size-4" aria-hidden="true" />
              {MAIN_PHONE.display}
            </a>

            <MagneticButton
              href={toPhoneHref(MAIN_PHONE.number)}
              onClick={() => trackPhoneClick("bakery")}
              size="sm"
              className="hidden md:inline-flex"
              ariaLabel={`Позвонить в пекарню: ${MAIN_PHONE.display}`}
              iconLeft={<CalendarClock className="size-4" aria-hidden="true" />}
            >
              {BAKERY.ctaLabel}
            </MagneticButton>

            <button
              type="button"
              onClick={() => setMenuOpen((value) => !value)}
              aria-label={menuOpen ? "Закрыть меню" : "Открыть меню"}
              aria-expanded={menuOpen}
              className="flex size-11 items-center justify-center rounded-full border border-[color-mix(in_oklab,var(--wm-ink)_16%,transparent)] text-[var(--wm-ink)] transition-colors hover:border-[var(--wm-accent)] hover:text-[var(--wm-accent)] lg:hidden"
            >
              <Menu className="size-5" aria-hidden="true" />
            </button>
          </div>
        </div>
      </motion.header>

      <MobileNav open={menuOpen} onClose={() => setMenuOpen(false)} onSelectAnchor={goAnchor} />
    </>
  );
}
