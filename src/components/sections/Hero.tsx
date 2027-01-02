"use client";

/**
 * ══════════════════════════════════════════════════════════════════════════
 * ПЕРВЫЙ ЭКРАН — слово о пекарне и шесть кадров о ней
 * ══════════════════════════════════════════════════════════════════════════
 * Слева — витрина словами: заголовок собирается по словам из-под маски,
 * пояснение выезжает построчно. Справа — сама витрина: активный кадр с
 * подписью, стрелки, миниатюры и автолистание (HERO_SHOTS живут в «данных»).
 * Тот же кадр стоит за текстом размытым фоном, поэтому экран дышит
 * фотографией, но не грузит её дважды.
 *
 * Статус «Открыто сейчас» приходит из внешнего стора часов (useSyncExternalStore
 * внутри StatusNowOpen): серверный байт отдаёт нейтральный скелетон, поэтому
 * гидрация не мигает и new Date() не считается нестабильным значением prerender.
 *
 * Автолистание молчит при prefers-reduced-motion и когда курсор или фокус
 * внутри блока кадров. Первый кадр помечен priority: он и есть LCP.
 *
 * Формы заявки на сайте нет: заказ принимается звонком по номеру пекарни,
 * поэтому первый экран ведёт пользователя на tel:, а не в модалку.
 * ══════════════════════════════════════════════════════════════════════════
 */

import {
  useCallback,
  useEffect,
  useState,
  type Dispatch,
  type SetStateAction,
} from "react";
import Image from "next/image";
import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import { ArrowDown, ChevronLeft, ChevronRight, Navigation, PhoneCall } from "lucide-react";
import { Counter } from "@/components/motion/Counter";
import { LineMaskText } from "@/components/motion/LineMaskText";
import { MagneticButton } from "@/components/motion/MagneticButton";
import { Marquee } from "@/components/motion/Marquee";
import { Reveal } from "@/components/motion/Reveal";
import { SplitText } from "@/components/motion/SplitText";
import { useScrollTo } from "@/components/motion/LenisProvider";
import { Icon } from "@/components/ui/Icon";
import { Kicker } from "@/components/ui/Kicker";
import { StatusNowOpen } from "@/components/ui/StatusNowOpen";
import {
  BAKERY,
  HERO_SHOTS,
  MARQUEE_WORDS,
  SECTION_COPY,
  SECTION_IDS,
} from "@/data/teremok";
import { onMetrikaLinkClick, trackPhoneClick } from "@/lib/metrika";
import { cn, pickPhone, splitSentences, toPhoneHref } from "@/lib/utils";

/** Основной номер пекарни: он же «наличие и график». */
const MAIN_PHONE = pickPhone(BAKERY.phones, "main");

/** Канал заказов (торты, караваи, партии): главная CTA первого экрана звонит сюда. */
const ORDER_PHONE = pickPhone(BAKERY.phones, "order");

/** Ближайшая к первому экрану карта — Яндекс, он в регионе привычнее. */
const PRIMARY_ROUTE = BAKERY.routes[0];

/** Лид-абзац на три строки: каждая выезжает из-под своей маски. */
const LEAD_LINES = splitSentences(BAKERY.description, 3);

/** Витрина листается сама: шесть кадров, по шесть с половиной секунд на кадр. */
const AUTOPLAY_MS = 6500;

/** Та же кривая, что в остальных анимациях сайта, — чтобы темп был единый. */
const EASE: [number, number, number, number] = [0.16, 1, 0.3, 1];

/**
 * Компактная витрина первого экрана: один кадр 4/3 (на мобильном рамка урезана
 * до 260px) с короткой подписью и точками-переключателями. Автолист здесь не
 * работает — на узком экране кадры остаются там, где их оставил читатель.
 */
