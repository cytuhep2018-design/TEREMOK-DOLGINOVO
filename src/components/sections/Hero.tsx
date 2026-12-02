"use client";

import { useRef } from "react";
import Image from "next/image";
import {
  motion,
  useMotionTemplate,
  useMotionValue,
  useReducedMotion,
  useScroll,
  useSpring,
  useTransform,
} from "framer-motion";
import {
  ArrowDown,
  ArrowRight,
  MapPin,
  Navigation,
  Sparkles,
} from "lucide-react";
import { useScrollTo } from "@/components/motion/LenisProvider";
import { LineMaskText } from "@/components/motion/LineMaskText";
import { MagneticButton } from "@/components/motion/MagneticButton";
import { Marquee } from "@/components/motion/Marquee";
import { SplitText } from "@/components/motion/SplitText";
import { useWorld } from "@/components/motion/WorldThemeProvider";
import { useBooking } from "@/components/sections/BookingModal";
import { DirectionQuickDock } from "@/components/sections/DirectionQuickDock";
import { GlassPanel } from "@/components/ui/GlassPanel";
import { Icon } from "@/components/ui/Icon";
import { Kicker } from "@/components/ui/Kicker";
import { StatusNowOpen } from "@/components/ui/StatusNowOpen";
import {
  COMPLEX,
  DIRECTION_BY_ID,
  MARQUEE_WORDS,
  SECTION_IDS,
} from "@/data/teremok";
import { useMouseParallax } from "@/lib/hooks/useMouseParallax";
import { cn, pickPhone, resolveAnchor, toPhoneHref } from "@/lib/utils";
import type { DirectionId } from "@/types/teremok";

/** Силуэт крыш для нижнего бордюра первого экрана. */
const SKYLINE_ROOF =
  "M0 96 60 60l60 36 54-30 56 30 48-24 52 24 62-42 58 42 70-34 66 34 48-18 46 18 54-28 52 28 60-36 66 36 70-24 64 24 62-34 58 34 62-16 58 16";
const SKYLINE_BODY = `${SKYLINE_ROOF}V120H0Z`;
const SKYLINE_VIEWBOX = "0 0 1286 120";

const EASE_OUT_EXPO: [number, number, number, number] = [0.16, 1, 0.3, 1];

/** Мир, который показан на карточке-интриге справа от заголовка. */
const PREVIEW_WORLD_ID: DirectionId = "banquet";

/** Лид комплекса режем на строки: каждая выезжает из-под своей маски. */
function leadLines(text: string): string[] {
  return text
    .split(". ")
    .map((part) => (part.endsWith(".") ? part : `${part}.`))
    .filter(Boolean)
    .slice(0, 2);
}

