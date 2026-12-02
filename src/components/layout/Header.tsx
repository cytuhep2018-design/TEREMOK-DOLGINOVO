"use client";

import { useState } from "react";
import { motion, useMotionValueEvent, useScroll } from "framer-motion";
import { Menu, PhoneCall } from "lucide-react";
import { BrandMark } from "@/components/ui/BrandMark";
import { MobileNav } from "@/components/layout/MobileNav";
import { MagneticButton } from "@/components/motion/MagneticButton";
import { useScrollTo } from "@/components/motion/LenisProvider";
import { useWorld } from "@/components/motion/WorldThemeProvider";
import { useBooking } from "@/components/sections/BookingModal";
import { useActiveSection } from "@/lib/hooks/useActiveSection";
import { COMPLEX, NAV_SECTIONS, SECTION_IDS, SPY_SECTION_IDS } from "@/data/teremok";
import { cn, pickPhone, toPhoneHref } from "@/lib/utils";
import type { DirectionId } from "@/types/teremok";

const MAIN_PHONE = pickPhone(COMPLEX.phones, "main");

/**
 * Фиксированная шапка: прозрачная на первом экране, стекло — после прокрутки.
 * Наведение на пункт мира подсвечивает его палитру, клик катит к «Мирам».
 */
export function Header() {
  const [scrolled, setScrolled] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);

  const { scrollY } = useScroll();
  useMotionValueEvent(scrollY, "change", (value) => setScrolled(value > 28));

  const { scrollToId, scrollToTop } = useScrollTo();
  const { activeWorld, setActiveWorld } = useWorld();
  const activeSection = useActiveSection(SPY_SECTION_IDS);
  const { open: openBooking } = useBooking();

  const openWorld = (id: DirectionId) => {
    setActiveWorld(id);
    scrollToId(SECTION_IDS.worlds);
    setMenuOpen(false);
  };

  const goAnchor = (anchor: string) => {
    if (!anchor) return;
    setActiveWorld(null);
    scrollToId(anchor);
    setMenuOpen(false);
  };

  return (
    <>
      <motion.header
        initial={{ y: -80, opacity: 0 }}
        animate={{ y: 0, opacity: 1 }}
        transition={{ duration: 0.7, ease: [0.16, 1, 0.3, 1], delay: 0.15 }}
        className={cn(
          "fixed inset-x-0 top-0 z-[90] transition-all duration-500",
          scrolled
            ? "border-b border-[color-mix(in_oklab,var(--wm-ink)_10%,transparent)] bg-[color-mix(in_oklab,var(--wm-bg)_78%,transparent)] backdrop-blur-xl"
            : "border-b border-transparent bg-transparent",
        )}
      >
        <div className="mx-auto flex h-[var(--header-height)] w-full max-w-[1480px] items-center justify-between gap-6 px-4 sm:px-6 lg:px-10">
          <button
            type="button"
            onClick={scrollToTop}
            aria-label="ТЕРЕМОК — в начало страницы"
            className="flex items-center"
          >
            <BrandMark subtitle="Долгиново · Советская, 2А" />
          </button>

          <nav className="hidden items-center gap-1 lg:flex" aria-label="Разделы сайта">
            {NAV_SECTIONS.map((section) => {
              const isActive =
                section.kind === "world"
                  ? activeWorld === section.world
                  : activeSection === section.anchor;

              return (
                <button
                  key={`${section.kind}-${section.world ?? section.anchor}`}
                  type="button"
                  onClick={() =>
                    section.kind === "world" && section.world
                      ? openWorld(section.world)
                      : goAnchor(section.anchor ?? "")
                  }
                  onMouseEnter={
                    section.kind === "world" && section.world
                      ? () => setActiveWorld(section.world as DirectionId)
                      : () => setActiveWorld(null)
                  }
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

          <div className="flex items-center gap-2 sm:gap-3">
            <a
              href={toPhoneHref(MAIN_PHONE.number)}
              aria-label={`Позвонить: ${MAIN_PHONE.display}`}
              className="num hidden items-center gap-2 rounded-full border border-[color-mix(in_oklab,var(--wm-ink)_14%,transparent)] px-3.5 py-2 text-sm text-[var(--wm-muted)] transition-colors hover:border-[var(--wm-accent)] hover:text-[var(--wm-accent)] xl:inline-flex"
            >
              <PhoneCall className="size-4" aria-hidden="true" />
              {MAIN_PHONE.display}
            </a>

            <MagneticButton
              onClick={() => openBooking("complex")}
              size="sm"
              className="hidden sm:inline-flex"
              ariaLabel="Открыть форму заявки в комплекс Теремок"
            >
              Забронировать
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

      <MobileNav
        open={menuOpen}
        onClose={() => setMenuOpen(false)}
        onSelectWorld={openWorld}
        onSelectAnchor={goAnchor}
      />
    </>
  );
}
