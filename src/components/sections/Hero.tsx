"use client";

/**
 * ══════════════════════════════════════════════════════════════════════════
 * ПЕРВЫЙ ЭКРАН — витрина пекарни
 * ══════════════════════════════════════════════════════════════════════════
 * Кадр витрины едет за прокруткой медленнее текста (Parallax), заголовок
 * собирается по словам из-под маски, пояснение — построчно (LineMaskText).
 *
 * Статус «Открыто сейчас» приходит из внешнего стора часов (useSyncExternalStore
 * внутри StatusNowOpen): серверный байт отдаёт нейтральный скелетон, поэтому
 * гидрация не мигает и new Date() не считается нестабильным значением prerender.
 *
 * Заявка открывается через useOrder(): модалка живёт в layout, а первый экран
 * только говорит, какой сценарий нужен.
 * ══════════════════════════════════════════════════════════════════════════
 */

import Image from "next/image";
import { ArrowDown, Navigation, PhoneCall } from "lucide-react";
import { Counter } from "@/components/motion/Counter";
import { LineMaskText } from "@/components/motion/LineMaskText";
import { MagneticButton } from "@/components/motion/MagneticButton";
import { Marquee } from "@/components/motion/Marquee";
import { Parallax } from "@/components/motion/Parallax";
import { Reveal } from "@/components/motion/Reveal";
import { SplitText } from "@/components/motion/SplitText";
import { useScrollTo } from "@/components/motion/LenisProvider";
import { useOrder } from "@/components/sections/OrderModal";
import { Icon } from "@/components/ui/Icon";
import { Kicker } from "@/components/ui/Kicker";
import { StatusNowOpen } from "@/components/ui/StatusNowOpen";
import {
  BAKERY,
  DEFAULT_ORDER_SCENARIO,
  MARQUEE_WORDS,
  SECTION_COPY,
  SECTION_IDS,
} from "@/data/teremok";
import { pickPhone, splitSentences, toPhoneHref } from "@/lib/utils";

/** Основной номер пекарни: он же «наличие и график». */
const MAIN_PHONE = pickPhone(BAKERY.phones, "main");

/** Ближайшая к первому экрану карта — Яндекс, он в регионе привычнее. */
const PRIMARY_ROUTE = BAKERY.routes[0];

/** Лид-абзац на три строки: каждая выезжает из-под своей маски. */
const LEAD_LINES = splitSentences(BAKERY.description, 3);