function HeroCompactShowcase() {
  const reducedMotion = useReducedMotion();
  const [index, setIndex] = useState(0);

  const total = HERO_SHOTS.length;
  const active = HERO_SHOTS[index] ?? HERO_SHOTS[0];

  return (
    <div className="flex flex-col gap-3">
      {/* Подпись над кадром: что сейчас на экране и сколько кадров всего. */}
      <div className="flex items-start justify-between gap-4">
        <span className="inline-flex min-w-0 items-center gap-2 text-[0.62rem] tracking-[0.26em] text-[var(--wm-muted)] uppercase">
          <Icon name={active.icon} className="size-3.5 shrink-0 text-[var(--wm-accent)]" />
          <span className="min-w-0 break-words">{SECTION_COPY.hero.previewHint}</span>
        </span>
        <span className="num shrink-0 text-[0.62rem] tracking-[0.26em] text-[var(--wm-muted)]">
          {String(index + 1).padStart(2, "0")} / {String(total).padStart(2, "0")}
        </span>
      </div>

      {/* Компактный кадр: рамка 4/3, на мобильном (9:16) урезана по высоте до
          260px — первый экран остаётся про заголовок и кнопки, а не про фото. */}
      <div className="relative aspect-[4/3] max-h-[260px] overflow-hidden rounded-[1.4rem] ring-1 ring-[color-mix(in_oklab,var(--wm-ink)_14%,transparent)]">
        <AnimatePresence initial={false}>
          <motion.div
            key={active.src}
            initial={{ opacity: 0, scale: 1.06 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: reducedMotion ? 0 : 0.9, ease: EASE }}
            className="absolute inset-0"
          >
            <Image
              src={active.src}
              alt={active.alt}
              width={active.width}
              height={active.height}
              priority={index === 0}
              sizes="(max-width: 640px) 92vw, (max-width: 1024px) 88vw, 620px"
              className="size-full object-cover object-center"
            />
          </motion.div>
        </AnimatePresence>

        {/* Низ кадра уходит в тёмный фон — подпись читается на любом снимке. */}
        <span
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 bg-gradient-to-t from-night-950/88 via-night-950/10 to-night-950/24"
        />

        <div aria-live="polite" className="absolute inset-x-0 bottom-0 p-3.5">
          <AnimatePresence mode="wait" initial={false}>
            <motion.div
              key={active.label}
              initial={{ opacity: 0, y: 14 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -10 }}
              transition={{ duration: reducedMotion ? 0 : 0.5, ease: EASE }}
              className="flex flex-col gap-1"
            >
              <span className="text-[0.62rem] tracking-[0.26em] text-[var(--wm-accent)] uppercase">
                {active.label}
              </span>
              <span className="max-w-[34ch] text-[0.85rem] leading-snug text-[color-mix(in_oklab,var(--wm-ink)_88%,transparent)]">
                {active.note}
              </span>
            </motion.div>
          </AnimatePresence>
        </div>
      </div>

      {/* Точки-переключатели: видно, что витрина не одна, и можно прыгнуть к своему кадру. */}
      <div className="flex items-center gap-2">
        {HERO_SHOTS.map((item, position) => {
          const isActive = position === index;

          return (
            <button
              key={item.src}
              type="button"
              onClick={() => setIndex(position)}
              aria-label={`${item.label} — кадр ${position + 1} из ${total}`}
              aria-current={isActive ? "true" : undefined}
              className={cn(
                "h-2 flex-1 rounded-full transition-colors duration-500",
                isActive
                  ? "bg-[var(--wm-accent)]"
                  : "bg-[color-mix(in_oklab,var(--wm-ink)_16%,transparent)] hover:bg-[color-mix(in_oklab,var(--wm-accent)_45%,transparent)]",
              )}
            />
          );
        })}
      </div>
    </div>
  );
}



/**
 * Кадры витрины: активный снимок с подписью, стрелки, полоса до следующего
 * кадра и лента миниатюр. Индекс живёт у Hero — так перелистывание карточки
 * и смена размытого фона никогда не разъезжаются.
 */
