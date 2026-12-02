"use client";

/**
 * ══════════════════════════════════════════════════════════════════════════
 * ЭКРАН 04 — ЛОКАЦИЯ, ГРАФИКИ И СВЯЗЬ
 * ══════════════════════════════════════════════════════════════════════════
 * Финальный экран страницы собирает в одну исчерпывающую карточку места всё,
 * что нужно гостю, чтобы доехать: адрес и реквизиты, GPS-точку и Plus Code
 * с копированием в один тап, стилизованную схему участка, шесть графиков на
 * одной суточной шкале, четыре телефона и заявку в любой из пяти миров.
 *
 * Секция живёт в глобальном токене «TEREMOK gold»: она не принадлежит ни одному
 * из пяти миров и потому остаётся нейтральной, когда активен любой из них.
 * ══════════════════════════════════════════════════════════════════════════
 */

import { MagneticButton } from "@/components/motion/MagneticButton";
import { Parallax } from "@/components/motion/Parallax";
import { Reveal } from "@/components/motion/Reveal";
import { useBooking } from "@/components/sections/BookingModal";
import { ContactCards } from "@/components/sections/ContactCards";
import { GeoCopy } from "@/components/sections/GeoCopy";
import { ScheduleTimeline } from "@/components/sections/ScheduleTimeline";
import { StylizedMap } from "@/components/sections/StylizedMap";
import { GlassPanel } from "@/components/ui/GlassPanel";
import { Icon } from "@/components/ui/Icon";
import { PhoneLink } from "@/components/ui/PhoneLink";
import { SectionHeading } from "@/components/ui/SectionHeading";
import { StatusNowOpen } from "@/components/ui/StatusNowOpen";
import { COMPLEX, SECTION_COPY, SECTION_IDS } from "@/data/teremok";

/**
 * Экран «Как добраться»: адрес, координаты, схема проезда, графики, телефоны
 * и четыре сценария заявки.
 */
