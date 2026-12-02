"use client";

import { useMemo, useState } from "react";
import Image from "next/image";
import { motion } from "framer-motion";
import { ArrowRight, ChevronRight, Clock } from "lucide-react";
import { useBooking } from "@/components/sections/BookingModal";
import { Lightbox, type LightboxPhoto } from "@/components/sections/Lightbox";
import { Counter } from "@/components/motion/Counter";
import { useScrollTo } from "@/components/motion/LenisProvider";
import { MagneticButton } from "@/components/motion/MagneticButton";
import { Parallax } from "@/components/motion/Parallax";
import { Reveal } from "@/components/motion/Reveal";
import { SplitText } from "@/components/motion/SplitText";
import { Badge } from "@/components/ui/Badge";
import { GlassPanel } from "@/components/ui/GlassPanel";
import { Icon } from "@/components/ui/Icon";
import { Kicker } from "@/components/ui/Kicker";
import { PhoneLink } from "@/components/ui/PhoneLink";
import { StatusNowOpen } from "@/components/ui/StatusNowOpen";
import { COMPLEX, SECTION_IDS } from "@/data/teremok";
import {
  cn,
  hoursText,
  pickPhone,
  worldVars,
} from "@/lib/utils";
import type { Direction, Palette, Photo } from "@/types/teremok";

/**
 * Один layoutId на один морфинг: кадры истории и их Лайтбокс договариваются
 * об этом префиксе, Bento-галерея комплекса живёт в своём namespace.
 */
const LAYOUT_NAMESPACE = "story";

interface DirectionStoryProps {
  direction: Direction;
  /** Палитра предыдущего мира — чтобы секции не стыковались внахлёст цветом. */
  previousPalette?: Palette;
}


/**
 * Одна секция «мира»: асимметричный фото-коллаж, история, факты-счётчики,
 * особенности зон, график работы и лента кадров с полноэкранным просмотром.
 * Палитра направления живёт в inline-скоупе (--wm-*), поэтому секция всегда
 * выглядит как свой мир, даже когда активен другой.
 */