export function Hero() {
  const reducedMotion = useReducedMotion() ?? false;
  const { scrollToId } = useScrollTo();
  const { activeWorld, setActiveWorld } = useWorld();

  const sectionRef = useRef<HTMLElement | null>(null);
  const { scrollYProgress } = useScroll({
    target: sectionRef,
    offset: ["start start", "end start"],
  });

  const smoothProgress = useSpring(scrollYProgress, {
    stiffness: 120,
    damping: 30,
    mass: 0.5,
  });

  /* При prefers-reduced-motion все скролл-слои получают ноль: параллакс
     выключен, но порядок вызовов хуков остаётся неизменным. */
  const idle = useMotionValue(0);
  const progress = reducedMotion ? idle : smoothProgress;

  const facadeShift = useTransform(progress, (value) => value * 64);
  const skylineShift = useTransform(progress, (value) => value * -28);
  const contentShift = useTransform(progress, (value) => value * -52);
  const contentOpacity = useTransform(progress, [0, 0.5, 0.85], [1, 0.7, 0]);
  const zoom = useTransform(progress, (value) => 1 + value * 0.08);

  /* Курсорные слои: карточка-интрига едет навстречу, рампа следует за ним. */
  const { x: pointerX, y: pointerY } = useMouseParallax({ enabled: !reducedMotion });
  const cardX = useTransform(pointerX, (value) => value * -24);
  const cardY = useTransform(pointerY, (value) => value * -18);
  const rampX = useTransform(pointerX, (value) => `${52 + value * 14}%`);
  const ramp = useMotionTemplate`radial-gradient(58% 58% at ${rampX} 26%, var(--wm-accent-soft), transparent 68%)`;

  const { open: openBooking } = useBooking();

  const facade = COMPLEX.facade[0];
  const mainPhone = pickPhone(COMPLEX.phones, "main");
  const route = COMPLEX.routes.find((item) => item.provider === "yandex") ?? COMPLEX.routes[0];
  const preview = DIRECTION_BY_ID[PREVIEW_WORLD_ID];
  const activeDirection = activeWorld ? DIRECTION_BY_ID[activeWorld] : null;

  const openWorlds = () => {
    setActiveWorld(null);
    scrollToId(resolveAnchor(SECTION_IDS.worlds, SECTION_IDS.contacts));
  };

  const openPreview = () => {
    setActiveWorld(preview.id);
    scrollToId(resolveAnchor(preview.anchor, SECTION_IDS.worlds));
  };

  return (
    <section
      id={SECTION_IDS.hero}
      ref={sectionRef}
      className="relative isolate flex min-h-[100svh] flex-col overflow-hidden bg-[var(--wm-bg)]"
    >
      {/* Слой 1. Реальный фасад «Теремка»: при прокрутке уходит вниз и наезжает. */}
      <motion.div
        style={{ y: facadeShift, scale: zoom }}
        className="absolute inset-0 -z-40 will-change-transform"
      >
        <Image
          src={facade.src}
          alt={facade.alt}
          fill
          priority
          sizes="100vw"
          className="object-cover motion-safe:animate-ken-burns"
        />
      </motion.div>

      {/* Слой 2. Ночь комплекса поверх фотографии — текст читается всегда. */}
      <div
        aria-hidden="true"
        className="absolute inset-0 -z-30 bg-[linear-gradient(180deg,rgba(7,6,10,0.8)_0%,rgba(7,6,10,0.55)_35%,rgba(7,6,10,0.95)_100%)]"
      />

      {/* Слой 3. Световая рампа за курсором, свечение мира и точечная сетка. */}
      <motion.div aria-hidden="true" style={{ background: ramp }} className="absolute inset-0 -z-20 opacity-80" />
      <div aria-hidden="true" className="scene-glow absolute inset-0 -z-20 opacity-70" />
      <div aria-hidden="true" className="dot-grid absolute inset-0 -z-20 opacity-25" />

      {/* Экран целиком: слева — кинетическая типографика, справа — карточка-интрига. */}
      <div className="relative z-10 mx-auto flex w-full max-w-[1480px] flex-1 flex-col justify-center gap-10 px-4 pt-[calc(var(--header-height)+3rem)] pb-6 sm:px-6 lg:px-10">
        <motion.div
          style={{ y: contentShift, opacity: contentOpacity }}
          className="grid items-end gap-12 lg:grid-cols-[minmax(0,1fr)_23rem]"
        >
          <div className="flex max-w-4xl flex-col gap-7">
            <motion.div
              initial={{ opacity: 0, y: 18 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.7, delay: 0.1, ease: EASE_OUT_EXPO }}
              className="flex flex-wrap items-center gap-3"
            >
              <Kicker index="00">{`${COMPLEX.name} · ${COMPLEX.shortAddress}`}</Kicker>
              <StatusNowOpen size="sm" showClock />
            </motion.div>

            <div className="flex flex-col gap-3">
              <SplitText
                text={COMPLEX.name}
                delay={0.18}
                stagger={0.09}
                className="text-glow text-[clamp(3.4rem,12vw,9.5rem)] leading-[0.86] font-extrabold tracking-[0.04em]"
              />
              <SplitText
                as="p"
                text={COMPLEX.tagline}
                delay={0.42}
                stagger={0.05}
                className="font-serif text-[clamp(1.35rem,3.4vw,2.6rem)] leading-tight font-medium italic text-[var(--wm-accent-2)]"
              />
            </div>

            <LineMaskText
              lines={leadLines(COMPLEX.description)}
              delay={0.7}
              stagger={0.14}
              onScroll={false}
              className="max-w-2xl text-base leading-relaxed text-[var(--wm-muted)] sm:text-lg"
            />

            <motion.ul
              initial={{ opacity: 0, y: 18 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.7, delay: 0.85, ease: EASE_OUT_EXPO }}
              className="flex flex-wrap items-center gap-x-10 gap-y-5"
            >
              {COMPLEX.facts.map((fact) => (
                <li key={fact.label} className="flex items-baseline gap-3">
                  <span className="num text-3xl font-extrabold text-[var(--wm-accent)] sm:text-4xl">
                    {fact.prefix ?? ""}
                    {fact.value}
                    {fact.suffix ?? ""}
                  </span>
                  <span className="max-w-[13rem] text-xs leading-snug text-[var(--wm-muted)]">
                    {fact.label}
                  </span>
                </li>
              ))}
            </motion.ul>

            <motion.div
              initial={{ opacity: 0, y: 18 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.7, delay: 1, ease: EASE_OUT_EXPO }}
              className="flex flex-wrap items-center gap-3 pt-1"
            >
              <MagneticButton
                size="lg"
                onClick={openWorlds}
                iconRight={<ArrowRight className="size-4 transition-transform duration-300 group-hover:translate-x-1" aria-hidden="true" />}
              >
                Посмотреть пять миров
              </MagneticButton>

              <MagneticButton
                size="lg"
                variant="glass"
                onClick={() => openBooking("bar")}
                iconLeft={<Icon name="calendar-heart" className="size-4" />}
                ariaLabel="Открыть форму заявки: столик в бар-клубе"
              >
                Забронировать вечер
              </MagneticButton>

              <MagneticButton
                size="lg"
                variant="outline"
                href={route.href}
                external
                iconLeft={<Navigation className="size-4" aria-hidden="true" />}
              >
                {route.label}
              </MagneticButton>
            </motion.div>

            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ duration: 0.8, delay: 1.15 }}
              className="flex flex-wrap items-center gap-x-6 gap-y-3 text-sm text-[var(--wm-muted)]"
            >
              <span className="inline-flex items-start gap-2">
                <MapPin className="mt-0.5 size-4 shrink-0 text-[var(--wm-accent)]" aria-hidden="true" />
                <span className="max-w-md">{COMPLEX.actualAddress}</span>
              </span>
              <a
                href={toPhoneHref(mainPhone.number)}
                className="num inline-flex items-center gap-2 transition-colors duration-300 hover:text-[var(--wm-accent)]"
              >
                <Sparkles className="size-4 shrink-0 text-[var(--wm-accent)]" aria-hidden="true" />
                {mainPhone.display} · {mainPhone.label}
              </a>
            </motion.div>
          </div>

          {/* Слой 4. Карточка-интрига: банкетный зал живёт своим параллаксом. */}
          <motion.div style={{ x: cardX, y: cardY }} className="hidden lg:block">
            <GlassPanel
              radius="2xl"
              glowEdge
              className={cn(
                "w-full transition-shadow duration-500",
                activeWorld === preview.id
                  ? "shadow-[0_40px_120px_-40px_var(--wm-glow)]"
                  : "shadow-[0_30px_90px_-50px_rgba(0,0,0,0.8)]",
              )}
            >
              <button
                type="button"
                onClick={openPreview}
                onMouseEnter={() => setActiveWorld(preview.id)}
                onFocus={() => setActiveWorld(preview.id)}
                aria-label={`${preview.name} — открыть мир`}
                className="group block w-full text-left"
              >
                <span className="relative block aspect-4/3 overflow-hidden">
                  <Image
                    src={preview.hero.src}
                    alt={preview.hero.alt}
                    fill
                    sizes="380px"
                    className="object-cover transition-transform duration-700 ease-out group-hover:scale-[1.06]"
                  />
                  <span
                    aria-hidden="true"
                    className="absolute inset-0 bg-gradient-to-t from-[var(--wm-bg)] via-[color-mix(in_oklab,var(--wm-bg)_25%,transparent)] to-transparent"
                  />
                  <span className="absolute inset-x-4 bottom-3 flex items-center gap-2 text-[var(--wm-accent-2)]">
                    <Icon name={preview.icon} className="size-4 shrink-0" />
                    <span className="text-[0.66rem] font-semibold tracking-[0.24em] uppercase">
                      {preview.tagline}
                    </span>
                  </span>
                </span>

                <span className="flex items-start justify-between gap-3 px-5 py-4">
                  <span className="flex flex-col gap-1">
                    <span className="font-display text-lg leading-tight font-bold text-[var(--wm-ink)]">
                      {preview.headline}
                    </span>
                    <span className="text-xs text-[var(--wm-muted)]">{preview.ctaLabel}</span>
                  </span>
                  <ArrowRight
                    className="size-5 shrink-0 text-[var(--wm-accent)] transition-transform duration-300 group-hover:translate-x-1"
                    aria-hidden="true"
                  />
                </span>
              </button>
            </GlassPanel>

            <p className="mt-4 text-xs leading-relaxed text-[var(--wm-muted)]">
              {activeDirection
                ? `Сейчас подсвечен: ${activeDirection.name}`
                : "Наведите на карточки ниже — весь комплекс перекрасится в свой мир"}
            </p>
          </motion.div>
        </motion.div>

        {/* Панель пяти миров: наведение меняет палитру всего сайта. */}
        <DirectionQuickDock />
      </div>

      {/* Нижняя кромка экрана: бегущая строка ключевых слов и подсказка скролла. */}
      <div className="relative z-20 flex flex-col items-center gap-6 pb-28 sm:pb-32">
        <Marquee
          items={MARQUEE_WORDS}
          duration={54}
          className="px-4 sm:px-6"
          itemClassName="text-[0.78rem] font-semibold text-[color-mix(in_oklab,var(--wm-ink)_55%,transparent)]"
        />

        <motion.button
          type="button"
          onClick={openWorlds}
          aria-label="Прокрутить к мирам комплекса"
          initial={{ opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.7, delay: 1.3, ease: EASE_OUT_EXPO }}
          className="flex items-center gap-2.5 rounded-full border border-[color-mix(in_oklab,var(--wm-ink)_18%,transparent)] px-4 py-2 text-[0.66rem] tracking-[0.28em] text-[var(--wm-muted)] uppercase transition-colors duration-300 hover:border-[var(--wm-accent)] hover:text-[var(--wm-accent)]"
        >
          крути вниз
          <motion.span
            className="flex"
            animate={reducedMotion ? undefined : { y: [0, 7, 0] }}
            transition={{ duration: 1.7, repeat: Infinity, ease: "easeInOut" }}
          >
            <ArrowDown className="size-4" aria-hidden="true" />
          </motion.span>
        </motion.button>
      </div>

      {/* Силуэт крыш теремка отсекает фотографию снизу и ведёт дальше по странице. */}
      <motion.svg
        aria-hidden="true"
        viewBox={SKYLINE_VIEWBOX}
        preserveAspectRatio="none"
        style={{ y: skylineShift }}
        className="pointer-events-none absolute inset-x-0 -bottom-px z-20 h-14 w-full sm:h-24"
      >
        <path d={SKYLINE_BODY} fill="var(--wm-bg)" />
        <path
          d={SKYLINE_ROOF}
          fill="none"
          stroke="var(--wm-accent)"
          strokeOpacity="0.45"
          strokeWidth="1.5"
        />
      </motion.svg>
    </section>
  );
}