/** Первый экран: витрина, статус работы, заявка, адрес и живые счётчики. */
export function Hero() {
  const { open } = useOrder();
  const { scrollToId } = useScrollTo();

  return (
    <section
      id={SECTION_IDS.hero}
      className="relative isolate flex min-h-[100svh] flex-col overflow-hidden pt-[var(--header-height)]"
    >
      {/* Кадр витрины: медленный параллакс + лёгкое наращивание масштаба. */}
      <Parallax
        className="absolute inset-0 -z-20"
        y={70}
        scale={0.08}
        offset={["start start", "end start"]}
      >
        <Image
          src={BAKERY.hero.src}
          alt={BAKERY.hero.alt}
          width={BAKERY.hero.width}
          height={BAKERY.hero.height}
          priority
          sizes="100vw"
          className="size-full object-cover object-center"
        />
      </Parallax>

      {/* Затемнение: текст читается и на светлой витрине, и на тёмном цехе. */}
      <span
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 -z-10 bg-gradient-to-b from-night-950/90 via-night-950/70 to-night-950"
      />
      <span
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 -z-10 bg-[radial-gradient(120%_78%_at_14%_8%,color-mix(in_oklab,var(--wm-accent)_18%,transparent),transparent_58%)]"
      />

      <div className="mx-auto flex w-full max-w-[1480px] flex-1 flex-col justify-between gap-12 px-4 pt-10 pb-8 sm:px-6 lg:px-10 lg:pt-14">
        <div className="flex flex-col gap-9">
          <Reveal from="up" className="flex flex-wrap items-center gap-4">
            <Kicker index={SECTION_COPY.hero.kickerIndex}>
              {`${BAKERY.kind} · ${BAKERY.shortAddress}`}
            </Kicker>
            <StatusNowOpen showClock size="sm" />
            <span className="hidden items-center gap-2 text-xs tracking-[0.14em] text-[var(--wm-muted)] uppercase lg:inline-flex">
              <Icon name="sparkles" className="size-3.5 text-[var(--wm-accent)]" />
              {SECTION_COPY.hero.previewLabel}
            </span>
          </Reveal>

          <div className="flex flex-col gap-8">
            <SplitText
              text={BAKERY.tagline}
              delay={0.08}
              stagger={0.055}
              className="max-w-[20ch] text-[clamp(2.4rem,6.6vw,5.2rem)] leading-[0.98] font-extrabold tracking-[-0.015em]"
            />
            <LineMaskText
              lines={LEAD_LINES}
              delay={0.42}
              className="flex max-w-2xl flex-col gap-1.5 text-[1.02rem] leading-relaxed text-[var(--wm-muted)] sm:text-[1.12rem]"
            />
          </div>

          <Reveal from="up" delay={0.6} className="flex flex-wrap items-center gap-3">
            <MagneticButton
              onClick={() => open(DEFAULT_ORDER_SCENARIO)}
              strength={20}
              iconLeft={<Icon name="cake-slice" className="size-4" />}
            >
              {BAKERY.ctaLabel}
            </MagneticButton>

            <MagneticButton
              href={toPhoneHref(MAIN_PHONE.number)}
              variant="outline"
              strength={16}
              iconLeft={<PhoneCall className="size-4" strokeWidth={1.9} aria-hidden="true" />}
              ariaLabel={`${SECTION_COPY.hero.phoneLabel}: ${MAIN_PHONE.display}`}
            >
              <span className="num">{MAIN_PHONE.display}</span>
            </MagneticButton>

            <a
              href={PRIMARY_ROUTE.href}
              target="_blank"
              rel="noreferrer noopener"
              className="inline-flex items-center gap-2.5 rounded-full border border-[color-mix(in_oklab,var(--wm-ink)_14%,transparent)] px-4 py-2.5 text-sm text-[var(--wm-muted)] transition-colors hover:border-[var(--wm-accent)] hover:text-[var(--wm-accent)]"
            >
              <Navigation className="size-4" aria-hidden="true" />
              {SECTION_COPY.hero.routeLabel}
            </a>
          </Reveal>
        </div>

        {/* Нижняя полоса: адрес, живые счётчики и бегущая строка ремесла. */}
        <div className="flex flex-col gap-8">
          <Reveal
            from="up"
            delay={0.2}
            className="grid gap-8 border-t border-[color-mix(in_oklab,var(--wm-ink)_10%,transparent)] pt-8 sm:grid-cols-2 lg:grid-cols-[1.35fr_repeat(3,minmax(0,1fr))]"
          >
            <div className="flex items-start gap-3.5">
              <span className="mt-0.5 flex size-10 shrink-0 items-center justify-center rounded-full border border-[color-mix(in_oklab,var(--wm-accent)_35%,transparent)] text-[var(--wm-accent)]">
                <Icon name="map-pin" className="size-4.5" />
              </span>
              <span className="flex flex-col gap-1.5">
                <span className="text-[0.62rem] tracking-[0.24em] text-[var(--wm-muted)] uppercase">
                  {SECTION_COPY.hero.addressLabel}
                </span>
                <span className="max-w-xs text-[0.98rem] leading-snug font-semibold text-[var(--wm-ink)]">
                  {BAKERY.actualAddress}
                </span>
                <button
                  type="button"
                  onClick={() => scrollToId(SECTION_IDS.location)}
                  className="w-fit text-xs text-[var(--wm-muted)] underline decoration-dotted underline-offset-4 transition-colors hover:text-[var(--wm-accent)]"
                >
                  {SECTION_COPY.location.routeLabel}
                </button>
              </span>
            </div>

            {BAKERY.facts.map((fact) => (
              <Counter key={fact.label} fact={fact} className="lg:pl-2" />
            ))}
          </Reveal>

          <div className="flex flex-col gap-5">
            <Marquee
              items={MARQUEE_WORDS}
              duration={46}
              itemClassName="text-[var(--wm-muted)]"
            />
            <div className="flex items-center justify-between gap-4">
              <button
                type="button"
                onClick={() => scrollToId(SECTION_IDS.craft)}
                className="group inline-flex items-center gap-3 text-[0.62rem] tracking-[0.3em] text-[var(--wm-muted)] uppercase transition-colors hover:text-[var(--wm-accent)]"
              >
                <ArrowDown
                  className="size-4 transition-transform duration-500 group-hover:translate-y-1"
                  aria-hidden="true"
                />
                {SECTION_COPY.hero.scrollHint}
              </button>
              <span className="num hidden text-[0.62rem] tracking-[0.22em] text-[var(--wm-muted)] uppercase sm:inline">
                GPS {BAKERY.geo.value}
              </span>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