function HeroShowcase({
  index,
  setIndex,
}: {
  index: number;
  setIndex: Dispatch<SetStateAction<number>>;
}) {
  const reducedMotion = useReducedMotion();
  const [paused, setPaused] = useState(false);

  const total = HERO_SHOTS.length;
  const active = HERO_SHOTS[index] ?? HERO_SHOTS[0];

  const step = useCallback(
    (delta: number) => setIndex((current) => (current + delta + total) % total),
    [setIndex, total],
  );

  /* Таймер ставится только когда кадрам не мешают курсор, фокус или покой. */
  useEffect(() => {
    if (paused || reducedMotion) return;

    const timer = window.setInterval(() => {
      setIndex((current) => (current + 1) % total);
    }, AUTOPLAY_MS);

    return () => window.clearInterval(timer);
  }, [paused, reducedMotion, setIndex, total]);

  return (
    <div
      className="flex flex-col gap-4"
      onPointerEnter={() => setPaused(true)}
      onPointerLeave={() => setPaused(false)}
      onFocusCapture={() => setPaused(true)}
      onBlurCapture={() => setPaused(false)}
    >
      {/* Подпись над кадром: что сейчас на экране и сколько кадров всего. */}
      <div className="flex items-start justify-between gap-4">
        <span className="inline-flex min-w-0 items-center gap-2 text-[0.62rem] tracking-[0.26em] text-[var(--wm-muted)] uppercase">
          <Icon name={active.icon} className="size-3.5 shrink-0 text-[var(--wm-accent)]" />
          <span className="min-w-0 break-words">{SECTION_COPY.hero.previewHint}</span>
        </span>
        <span className="num shrink-0 text-[0.62rem] tracking-[0.26em] text-[var(--wm-muted)]">
          {String(index + 1).padStart(2, "0")} / {String(total).padStart(2, "0")}
        </span>
      </div>

      {/* Активный кадр: рамка 4/3, как и все кадры ленты, — обрезки почти нет.
          На мобильном (9:16) рамка урезана по высоте до 260px, чтобы первый экран
          оставался про заголовок и кнопки, а не про большое фото. */}
      <div className="relative aspect-[4/3] max-h-[260px] overflow-hidden rounded-[1.8rem] ring-1 ring-[color-mix(in_oklab,var(--wm-ink)_14%,transparent)] sm:max-h-none">
        <AnimatePresence initial={false}>
          <motion.div
            key={active.src}
            initial={{ opacity: 0, scale: 1.06 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: reducedMotion ? 0 : 0.9, ease: EASE }}
            className="absolute inset-0"
          >
            <Image
              src={active.src}
              alt={active.alt}
              width={active.width}
              height={active.height}
              priority={index === 0}
              sizes="(max-width: 1024px) 92vw, (max-width: 1480px) 44vw, 620px"
              className="size-full object-cover object-center"
            />
          </motion.div>
        </AnimatePresence>

        {/* Низ кадра уходит в тёмный фон — подпись читается на любом снимке. */}
        <span
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 bg-gradient-to-t from-night-950/88 via-night-950/10 to-night-950/24"
        />

        <div aria-live="polite" className="absolute inset-x-0 bottom-0 p-4 sm:p-5">
          <AnimatePresence mode="wait" initial={false}>
            <motion.div
              key={active.label}
              initial={{ opacity: 0, y: 14 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -10 }}
              transition={{ duration: reducedMotion ? 0 : 0.5, ease: EASE }}
              className="flex flex-col gap-1.5"
            >
              <span className="text-[0.62rem] tracking-[0.26em] text-[var(--wm-accent)] uppercase">
                {active.label}
              </span>
              <span className="max-w-[36ch] text-[0.92rem] leading-relaxed text-[color-mix(in_oklab,var(--wm-ink)_88%,transparent)] sm:text-[0.98rem]">
                {active.note}
              </span>
            </motion.div>
          </AnimatePresence>
        </div>

        {/* Стрелки: перелистывание руками, если автолистание остановилось. */}
        <div className="absolute top-3 right-3 flex gap-2">
          <button
            type="button"
            onClick={() => step(-1)}
            aria-label="Предыдущий кадр витрины"
            className="flex size-9 items-center justify-center rounded-full bg-night-950/70 text-[var(--wm-ink)] backdrop-blur-md transition-colors duration-500 hover:bg-[var(--wm-accent)] hover:text-night-950"
          >
            <ChevronLeft className="size-4" aria-hidden="true" />
          </button>
          <button
            type="button"
            onClick={() => step(1)}
            aria-label="Следующий кадр витрины"
            className="flex size-9 items-center justify-center rounded-full bg-night-950/70 text-[var(--wm-ink)] backdrop-blur-md transition-colors duration-500 hover:bg-[var(--wm-accent)] hover:text-night-950"
          >
            <ChevronRight className="size-4" aria-hidden="true" />
          </button>
        </div>
      </div>

      {/* Полоса до следующего кадра: без неё автолистание выглядит случайным. */}
      <div className="h-[3px] overflow-hidden rounded-full bg-[color-mix(in_oklab,var(--wm-ink)_12%,transparent)]">
        {reducedMotion || paused ? null : (
          <motion.div
            key={`${index}-${paused}`}
            initial={{ width: "0%" }}
            animate={{ width: "100%" }}
            transition={{ duration: AUTOPLAY_MS / 1000, ease: "linear" }}
            className="h-full rounded-full bg-[var(--wm-accent)]"
          />
        )}
      </div>

      {/* Миниатюры: видно, что витрина не одна, и можно прыгнуть к своему кадру. */}
      <div className="no-scrollbar flex items-center gap-2 overflow-x-auto pb-1">
        {HERO_SHOTS.map((item, position) => {
          const isActive = position === index;

          return (
            <button
              key={item.src}
              type="button"
              onClick={() => setIndex(position)}
              aria-label={`${item.label} — кадр ${position + 1} из ${total}`}
              aria-current={isActive ? "true" : undefined}
              className={cn(
                "relative h-14 w-20 shrink-0 overflow-hidden rounded-xl ring-1 transition-opacity duration-500",
                isActive
                  ? "opacity-100 ring-[color-mix(in_oklab,var(--wm-accent)_70%,transparent)]"
                  : "opacity-55 ring-[color-mix(in_oklab,var(--wm-ink)_14%,transparent)] hover:opacity-100",
              )}
            >
              <Image
                src={item.src}
                alt=""
                width={item.width}
                height={item.height}
                sizes="80px"
                className="size-full object-cover"
              />
            </button>
          );
        })}
      </div>
    </div>
  );
}

