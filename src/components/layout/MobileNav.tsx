"use client";

import { useEffect, useRef } from "react";
import { AnimatePresence, motion, useReducedMotion, type Variants } from "framer-motion";
import { ArrowUpRight, X } from "lucide-react";
import { BrandMark } from "@/components/ui/BrandMark";
import { PhoneLink } from "@/components/ui/PhoneLink";
import { StatusNowOpen } from "@/components/ui/StatusNowOpen";
import { MagneticButton } from "@/components/motion/MagneticButton";
import { useLockBodyScroll } from "@/lib/hooks/useLockBodyScroll";
import { BAKERY, NAV_SECTIONS } from "@/data/teremok";
import { trackPhoneClick } from "@/lib/metrika";
import { cn, pickPhone, toPhoneHref } from "@/lib/utils";
import type { NavItem } from "@/types/teremok";

interface MobileNavProps {
  open: boolean;
  onClose: () => void;
  /** Прокрутка к экрану одностраничника через Lenis. */
  onSelectAnchor: (anchor: string) => void;
  items?: NavItem[];
}

const container: Variants = {
  hidden: {},
  visible: { transition: { staggerChildren: 0.06, delayChildren: 0.12 } },
  exit: { transition: { staggerChildren: 0.03, staggerDirection: -1 } },
};

const item: Variants = {
  hidden: { opacity: 0, y: 34 },
  visible: { opacity: 1, y: 0, transition: { duration: 0.55, ease: [0.16, 1, 0.3, 1] } },
  exit: { opacity: 0, y: 18, transition: { duration: 0.25 } },
};

/** Полноэкранное меню: экраны пекарни, телефоны, статус работы и кнопка заявки. */
export function MobileNav({
  open,
  onClose,
  onSelectAnchor,
  items = NAV_SECTIONS,
}: MobileNavProps) {
  const reducedMotion = useReducedMotion();
  const panelRef = useRef<HTMLDivElement | null>(null);
  const firstLinkRef = useRef<HTMLButtonElement | null>(null);

  useLockBodyScroll(open);

  useEffect(() => {
    if (!open) return;

    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") onClose();
    };

    window.addEventListener("keydown", onKeyDown);
    const focusTimer = window.setTimeout(() => firstLinkRef.current?.focus(), 220);

    return () => {
      window.removeEventListener("keydown", onKeyDown);
      clearTimeout(focusTimer);
    };
  }, [open, onClose]);

  return (
    <AnimatePresence>
      {open ? (
        <motion.div
          className="fixed inset-0 z-[85] lg:hidden"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.3 }}
          role="dialog"
          aria-modal="true"
          aria-label={`Меню ${BAKERY.name} — пекарня и кондитерская`}
        >
          <button
            type="button"
            aria-label="Закрыть меню"
            onClick={onClose}
            className="absolute inset-0 h-full w-full cursor-default bg-night-950/85 backdrop-blur-2xl"
            tabIndex={-1}
          />

          <motion.div
            ref={panelRef}
            data-lenis-prevent
            variants={container}
            initial={reducedMotion ? false : "hidden"}
            animate="visible"
            exit="exit"
            className="relative flex h-full flex-col justify-between overflow-y-auto px-6 py-6"
          >
            <div className="flex items-center justify-between">
              <BrandMark subtitle="меню" />
              <button
                type="button"
                onClick={onClose}
                aria-label="Закрыть меню"
                className="flex size-11 items-center justify-center rounded-full border border-[color-mix(in_oklab,var(--wm-ink)_16%,transparent)] text-[var(--wm-ink)] transition-colors hover:border-[var(--wm-accent)] hover:text-[var(--wm-accent)]"
              >
                <X className="size-5" aria-hidden="true" />
              </button>
            </div>

            <nav className="flex flex-col gap-1 py-10">
              {items.map((section, index) => (
                <motion.button
                  key={section.anchor}
                  variants={item}
                  ref={index === 0 ? firstLinkRef : undefined}
                  type="button"
                  onClick={() => onSelectAnchor(section.anchor)}
                  className={cn(
                    "group flex items-center justify-between gap-4 border-b border-[color-mix(in_oklab,var(--wm-ink)_10%,transparent)] py-4 text-left",
                    "text-[var(--wm-ink)] transition-colors hover:text-[var(--wm-accent)]",
                  )}
                >
                  <span className="flex items-baseline gap-4">
                    <span className="num text-xs text-[var(--wm-muted)]">
                      {String(index + 1).padStart(2, "0")}
                    </span>
                    <span className="min-w-0 font-display text-xl font-bold tracking-tight break-words sm:text-2xl">
                      {section.label}
                    </span>
                  </span>
                  <ArrowUpRight
                    className="size-5 shrink-0 text-[var(--wm-muted)] transition-all duration-300 group-hover:translate-x-0.5 group-hover:-translate-y-0.5 group-hover:text-[var(--wm-accent)]"
                    aria-hidden="true"
                  />
                </motion.button>
              ))}
            </nav>

            <div className="flex flex-col gap-4 pb-2 break-words">
              <StatusNowOpen size="sm" showClock />

              <MagneticButton
                fullWidth
                size="sm"
                href={toPhoneHref(pickPhone(BAKERY.phones, "order").number)}
                onClick={() => {
                  trackPhoneClick("cakes");
                  onClose();
                }}
                ariaLabel={`Позвонить в пекарню: ${pickPhone(BAKERY.phones, "order").display}`}
              >
                {BAKERY.ctaLabel}
              </MagneticButton>

              <div className="flex flex-col gap-1">
                {BAKERY.phones.map((phone) => (
                  <PhoneLink key={phone.id} channel={phone} variant="compact" />
                ))}
              </div>

              <p className="text-sm leading-relaxed text-[var(--wm-muted)]">
                {BAKERY.actualAddress} · {BAKERY.geo.plusCode}
              </p>
            </div>
          </motion.div>
        </motion.div>
      ) : null}
    </AnimatePresence>
  );
}