export function DirectionStory({ direction, previousPalette }: DirectionStoryProps) {
  const { scrollToId } = useScrollTo();
  const { open: openBooking } = useBooking();
  const [activePhotoId, setActivePhotoId] = useState<string | null>(null);

  const phone = pickPhone(COMPLEX.phones, direction.phone ?? "main");

  /* Кадры истории: главный + боковые + лента. Дубли одного и того же снимка
     (hero иногда повторяется в галерее мира) убираем сразу: иначе в сетке
     встанут два блока с одним layoutId, и морфинг «миниатюра → кадр»
     сорвётся. Индекс в этом списке и есть идентификатор кадра в Лайтбоксе. */
  const ordered = useMemo<Photo[]>(() => {
    const seen = new Set<string>();
    const list: Photo[] = [];

    [direction.hero, ...direction.gallery].forEach((photo) => {
      if (seen.has(photo.src)) return;
      seen.add(photo.src);
      list.push(photo);
    });

    return list;
  }, [direction]);

  const mainPhoto = ordered[0] ?? direction.hero;
  /* Миров с малым числом кадров два: лента может оказаться пустой, а
     боковых колонки — меньше двух. Ни одна клетка коллажа не выдумывается. */
  const sidePhotos = ordered.slice(1, 3);
  const stripPhotos = ordered
    .map((photo, index) => ({ photo, index }))
    .slice(sidePhotos.length + 1);

  const photos = useMemo<LightboxPhoto[]>(() => {
    const seen = new Set<string>();
    const list: LightboxPhoto[] = [];

    ordered.forEach((photo, index) => {
      if (seen.has(photo.src)) return;
      seen.add(photo.src);
      list.push({
        id: `${direction.id}-${index}`,
        src: photo.src,
        alt: photo.alt,
        width: photo.width,
        height: photo.height,
        caption: photo.caption ?? photo.alt,
        meta: direction.name,
      });
    });

    return list;
  }, [direction, ordered]);
  /* Идентификатор кадра привязан к src: дубль одного кадра (hero и галерея)
     открывается одним и тем же просмотром и тем же layoutId. */
  const idBySrc = useMemo(() => {
    const map = new Map<string, string>();
    photos.forEach((item) => map.set(item.src, item.id));
    return map;
  }, [photos]);

  const openPhoto = (photo: Photo) => {
    const id = idBySrc.get(photo.src);
    if (id) setActivePhotoId(id);
  };

  const sharedLayoutId = (photo: Photo): string | undefined => {
    const id = idBySrc.get(photo.src);
    return id ? `${LAYOUT_NAMESPACE}-${id}` : undefined;
  };

  return (
    <article
      id={direction.anchor}
      data-world={direction.id}
      style={worldVars(direction.palette)}
      aria-label={`Мир ${String(direction.order).padStart(2, "0")}: ${direction.name}`}
      className="palette-morph relative isolate bg-[var(--wm-bg)]"
    >
      {/* Стык палитр: фон предыдущего мира перетекает в фон этого. */}
      <div
        aria-hidden="true"
        className="h-20 w-full lg:h-36"
        style={{
          background: previousPalette
            ? `linear-gradient(180deg, ${previousPalette.bg} 0%, ${direction.palette.bg} 100%)`
            : `linear-gradient(180deg, transparent 0%, ${direction.palette.bg} 100%)`,
        }}
      />

      <div className="relative mx-auto flex w-full max-w-[1480px] flex-col gap-14 px-4 pb-14 sm:px-6 lg:px-10 lg:pb-20">
        <div className="grid items-start gap-9 lg:grid-cols-[minmax(0,0.94fr)_minmax(0,1.06fr)] lg:gap-12">
          {/* Коллаж: главный кадр, два боковых со смещением и параллаксом. */}
          <div className="flex flex-col gap-3.5">
            <Reveal from="up">
              <motion.figure
                layoutId={sharedLayoutId(mainPhoto)}
                className="group relative aspect-16/10 w-full cursor-zoom-in overflow-hidden rounded-[1.9rem] ring-1 ring-[color-mix(in_oklab,var(--wm-ink)_12%,transparent)]"
              >
                <button
                  type="button"
                  onClick={() => openPhoto(mainPhoto)}
                  aria-label={`Открыть кадр во весь экран: ${mainPhoto.alt}`}
                  className="absolute inset-0 z-20 cursor-zoom-in"
                />
                <Image
                  src={mainPhoto.src}
                  alt={mainPhoto.alt}
                  fill
                  loading="lazy"
                  decoding="async"
                  sizes="(max-width: 1024px) 92vw, 680px"
                  className="object-cover transition-transform duration-[900ms] ease-out group-hover:scale-[1.05]"
                />
                <span
                  aria-hidden="true"
                  className="absolute inset-x-0 bottom-0 z-10 bg-gradient-to-t from-[rgba(5,4,8,0.9)] to-transparent p-4 pt-20"
                >
                  <span className="block max-w-xl text-xs leading-snug text-[var(--wm-ink)] sm:text-sm">
                    {mainPhoto.caption ?? mainPhoto.alt}
                  </span>
                </span>
                <span
                  aria-hidden="true"
                  className="num absolute top-4 left-4 z-10 flex items-center gap-2 rounded-full bg-[rgba(5,4,8,0.55)] px-3 py-1.5 text-[0.6rem] tracking-[0.24em] text-[var(--wm-ink)] uppercase backdrop-blur-md"
                >
                  <Icon name={direction.icon} className="size-3.5" />
                  мир {String(direction.order).padStart(2, "0")}
                </span>
              </motion.figure>
            </Reveal>

            <div
              className={cn(
                "grid grid-cols-2 gap-3.5",
                sidePhotos.length === 1 && "grid-cols-1",
              )}
            >
              {sidePhotos[0] ? (
              <Reveal from="up" delay={0.06}>
                <Parallax y={34} className="h-full">
                  <motion.figure
                    layoutId={sharedLayoutId(sidePhotos[0])}
                    className="group relative aspect-4/5 w-full cursor-zoom-in overflow-hidden rounded-[1.5rem] ring-1 ring-[color-mix(in_oklab,var(--wm-ink)_12%,transparent)]"
                  >
                    <button
                      type="button"
                      onClick={() => openPhoto(sidePhotos[0])}
                      aria-label={`Открыть кадр во весь экран: ${sidePhotos[0].alt}`}
                      className="absolute inset-0 z-20 cursor-zoom-in"
                    />
                    <Image
                      src={sidePhotos[0].src}
                      alt={sidePhotos[0].alt}
                      fill
                      loading="lazy"
                      decoding="async"
                      sizes="(max-width: 640px) 46vw, 30vw"
                      className="object-cover transition-transform duration-[900ms] ease-out group-hover:scale-[1.06]"
                    />
                  </motion.figure>
                </Parallax>
              </Reveal>
              ) : null}

              {sidePhotos[1] ? (
              <Reveal from="up" delay={0.12} className="lg:translate-y-10">
                <Parallax y={-28} className="h-full">
                  <motion.figure
                    layoutId={sharedLayoutId(sidePhotos[1])}
                    className="group relative aspect-square w-full cursor-zoom-in overflow-hidden rounded-[1.5rem] ring-1 ring-[color-mix(in_oklab,var(--wm-ink)_12%,transparent)]"
                  >
                    <button
                      type="button"
                      onClick={() => openPhoto(sidePhotos[1])}
                      aria-label={`Открыть кадр во весь экран: ${sidePhotos[1].alt}`}
                      className="absolute inset-0 z-20 cursor-zoom-in"
                    />
                    <Image
                      src={sidePhotos[1].src}
                      alt={sidePhotos[1].alt}
                      fill
                      loading="lazy"
                      decoding="async"
                      sizes="(max-width: 640px) 46vw, 30vw"
                      className="object-cover transition-transform duration-[900ms] ease-out group-hover:scale-[1.06]"
                    />
                  </motion.figure>
                </Parallax>
              </Reveal>
              ) : null}
            </div>

            <div className="flex flex-wrap items-center justify-between gap-3 pl-1">
              <span className="num text-xs text-[var(--wm-muted)]">
                {photos.length} кадров мира · любой кадр открывается во весь экран
              </span>
              <button
                type="button"
                onClick={() => openPhoto(mainPhoto)}
                className="group inline-flex items-center gap-2 text-[0.66rem] tracking-[0.24em] text-[var(--wm-muted)] uppercase transition-colors hover:text-[var(--wm-accent)]"
              >
                смотреть все
                <ChevronRight
                  className="size-4 transition-transform duration-300 group-hover:translate-x-1"
                  aria-hidden="true"
                />
              </button>
            </div>
          </div>

          {/* История мира: надстрочник, заголовок, лид, абзацы, чем занят мир. */}
          <div className="flex flex-col gap-7">
            <Reveal from="up" className="flex flex-col gap-5">
              <div className="flex flex-wrap items-center gap-3">
                <Kicker index={String(direction.order).padStart(2, "0")}>
                  {direction.kicker}
                </Kicker>
                <StatusNowOpen schedule={direction.schedule} size="sm" showClock />
              </div>

              <SplitText
                as="h2"
                text={direction.headline}
                animateOnMount={false}
                stagger={0.05}
                className="max-w-2xl text-[clamp(1.85rem,3.5vw,3rem)] leading-[1.05] font-extrabold"
              />

              <p className="max-w-xl text-base leading-relaxed text-[var(--wm-muted)] sm:text-lg">
                {direction.lead}
              </p>
            </Reveal>

            <Reveal from="up" delay={0.08} className="flex flex-col gap-4">
              {direction.story.map((paragraph, index) => (
                <p
                  key={`${direction.id}-story-${index}`}
                  className="max-w-xl text-sm leading-relaxed text-[var(--wm-ink)]"
                >
                  {paragraph}
                </p>
              ))}
            </Reveal>

            <Reveal from="up" delay={0.12}>
              <ul className="flex flex-wrap gap-2" aria-label={`Чем занят мир: ${direction.shortName}`}>
                {direction.offers.map((offer) => (
                  <li key={offer}>
                    <span className="inline-flex items-center gap-2 rounded-full border border-[color-mix(in_oklab,var(--wm-accent)_28%,transparent)] bg-[var(--wm-accent-soft)] px-3 py-1.5 text-xs leading-snug text-[var(--wm-ink)]">
                      <span aria-hidden="true" className="size-1.5 shrink-0 rotate-45 bg-[var(--wm-accent)]" />
                      {offer}
                    </span>
                  </li>
                ))}
              </ul>
            </Reveal>

            <Reveal from="up" delay={0.16}>
              <GlassPanel flat radius="2xl" glowEdge className="p-5 sm:p-6">
                <span className="text-[0.64rem] font-semibold tracking-[0.28em] text-[var(--wm-muted)] uppercase">
                  {direction.tagline}
                </span>
                <ul className="mt-6 grid gap-6 sm:grid-cols-3">
                  {direction.facts.map((fact) => (
                    <li key={fact.label}>
                      <Counter
                        fact={fact}
                        valueClassName="text-3xl sm:text-[2.7rem]"
                        labelClassName="text-xs leading-snug"
                      />
                    </li>
                  ))}
                </ul>
              </GlassPanel>
            </Reveal>
          </div>
        </div>

        {/* Особенности зон мира */}
        <Reveal from="up" className="flex flex-col gap-6">
          <div className="flex flex-wrap items-end justify-between gap-4">
            <h3 className="max-w-xl text-xl leading-tight font-bold sm:text-2xl">
              Как устроен этот мир
            </h3>
            <Badge tone="accent" icon={<Icon name={direction.icon} className="size-3.5" />}>
              {direction.features.length} особенности
            </Badge>
          </div>

          <ul className="grid gap-3.5 sm:grid-cols-2">
            {direction.features.map((feature, index) => (
              <li key={`${direction.id}-feature-${feature.title}`}>
                <GlassPanel
                  flat
                  radius="2xl"
                  className="group flex h-full flex-col gap-3.5 p-5 transition-colors duration-300 hover:border-[color-mix(in_oklab,var(--wm-accent)_40%,transparent)]"
                >
                  <span className="flex items-center justify-between gap-3">
                    <span className="flex size-11 items-center justify-center rounded-2xl border border-[color-mix(in_oklab,var(--wm-accent)_30%,transparent)] bg-[var(--wm-accent-soft)] text-[var(--wm-accent)] transition-transform duration-300 group-hover:scale-110">
                      <Icon name={feature.icon} className="size-5" />
                    </span>
                    <span
                      aria-hidden="true"
                      className="num text-[0.66rem] tracking-[0.26em] text-[var(--wm-muted)]"
                    >
                      {String(index + 1).padStart(2, "0")}
                    </span>
                  </span>
                  <span className="text-base leading-snug font-semibold text-[var(--wm-ink)]">
                    {feature.title}
                  </span>
                  <span className="text-sm leading-relaxed text-[var(--wm-muted)]">
                    {feature.text}
                  </span>
                </GlassPanel>
              </li>
            ))}
          </ul>
        </Reveal>

        {/* График работы мира, телефон и лента кадров. Лента есть не во всех
            мирах: без кадров панель графика растягивается на всю ширину. */}
        <div
          className={cn(
            "grid gap-3.5",
            stripPhotos.length > 0 &&
              "lg:grid-cols-[minmax(0,1fr)_minmax(0,1.12fr)]",
          )}
        >
          <Reveal from="up">
            <GlassPanel flat radius="2xl" glowEdge className="flex h-full flex-col gap-5 p-5 sm:p-6">
              <div className="flex flex-wrap items-start justify-between gap-3">
                <span className="flex items-center gap-2.5 text-[0.64rem] font-semibold tracking-[0.24em] text-[var(--wm-muted)] uppercase">
                  <Clock className="size-4 text-[var(--wm-accent)]" aria-hidden="true" />
                  {direction.schedule.headline}
                </span>
                <StatusNowOpen schedule={direction.schedule} size="sm" />
              </div>

              <ul className="flex flex-col text-sm">
                {direction.schedule.entries.map((entry) => (
                  <li
                    key={`${direction.id}-schedule-${entry.label}`}
                    className="flex items-start justify-between gap-4 border-b border-[color-mix(in_oklab,var(--wm-ink)_8%,transparent)] py-2.5 last:border-b-0"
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

              <div className="mt-auto flex flex-col gap-4 border-t border-[color-mix(in_oklab,var(--wm-ink)_10%,transparent)] pt-5">
                <PhoneLink channel={phone} />
                <div className="flex flex-wrap gap-3">
                  <MagneticButton
                    onClick={() => openBooking(direction.id)}
                    iconLeft={<Icon name="calendar-heart" className="size-4" />}
                    ariaLabel={`Открыть форму заявки: ${direction.name}`}
                  >
                    {direction.ctaLabel}
                  </MagneticButton>
                  <MagneticButton
                    variant="outline"
                    onClick={() => scrollToId(SECTION_IDS.gallery)}
                    iconRight={
                      <ArrowRight
                        className="size-4 transition-transform duration-300 group-hover:translate-x-1"
                        aria-hidden="true"
                      />
                    }
                  >
                    К кадрам комплекса
                  </MagneticButton>
                </div>
              </div>
            </GlassPanel>
          </Reveal>

          {stripPhotos.length > 0 ? (
          <Reveal from="up" delay={0.08}>
            <GlassPanel flat radius="2xl" className="flex h-full flex-col gap-4 p-5 sm:p-6">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <span className="text-[0.64rem] font-semibold tracking-[0.28em] text-[var(--wm-muted)] uppercase">
                  Кадры мира
                </span>
                <span className="num text-xs text-[var(--wm-muted)]">
                  {photos.length} · {direction.shortName}
                </span>
              </div>

              <ul className="grid auto-rows-[5.5rem] grid-flow-row-dense grid-cols-2 gap-2.5 sm:auto-rows-[7rem] sm:grid-cols-3">
                {stripPhotos.map(({ photo, index }, position) => (
                  <li
                    key={`${direction.id}-strip-${index}`}
                    className={cn(position % 4 === 0 ? "row-span-2" : "row-span-1")}
                  >
                    <motion.figure
                      layoutId={sharedLayoutId(photo)}
                      className="group relative h-full w-full cursor-zoom-in overflow-hidden rounded-xl ring-1 ring-[color-mix(in_oklab,var(--wm-ink)_10%,transparent)]"
                    >
                      <button
                        type="button"
                        onClick={() => openPhoto(photo)}
                        aria-label={`Открыть кадр во весь экран: ${photo.alt}`}
                        className="absolute inset-0 z-20 cursor-zoom-in"
                      />
                      <Image
                        src={photo.src}
                        alt={photo.alt}
                        fill
                        loading="lazy"
                        decoding="async"
                        sizes="(max-width: 640px) 46vw, 26vw"
                        className="object-cover transition-transform duration-700 ease-out group-hover:scale-[1.08]"
                      />
                      <span
                        aria-hidden="true"
                        className="absolute inset-0 z-10 bg-gradient-to-t from-[rgba(5,4,8,0.8)] to-transparent opacity-70 transition-opacity duration-300 group-hover:opacity-100"
                      />
                      <span
                        aria-hidden="true"
                        className="num absolute bottom-2 left-2.5 z-20 text-[0.58rem] tracking-[0.2em] text-[var(--wm-ink)] uppercase"
                      >
                        {String(index + 1).padStart(2, "0")}
                      </span>
                    </motion.figure>
                  </li>
                ))}
              </ul>

              <p className="text-xs leading-relaxed text-[var(--wm-muted)]">
                Нажмите на кадр — он откроется во весь экран. Стрелки ← и →
                листают кадры этого мира, Esc закрывает просмотр.
              </p>
            </GlassPanel>
          </Reveal>
          ) : null}
        </div>
      </div>

      <Lightbox
        photos={photos}
        activeId={activePhotoId}
        onClose={() => setActivePhotoId(null)}
        onNavigate={setActivePhotoId}
        layoutNamespace={LAYOUT_NAMESPACE}
        title={`${direction.shortName} · кадры мира`}
      />
    </article>
  );
}