/** Первый экран: кадры витрины, статус работы, звонок-заказ, адрес и живые счётчики. */
export function Hero() {
  const { scrollToId } = useScrollTo();
  const reducedMotion = useReducedMotion();
  const [index, setIndex] = useState(0);

  const active = HERO_SHOTS[index] ?? HERO_SHOTS[0];

  return (
    <section
      id={SECTION_IDS.hero}
      className="relative isolate flex min-h-[100svh] flex-col overflow-hidden pt-[var(--header-height)]"
    >
      {/* Активный кадр работает фоном всего экрана: ссылка та же, что у карточки,
          поэтому браузер берёт картинку из кеша и второго запроса нет. */}
      <span
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 -z-30 overflow-hidden"
      >
        <AnimatePresence initial={false}>
          <motion.span
            key={active.src}
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: reducedMotion ? 0 : 1.4, ease: EASE }}
            className="absolute inset-0"
          >
            <Image
              src={active.src}
              alt=""
              fill
              sizes="100vw"
              className="size-full scale-110 object-cover object-center opacity-25 blur-2xl"
            />
          </motion.span>
        </AnimatePresence>
      </span>

      {/* Затемнение: текст читается и на светлой витрине, и на тёмном цехе. */}
      <span
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 -z-10 bg-gradient-to-b from-night-950/92 via-night-950/72 to-night-950"
      />
      <span
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 -z-10 bg-[radial-gradient(120%_78%_at_14%_8%,color-mix(in_oklab,var(--wm-accent)_18%,transparent),transparent_58%)]"
      />

      <div className="mx-auto flex w-full max-w-[1480px] flex-1 flex-col justify-between gap-12 overflow-hidden px-4 pt-10 pb-8 sm:px-6 lg:px-10 lg:pt-14">
        <div className="grid items-center gap-12 lg:grid-cols-[minmax(0,1.05fr)_minmax(0,0.95fr)] lg:gap-14">
          {/* Слово о пекарне: заголовок, лид, заявка, телефон и маршрут. */}
          <div className="flex min-w-0 flex-col gap-9 break-words">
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
                className="max-w-[20ch] text-3xl leading-[1.06] font-extrabold tracking-[-0.015em] break-words sm:text-[clamp(2.4rem,7vw,4.8rem)] sm:leading-[0.98]"
              />
              <LineMaskText
                lines={LEAD_LINES}
                delay={0.42}
                className="flex max-w-2xl flex-col gap-1.5 text-[1.02rem] leading-relaxed text-[var(--wm-muted)] sm:text-[1.12rem]"
              />
            </div>

            <Reveal from="up" delay={0.6} className="flex w-full min-w-0 flex-col items-stretch gap-3 sm:w-auto sm:flex-row sm:flex-wrap sm:items-center">
              <MagneticButton
                href={toPhoneHref(ORDER_PHONE.number)}
                onClick={() => trackPhoneClick("cakes")}
                strength={20}
                fullWidth
                className="w-full sm:w-auto"
                iconLeft={<Icon name="cake-slice" className="size-4" />}
              >
                {BAKERY.ctaLabel}
              </MagneticButton>

              <MagneticButton
                href={toPhoneHref(MAIN_PHONE.number)}
                onClick={() => trackPhoneClick("bakery")}
                variant="outline"
                strength={16}
                fullWidth
                className="w-full sm:w-auto"
                iconLeft={<PhoneCall className="size-4" strokeWidth={1.9} aria-hidden="true" />}
                ariaLabel={`${SECTION_COPY.hero.phoneLabel}: ${MAIN_PHONE.display}`}
              >
                <span className="num">{MAIN_PHONE.display}</span>
              </MagneticButton>

              <a
                href={PRIMARY_ROUTE.href}
                onClick={() => onMetrikaLinkClick("click_map")}
                target="_blank"
                rel="noreferrer noopener"
                className="inline-flex w-full items-center justify-center gap-2.5 rounded-full border border-[color-mix(in_oklab,var(--wm-ink)_14%,transparent)] px-4 py-2.5 text-sm text-[var(--wm-muted)] transition-colors hover:border-[var(--wm-accent)] hover:text-[var(--wm-accent)] sm:w-auto"
              >
                <Navigation className="size-4 shrink-0" aria-hidden="true" />
                {SECTION_COPY.hero.routeLabel}
              </a>
            </Reveal>
          </div>

          {/* Кадры витрины: тот же снимок, что фоном, только крупно и с подписью.
              На мобильном (9:16) карусель уезжает под заголовок и кнопки — первым
              экраном человек видит слово о пекарне, а не галерею. */}
          <Reveal from="up" delay={0.24} amount={0.15} className="order-last mx-auto w-full max-w-[680px] lg:order-none">
            {/* Компактный кадр — на мобильном, полная карусель с автолистом — от lg. */}
            <div className="lg:hidden">
              <HeroCompactShowcase />
            </div>
            <div className="hidden lg:block">
              <HeroShowcase index={index} setIndex={setIndex} />
            </div>
          </Reveal>
        </div>

        {/* Нижняя полоса: адрес, живые счётчики и бегущая строка ремесла. */}
        <div className="flex flex-col gap-8">
          <Reveal
            from="up"
            delay={0.2}
            className="flex flex-col gap-8 border-t border-[color-mix(in_oklab,var(--wm-ink)_10%,transparent)] pt-8 sm:grid sm:grid-cols-2 sm:gap-8 lg:grid-cols-[1.35fr_repeat(3,minmax(0,1fr))]"
          >
            <div className="flex items-start gap-3.5">
              <span className="mt-0.5 flex size-10 shrink-0 items-center justify-center rounded-full border border-[color-mix(in_oklab,var(--wm-accent)_35%,transparent)] text-[var(--wm-accent)]">
                <Icon name="map-pin" className="size-4.5" />
              </span>
              <span className="flex flex-col gap-1.5">
                <span className="text-[0.62rem] tracking-[0.24em] text-[var(--wm-muted)] uppercase">
                  {SECTION_COPY.hero.addressLabel}
                </span>
                <span className="max-w-xs text-[0.98rem] leading-snug break-words hyphens-auto font-semibold text-[var(--wm-ink)]">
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

            {/* Компактная сетка счётчиков 08:00 / 90+ / 7 дней: на мобильном — три
                колонки с короткими подписями `chip`, чтобы цифры не переносились
                и блок влезал в один ряд. Полные `label` остаются на sm+. */}
            <div className="grid grid-cols-3 gap-3 sm:contents">
              {BAKERY.facts.map((fact) => (
                <Counter
                  key={fact.label}
                  fact={{ ...fact, label: fact.chip }}
                  className="gap-1 lg:pl-2"
                  valueClassName="text-xl leading-tight sm:text-4xl sm:leading-none"
                  labelClassName="[grid-row:1] text-[0.68rem] leading-snug break-words hyphens-auto sm:hidden sm:text-sm [&+span]:[grid-row:2]"
                />
              ))}
            </div>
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
                className="group inline-flex min-w-0 items-center gap-3 text-[0.62rem] tracking-[0.3em] break-words text-[var(--wm-muted)] uppercase transition-colors hover:text-[var(--wm-accent)]"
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



