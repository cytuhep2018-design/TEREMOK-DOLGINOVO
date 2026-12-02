"use client";

import {
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState,
  type KeyboardEvent as ReactKeyboardEvent,
} from "react";
import Image from "next/image";
import {
  motion,
  useReducedMotion,
  useScroll,
  useSpring,
  useTransform,
} from "framer-motion";
import {
  ArrowRight,
  ChevronLeft,
  ChevronRight,
  Clock,
  Navigation,
  PhoneCall,
} from "lucide-react";
import { Counter } from "@/components/motion/Counter";
import { LineMaskText } from "@/components/motion/LineMaskText";
import { useScrollTo } from "@/components/motion/LenisProvider";
import { MagneticButton } from "@/components/motion/MagneticButton";
import { MorphTabs, type MorphTabItem } from "@/components/motion/MorphTabs";
import { SplitText } from "@/components/motion/SplitText";
import { TiltCard } from "@/components/motion/TiltCard";
import { useWorld } from "@/components/motion/WorldThemeProvider";
import { Badge } from "@/components/ui/Badge";
import { GlassPanel } from "@/components/ui/GlassPanel";
import { Icon } from "@/components/ui/Icon";
import { Kicker } from "@/components/ui/Kicker";
import { PhoneLink } from "@/components/ui/PhoneLink";
import { SectionHeading } from "@/components/ui/SectionHeading";
import { StatusNowOpen } from "@/components/ui/StatusNowOpen";
import {
  COMPLEX,
  DIRECTION_BY_ID,
  DIRECTIONS,
  SECTION_COPY,
  SECTION_IDS,
  WORLD_HINTS,
  WORLD_HREFS,
  WORLD_ORDER,
} from "@/data/teremok";
import {
  hoursText,
  pickPhone,
  resolveAnchor,
  splitSentences,
  toPhoneHref,
  worldVars,
} from "@/lib/utils";
import type { Direction, DirectionId, Photo } from "@/types/teremok";

const EASE_OUT_EXPO: [number, number, number, number] = [0.16, 1, 0.3, 1];

/** Мир, показанный по умолчанию: активный сбрасывается скроллом по мирам. */
const DEFAULT_WORLD: DirectionId = DIRECTIONS[0].id;

/** Пружина морфинга пилюли и прогресс-линии. */
const MORPH_SPRING = { type: "spring", stiffness: 320, damping: 32 } as const;

/**
 * Экран-навигатор: пять «миров» комплекса в одном шоукейсе.
 *
 * Морфинг сделан так, чтобы переход оставался прерываемым: кадр уходит под
 * новый кадр через эхо-слой, который гаснет сам по завершении анимации
 * (никаких AnimatePresence-фаз, накладывающихся при быстром переборе
 * вкладок, и никаких таймеров в качестве движителя анимации).
 */