export function Location() {
  const meta = SECTION_COPY.location;
  const { open: openBooking } = useBooking();

  const mainPhone = COMPLEX.phones.find((channel) => channel.id === "main");

  return (
    <section
      id={SECTION_IDS.location}
      aria-label={meta.title}
      className="relative overflow-hidden py-24 md:py-32"
    >
      <div
        aria-hidden
        className="pointer-events-none absolute inset-x-0 top-0 h-px bg-gradient-to-r from-transparent via-[color-mix(in_oklab,var(--color-brand-400)_45%,transparent)] to-transparent"
      />
      <div
        aria-hidden
        className="pointer-events-none absolute -top-24 -left-40 hidden size-96 rounded-full bg-[radial-gradient(circle,color-mix(in_oklab,var(--color-brand-400)_14%,transparent),transparent_70%)] blur-3xl lg:block"
      />
      <div
        aria-hidden
        className="pointer-events-none absolute -right-40 bottom-24 hidden size-96 rounded-full bg-[radial-gradient(circle,color-mix(in_oklab,var(--color-brand-500)_12%,transparent),transparent_70%)] blur-3xl xl:block"
      />

      <div className="container-wide">
        {/* Шапка экрана + карточка адреса, которая живёт рядом всё время скролла секции. */}
        <div className="grid items-start gap-10 lg:grid-cols-[minmax(0,1fr)_minmax(0,23rem)]">
          <Reveal>
            <SectionHeading
              kickerIndex={meta.index}
              kicker={meta.kicker}
              title={meta.title}
              description={meta.description}
              className="max-w-4xl"
              titleClassName="max-w-none lg:text-6xl"
            />
          </Reveal>

          <Reveal delay={0.15} className="lg:sticky lg:top-28">
            <GlassPanel flat radius="2xl" glowEdge className="flex flex-col gap-4 p-5">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <span className="flex items-center gap-2.5 text-[0.62rem] font-semibold tracking-[0.24em] text-[var(--wm-muted)] uppercase">
                  <Icon name="map-pin" className="size-4 text-[var(--wm-accent)]" />
                  {meta.addressLabel}
                </span>
                <StatusNowOpen size="sm" />
              </div>

              <address className="text-lg leading-snug font-semibold text-[var(--wm-ink)] not-italic">
                {COMPLEX.actualAddress}
              </address>

              <p className="text-xs leading-relaxed text-[var(--wm-muted)]">{meta.addressHint}</p>

              <div className="flex flex-wrap gap-2">
                {COMPLEX.routes.map((route) => (
                  <MagneticButton
                    key={route.provider}
                    href={route.href}
                    external
                    size="sm"
                    variant="outline"
                    iconLeft={<Icon name="navigation" className="size-3.5" />}
                  >
                    {route.label}
                  </MagneticButton>
                ))}
              </div>

              {mainPhone ? (
                <PhoneLink channel={mainPhone} variant="compact" className="w-fit" />
              ) : null}
            </GlassPanel>
          </Reveal>
        </div>

        {/* Схема участка слева, точные координаты и реквизиты — справа. */}
        <div className="mt-8 grid gap-4 lg:grid-cols-12">
          <Reveal className="lg:col-span-7">
            <StylizedMap />
          </Reveal>

          <Reveal delay={0.1} from="up" className="flex flex-col gap-4 lg:col-span-5">
            <GeoCopy label={meta.geoLabel} value={COMPLEX.geo.value} hint={meta.geoHint} icon="map-pin" />
            <GeoCopy
              label={meta.plusCodeLabel}
              value={COMPLEX.geo.plusCode}
              hint={meta.plusCodeHint}
              icon="navigation"
              numeric={false}
            />

            <GlassPanel flat radius="2xl" className="flex flex-col gap-3.5 p-5">
              <span className="flex items-center gap-2.5 text-[0.62rem] font-semibold tracking-[0.24em] text-[var(--wm-muted)] uppercase">
                <Icon name="badge-check" className="size-4 text-[var(--wm-accent)]" />
                {meta.legalLabel}
              </span>
              <p className="text-xs leading-relaxed text-[var(--wm-muted)]">{meta.legalHint}</p>

              <dl className="flex flex-col gap-3.5 border-t border-[color-mix(in_oklab,var(--wm-ink)_8%,transparent)] pt-4">
                <div className="flex flex-col gap-1">
                  <dt className="text-[0.6rem] font-semibold tracking-[0.2em] text-[var(--wm-muted)] uppercase">
                    {meta.legalLegalAddressLabel}
                  </dt>
                  <dd className="text-sm leading-snug text-[var(--wm-ink)]">
                    <span className="font-semibold">{COMPLEX.legalName}</span>
                    <span className="text-[var(--wm-muted)]"> · </span>
                    {COMPLEX.legalAddress}
                  </dd>
                </div>

                <div className="flex flex-col gap-1">
                  <dt className="text-[0.6rem] font-semibold tracking-[0.2em] text-[var(--wm-muted)] uppercase">
                    {meta.legalActualAddressLabel}
                  </dt>
                  <dd className="text-sm leading-snug text-[var(--wm-ink)]">
                    {COMPLEX.actualAddress}
                  </dd>
                </div>

                <div className="flex flex-col gap-1">
                  <dt className="text-[0.6rem] font-semibold tracking-[0.2em] text-[var(--wm-muted)] uppercase">
                    {meta.timezoneLabel}
                  </dt>
                  <dd className="flex flex-wrap items-center gap-2 text-sm leading-snug text-[var(--wm-ink)]">
                    <span className="num">{COMPLEX.timezone}</span>
                    <span className="text-[0.68rem] text-[var(--wm-muted)]">{meta.timezoneHint}</span>
                  </dd>
                </div>
              </dl>
            </GlassPanel>
          </Reveal>
        </div>

        {/* Графики всех шести расписаний и телефоны в один тап. */}
        <div className="mt-4 grid gap-4 lg:grid-cols-12">
          <Reveal className="lg:col-span-7">
            <ScheduleTimeline />
          </Reveal>

          <Reveal delay={0.12} className="lg:col-span-5">
            <GlassPanel flat radius="2xl" glowEdge className="h-full p-5">
              <ContactCards />
            </GlassPanel>
          </Reveal>
        </div>

        {/* Заявка в любой из миров: четыре сценария, один и тот же оператор. */}
        <Reveal delay={0.12} className="mt-4">
          <Parallax y={20}>
            <GlassPanel radius="3xl" glowEdge className="relative overflow-hidden p-6 sm:p-8">
              <div
                aria-hidden
                className="pointer-events-none absolute inset-0 bg-[radial-gradient(120%_120%_at_100%_0%,color-mix(in_oklab,var(--color-brand-500)_16%,transparent),transparent_55%)]"
              />

              <div className="relative flex flex-col gap-6">
                <div className="flex flex-wrap items-end justify-between gap-6">
                  <div className="flex max-w-2xl flex-col gap-2.5">
                    <h3 className="text-2xl leading-[1.06] font-semibold tracking-[0.01em] text-balance text-[var(--wm-ink)] sm:text-4xl">
                      {meta.bookingLabel}
                    </h3>
                    <p className="text-sm leading-relaxed text-[var(--wm-muted)]">
                      {meta.bookingText}
                    </p>
                  </div>

                  <p className="flex max-w-sm items-center gap-2.5 text-[0.68rem] leading-relaxed text-[var(--wm-muted)]">
                    <Icon name="clock" className="size-4 shrink-0 text-[var(--color-brand-400)]" />
                    {meta.asideCtaHint}
                  </p>
                </div>

                <div className="flex flex-wrap gap-2.5">
                  <MagneticButton
                    onClick={() => openBooking("complex")}
                    iconLeft={<Icon name="hand-platter" className="size-4" />}
                  >
                    {meta.bookingCta}
                  </MagneticButton>
                  <MagneticButton
                    variant="outline"
                    onClick={() => openBooking("banquet")}
                    iconLeft={<Icon name="crown" className="size-4" />}
                  >
                    {meta.bookingBanquetCta}
                  </MagneticButton>
                  <MagneticButton
                    variant="outline"
                    onClick={() => openBooking("bar")}
                    iconLeft={<Icon name="wine" className="size-4" />}
                  >
                    {meta.bookingBarCta}
                  </MagneticButton>
                  <MagneticButton
                    variant="outline"
                    onClick={() => openBooking("bakery")}
                    iconLeft={<Icon name="croissant" className="size-4" />}
                  >
                    {meta.bookingBakeryCta}
                  </MagneticButton>
                </div>
              </div>
            </GlassPanel>
          </Parallax>
        </Reveal>
      </div>
    </section>
  );
}