export function Navigator() {
  const reducedMotion = useReducedMotion() ?? false;
  const { activeWorld, setActiveWorld } = useWorld();
  const { scrollToId } = useScrollTo();

  /* pinned — мир, который выбрал зритель; activeWorld — мир, который
     показал скролл по секциям направлений. Приоритет у скролла. */
  const [pinned, setPinned] = useState<DirectionId>(DEFAULT_WORLD);
  const [echo, setEcho] = useState<Photo | null>(null);

  const activeId: DirectionId = activeWorld ?? pinned;
  const direction = DIRECTION_BY_ID[activeId];

  const sectionRef = useRef<HTMLElement | null>(null);
  const tabsRef = useRef<HTMLDivElement | null>(null);
  const previousHeroRef = useRef<Photo>(direction.hero);

  const selectWorld = useCallback(
    (id: DirectionId) => {
      setPinned(id);
      setActiveWorld(id);
    },
    [setActiveWorld],
  );

  const openWorld = useCallback(
    (id: DirectionId) => {
      selectWorld(id);
      scrollToId(resolveAnchor(DIRECTION_BY_ID[id].anchor, SECTION_IDS.worlds));
    },
    [scrollToId, selectWorld],
  );
  /* Скролл-слои: фон едет медленнее контента и гаснет к концу экрана.
     При prefers-reduced-motion трансформации обнулены, порядок хуков тот же. */
  const { scrollYProgress } = useScroll({
    target: sectionRef,
    offset: ["start start", "end end"],
  });
  const smooth = useSpring(scrollYProgress, { stiffness: 120, damping: 32, mass: 0.6 });
  const backgroundY = useTransform(smooth, (value) => value * 130);
  const contentY = useTransform(smooth, (value) => value * -64);
  const contentOpacity = useTransform(smooth, [0, 0.74, 1], [1, 1, 0.35]);

  /* Прошлый кадр остаётся эхо-слоем, пока новый не проявится: переход
     обрывается на середине без наложения фаз exit. */
  useEffect(() => {
    const previous = previousHeroRef.current;
    if (previous === direction.hero) return;

    previousHeroRef.current = direction.hero;
    setEcho(previous);
  }, [direction.hero]);

  const moveWorld = useCallback(
    (delta: number) => {
      const position = WORLD_ORDER.indexOf(activeId);
      const next = WORLD_ORDER[(position + delta + WORLD_ORDER.length) % WORLD_ORDER.length];
      if (!next) return;

      selectWorld(next);
      const nodes = tabsRef.current?.querySelectorAll<HTMLButtonElement>('[role="tab"]');
      const target = nodes?.[WORLD_ORDER.indexOf(next)];
      if (target) target.focus();
    },
    [activeId, selectWorld],
  );

  const handleKeys = (event: ReactKeyboardEvent<HTMLElement>) => {
    if (event.key === "ArrowRight") {
      event.preventDefault();
      moveWorld(1);
      return;
    }
    if (event.key === "ArrowLeft") {
      event.preventDefault();
      moveWorld(-1);
      return;
    }
    if (event.key === "Home") {
      event.preventDefault();
      selectWorld(WORLD_ORDER[0] ?? DEFAULT_WORLD);
      return;
    }
    if (event.key === "End") {
      event.preventDefault();
      selectWorld(WORLD_ORDER[WORLD_ORDER.length - 1] ?? DEFAULT_WORLD);
    }
  };

  const tabs = useMemo<MorphTabItem<DirectionId>[]>(
    () =>
      DIRECTIONS.map((item) => ({
        id: item.id,
        label: item.shortName,
        hint: WORLD_HINTS[item.id],
        icon: <Icon name={item.icon} className="size-4" />,
      })),
    [],
  );

  const phone = pickPhone(COMPLEX.phones, direction.phone ?? "main");
  const leadLines = splitSentences(direction.lead, 3);
  const yandexRoute =
    COMPLEX.routes.find((route) => route.provider === "yandex") ?? COMPLEX.routes[0];
  const worldPosition = WORLD_ORDER.indexOf(activeId) + 1;

  return (
    <section
      id={SECTION_IDS.worlds}
      ref={sectionRef}
      onKeyDown={handleKeys}
      style={worldVars(direction.palette)}
      aria-label="Навигатор по пяти мирам комплекса «ТЕРЕМОК»"
      className="palette-morph relative isolate flex min-h-[100svh] flex-col overflow-hidden bg-[var(--wm-bg)]"
    >
      {/* Слой 1. Кадр активного мира поверх ночного фона мира. */}
      <motion.div
        style={{ y: reducedMotion ? 0 : backgroundY }}
        className="absolute inset-0 -z-30 will-change-transform"
      >
        {echo && echo.src !== direction.hero.src ? (
          <motion.div
            key={echo.src}
            initial={{ opacity: 1, scale: 1.04 }}
            animate={{ opacity: 0, scale: reducedMotion ? 1.04 : 1.14 }}
            transition={{ duration: reducedMotion ? 0.2 : 0.95, ease: EASE_OUT_EXPO }}
            onAnimationComplete={() => setEcho(null)}
            className="absolute inset-0"
          >
            <Image src={echo.src} alt="" fill sizes="100vw" className="object-cover" />
          </motion.div>
        ) : null}

        <motion.div
          key={direction.hero.src}
          initial={{ opacity: 0, scale: 1.12 }}
          animate={{ opacity: 1, scale: 1.04 }}
          transition={{ duration: reducedMotion ? 0.2 : 1.15, ease: EASE_OUT_EXPO }}
          className="absolute inset-0"
        >
          <Image
            src={direction.hero.src}
            alt={direction.hero.alt}
            fill
            priority
            sizes="100vw"
            className="object-cover"
          />
        </motion.div>
      </motion.div>

      {/* Слой 2. Ночь мира поверх фотографии: текст читается при любом кадре. */}
      <div
        aria-hidden="true"
        className="absolute inset-0 -z-20 bg-[linear-gradient(180deg,color-mix(in_oklab,var(--wm-bg)_78%,transparent)_0%,color-mix(in_oklab,var(--wm-bg)_58%,transparent)_45%,var(--wm-bg)_100%)]"
      />
      <div aria-hidden="true" className="scene-glow absolute inset-0 -z-20 opacity-75" />
      <div aria-hidden="true" className="dot-grid absolute inset-0 -z-20 opacity-20" />


      <div className="relative z-10 mx-auto flex w-full max-w-[1480px] flex-1 flex-col gap-9 px-4 pt-[calc(var(--header-height)+3rem)] pb-16 sm:px-6 lg:px-10 lg:pb-24">
        <SectionHeading
          kicker={SECTION_COPY.navigator.kicker}
          kickerIndex={SECTION_COPY.navigator.index}
          title={SECTION_COPY.navigator.title}
          description={SECTION_COPY.navigator.description}
          titleClassName="text-[clamp(2.1rem,4.6vw,3.6rem)]"
          aside={
            <div className="flex flex-wrap items-center gap-2.5">
              <Badge tone="accent" icon={<Icon name={direction.icon} className="size-3.5" />}>
                {direction.shortName}
              </Badge>
              <Badge tone="muted" className="num">
                {String(worldPosition).padStart(2, "0")} / 05
              </Badge>
            </div>
          }
        />

        <div className="flex flex-col gap-4">
          <div ref={tabsRef} className="flex items-center gap-3">
            <span
              aria-hidden="true"
              className="hidden shrink-0 text-[0.64rem] tracking-[0.3em] text-[var(--wm-muted)] uppercase lg:inline"
            >
              миры
            </span>
            <div className="no-scrollbar -mx-1 flex-1 overflow-x-auto px-1 pb-1">
              <MorphTabs
                tabs={tabs}
                active={activeId}
                onChange={selectWorld}
                layoutId="navigator-world-pill"
                ariaLabel="Пять миров комплекса"
                className="w-max"
              />
            </div>
          </div>

          {/* Сегмент активного мира переезжает по линейке через layoutId. */}
          <div className="flex items-center gap-1.5">
            {WORLD_ORDER.map((id) => (
              <button
                key={id}
                type="button"
                tabIndex={-1}
                onClick={() => selectWorld(id)}
                aria-label={`Показать мир: ${DIRECTION_BY_ID[id].shortName}`}
                className="relative h-1.5 flex-1 overflow-hidden rounded-full bg-[color-mix(in_oklab,var(--wm-ink)_12%,transparent)] transition-colors duration-300 hover:bg-[color-mix(in_oklab,var(--wm-ink)_26%,transparent)]"
              >
                {id === activeId ? (
                  <motion.span
                    layoutId="navigator-progress-line"
                    transition={reducedMotion ? { duration: 0 } : MORPH_SPRING}
                    className="absolute inset-0 rounded-full bg-[var(--wm-accent)] shadow-[0_0_22px_var(--wm-glow)]"
                  />
                ) : null}
              </button>
            ))}
          </div>

          <p className="max-w-2xl text-xs leading-relaxed text-[var(--wm-muted)]">
            Курсор внутри экрана — миры листают стрелки ← и → , Home и End
            перебрасывают к первому и последнему. Клик по миру ведёт к его
            подробной секции ниже.
          </p>
        </div>

        <motion.div
          style={{ y: reducedMotion ? 0 : contentY, opacity: reducedMotion ? 1 : contentOpacity }}
          className="grid flex-1 items-center gap-10 lg:grid-cols-[minmax(0,1.06fr)_minmax(0,1fr)] lg:gap-14"
        >

          <motion.div
            key={`copy-${direction.id}`}
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ duration: reducedMotion ? 0.25 : 0.6, ease: EASE_OUT_EXPO }}
            className="flex flex-col gap-7"
          >
            <Kicker index={String(direction.order).padStart(2, "0")}>
              {direction.kicker}
            </Kicker>

            <SplitText
              as="h2"
              text={direction.headline}
              delay={0.06}
              stagger={0.045}
              className="max-w-2xl text-[clamp(1.85rem,3.4vw,3rem)] leading-[1.05] font-extrabold"
            />

            <LineMaskText
              lines={leadLines}
              stagger={0.11}
              className="max-w-xl text-base leading-relaxed text-[var(--wm-muted)] sm:text-lg"
            />

            <ul className="flex flex-wrap gap-2" aria-label={`Атмосфера мира ${direction.shortName}`}>
              {direction.keywords.map((word) => (
                <li key={word}>
                  <span className="inline-flex items-center gap-2 rounded-full border border-[color-mix(in_oklab,var(--wm-ink)_14%,transparent)] px-3 py-1.5 text-xs tracking-[0.08em] text-[var(--wm-muted)]">
                    <span aria-hidden="true" className="size-1.5 rounded-full bg-[var(--wm-accent)]" />
                    {word}
                  </span>
                </li>
              ))}
            </ul>

            <GlassPanel flat radius="2xl" glowEdge className="p-5 sm:p-6">
              <div className="flex items-center justify-between gap-4">
                <span className="text-[0.64rem] font-semibold tracking-[0.28em] text-[var(--wm-muted)] uppercase">
                  {SECTION_COPY.navigator.factsLabel}
                </span>
                <span aria-hidden="true" className="num text-xs text-[var(--wm-muted)]">
                  {String(direction.order).padStart(2, "0")} · {direction.tagline}
                </span>
              </div>
              <ul className="mt-6 grid gap-6 sm:grid-cols-3">
                {direction.facts.map((fact) => (
                  <li key={fact.label}>
                    <Counter
                      fact={fact}
                      valueClassName="text-3xl sm:text-4xl"
                      labelClassName="text-xs leading-snug"
                    />
                  </li>
                ))}
              </ul>
            </GlassPanel>

            <div className="grid gap-4 sm:grid-cols-2">
              <GlassPanel flat radius="2xl" className="flex flex-col gap-4 p-5">
                <span className="flex items-center gap-2.5 text-[0.64rem] font-semibold tracking-[0.24em] text-[var(--wm-muted)] uppercase">
                  <Icon name="badge-check" className="size-4 text-[var(--wm-accent)]" />
                  {SECTION_COPY.navigator.offersLabel}
                </span>
                <ul className="flex flex-col gap-2.5">
                  {direction.offers.map((offer) => (
                    <li key={offer} className="flex items-start gap-3 text-sm leading-snug text-[var(--wm-ink)]">
                      <span
                        aria-hidden="true"
                        className="mt-[0.45rem] size-1.5 shrink-0 rotate-45 bg-[var(--wm-accent)]"
                      />
                      <span>{offer}</span>
                    </li>
                  ))}
                </ul>
              </GlassPanel>

              <GlassPanel flat radius="2xl" className="flex flex-col gap-4 p-5">
                <div className="flex flex-wrap items-start justify-between gap-3">
                  <span className="flex items-center gap-2.5 text-[0.64rem] font-semibold tracking-[0.24em] text-[var(--wm-muted)] uppercase">
                    <Clock className="size-4 text-[var(--wm-accent)]" aria-hidden="true" />
                    {SECTION_COPY.navigator.scheduleLabel}
                  </span>
                  <StatusNowOpen schedule={direction.schedule} size="sm" />
                </div>

                <ul className="flex flex-col text-sm">
                  {direction.schedule.entries.map((entry) => (
                    <li
                      key={entry.label}
                      className="flex items-start justify-between gap-4 border-b border-[color-mix(in_oklab,var(--wm-ink)_8%,transparent)] py-2 last:border-b-0"
                    >
                      <span className="text-[var(--wm-muted)]">{entry.label}</span>
                      <span className="num text-right text-[var(--wm-ink)]">
                        {hoursText(entry)}
                        {entry.note ? (
                          <span className="mt-0.5 block text-xs text-[var(--wm-muted)]">
                            {entry.note}
                          </span>
                        ) : null}
                      </span>
                    </li>
                  ))}
                </ul>

                {direction.schedule.note ? (
                  <p className="text-xs leading-relaxed text-[var(--wm-muted)] italic">
                    {direction.schedule.note}
                  </p>
                ) : null}

                <PhoneLink channel={phone} variant="compact" className="mt-auto self-start" />
              </GlassPanel>
            </div>

            <div className="flex flex-wrap items-center gap-3 pt-1">
              <MagneticButton
                size="lg"
                onClick={() => openWorld(direction.id)}
                iconRight={
                  <ArrowRight
                    className="size-4 transition-transform duration-300 group-hover:translate-x-1"
                    aria-hidden="true"
                  />
                }
              >
                {SECTION_COPY.navigator.openLabel}
              </MagneticButton>

              <MagneticButton
                size="lg"
                variant="glass"
                href={toPhoneHref(phone.number)}
                iconLeft={<PhoneCall className="size-4" aria-hidden="true" />}
                ariaLabel={`${direction.ctaLabel}: ${phone.display}`}
              >
                {direction.ctaLabel}
              </MagneticButton>

              <MagneticButton
                size="lg"
                variant="outline"
                href={yandexRoute.href}
                external
                iconLeft={<Navigation className="size-4" aria-hidden="true" />}
              >
                {WORLD_HREFS[direction.id]}
              </MagneticButton>
            </div>
          </motion.div>

          <motion.div
            key={`card-${direction.id}`}
            initial={{ opacity: 0, y: reducedMotion ? 0 : 34 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{
              duration: reducedMotion ? 0.25 : 0.75,
              delay: reducedMotion ? 0 : 0.12,
              ease: EASE_OUT_EXPO,
            }}
            className="relative mx-auto w-full max-w-[34rem] lg:max-w-none"
          >
            <TiltCard intensity={7} className="rounded-[2rem]">
              <GlassPanel radius="2xl" glowEdge className="overflow-hidden">
                <div className="relative aspect-4/3 w-full overflow-hidden">
                  <Image
                    src={direction.hero.src}
                    alt={direction.hero.alt}
                    fill
                    sizes="(max-width: 1024px) 92vw, 640px"
                    className="object-cover"
                  />
                  <span
                    aria-hidden="true"
                    className="absolute inset-0 bg-gradient-to-t from-[var(--wm-bg)] via-[color-mix(in_oklab,var(--wm-bg)_20%,transparent)] to-transparent"
                  />
                  <span className="absolute inset-x-5 bottom-4 flex items-center gap-2.5">
                    <Icon name={direction.icon} className="size-5 shrink-0 text-[var(--wm-accent)]" />
                    <span className="text-[0.66rem] font-semibold tracking-[0.24em] text-[var(--wm-accent-2)] uppercase">
                      {direction.tagline}
                    </span>
                  </span>
                </div>

                <div className="flex flex-col gap-4 p-5 sm:p-6">
                  <p className="text-sm leading-relaxed text-[var(--wm-muted)]">
                    {direction.offers.slice(0, 3).join(" · ")}
                  </p>

                  <div className="flex items-center justify-between gap-3 border-t border-[color-mix(in_oklab,var(--wm-ink)_8%,transparent)] pt-4">
                    <span className="num text-[0.64rem] tracking-[0.26em] text-[var(--wm-muted)] uppercase">
                      {phone.display}
                    </span>
                    <div className="flex items-center gap-2">
                      <button
                        type="button"
                        onClick={() => moveWorld(-1)}
                        aria-label={`Предыдущий мир: ${neighbourWorld(activeId, -1).shortName}`}
                        className="flex size-11 items-center justify-center rounded-full border border-[color-mix(in_oklab,var(--wm-ink)_16%,transparent)] text-[var(--wm-ink)] transition-colors hover:border-[var(--wm-accent)] hover:text-[var(--wm-accent)]"
                      >
                        <ChevronLeft className="size-5" aria-hidden="true" />
                      </button>
                      <button
                        type="button"
                        onClick={() => moveWorld(1)}
                        aria-label={`Следующий мир: ${neighbourWorld(activeId, 1).shortName}`}
                        className="flex size-11 items-center justify-center rounded-full border border-[color-mix(in_oklab,var(--wm-ink)_16%,transparent)] text-[var(--wm-ink)] transition-colors hover:border-[var(--wm-accent)] hover:text-[var(--wm-accent)]"
                      >
                        <ChevronRight className="size-5" aria-hidden="true" />
                      </button>
                    </div>
                  </div>
                </div>
              </GlassPanel>

              {/* 3D-слои: выпрыгивают вперёд по оси Z вместе с наклоном. */}
              <span
                aria-hidden="true"
                className="glass absolute -top-5 -right-4 hidden items-center gap-2 rounded-full px-4 py-2 text-[0.64rem] tracking-[0.24em] text-[var(--wm-ink)] uppercase [transform:translateZ(70px)] sm:flex"
              >
                <Icon name={direction.icon} className="size-4 text-[var(--wm-accent)]" />
                {direction.shortName}
              </span>

              <span
                aria-hidden="true"
                className="glass num absolute -bottom-6 -left-3 flex flex-col items-start rounded-2xl px-4 py-3 text-[var(--wm-ink)] [transform:translateZ(46px)]"
              >
                <span className="font-display text-2xl leading-none font-extrabold text-[var(--wm-accent)]">
                  {String(direction.order).padStart(2, "0")}
                </span>
                <span className="mt-1 text-[0.58rem] tracking-[0.26em] uppercase">из пяти</span>
              </span>
            </TiltCard>
          </motion.div>
        </motion.div>
      </div>
    </section>
  );
}

/** Соседний мир в кольце из пяти: питает стрелки листания и aria-подписи. */
function neighbourWorld(current: DirectionId, delta: number): Direction {
  const position = WORLD_ORDER.indexOf(current);
  const index = (position + delta + WORLD_ORDER.length) % WORLD_ORDER.length;
  return DIRECTION_BY_ID[WORLD_ORDER[index] ?? current];
}

