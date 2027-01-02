"use client";

/**
 * ══════════════════════════════════════════════════════════════════════════
 * АССОРТИМЕНТ — четыре корзины витрины
 * ══════════════════════════════════════════════════════════════════════════
 * Свежий хлеб, сдоба и слойки, торты на заказ и выпечка к завтраку. Карточка
 * корзины наклоняется к курсору (TiltCard) и бликует — как противень, подставленный
 * к жерлу печи. Кнопки заказа ведут на прямой звонок в пекарню: форма заявки
 * отключена, заказ принимается только по телефону +375 (29) 608-82-82.
 *
 * Цен и корзины на сайте нет — это визитка: вместо цены список того, что
 * печём, и примечание о партиях и свежести.
 * ══════════════════════════════════════════════════════════════════════════
 */

import Image from "next/image";
import { MagneticButton } from "@/components/motion/MagneticButton";
import { Reveal } from "@/components/motion/Reveal";
import { TiltCard } from "@/components/motion/TiltCard";
import { GlassPanel } from "@/components/ui/GlassPanel";
import { Icon } from "@/components/ui/Icon";
import { SectionHeading } from "@/components/ui/SectionHeading";
import { BAKERY, CATEGORIES, SECTION_COPY, SECTION_IDS } from "@/data/teremok";
import { trackPhoneClick } from "@/lib/metrika";
import { pickPhone, toPhoneHref } from "@/lib/utils";

const COPY = SECTION_COPY.assortment;

/** Канал заказов: все кнопки карточек звонят сюда, номер берут из BAKERY.phones. */
const ORDER_PHONE = pickPhone(BAKERY.phones, "order");
const ORDER_PHONE_HREF = toPhoneHref(ORDER_PHONE.number);

/** Экран ассортимента: четыре корзины выпечки с реальными кадрами витрины. */
export function Assortment() {
  return (
    <section
      id={SECTION_IDS.assortment}
      className="relative border-t border-[color-mix(in_oklab,var(--wm-ink)_8%,transparent)] py-20 sm:py-24 lg:py-32"
    >
      <div className="mx-auto flex w-full max-w-[1480px] flex-col gap-14 px-4 sm:px-6 lg:px-10">
        <Reveal from="up">
          <SectionHeading
            kicker={COPY.kicker}
            kickerIndex={COPY.index}
            title={COPY.title}
            description={COPY.description}
            aside={
              <MagneticButton
                href={ORDER_PHONE_HREF}
                onClick={() => trackPhoneClick("cakes")}
                strength={18}
                iconLeft={<Icon name="cake-slice" className="size-4" />}
                ariaLabel={`Позвонить: ${ORDER_PHONE.display}`}
              >
                {COPY.openLabel}
              </MagneticButton>
            }
          />
        </Reveal>

        <div className="grid gap-6 lg:grid-cols-2">
          {CATEGORIES.map((category, index) => (
            <Reveal
              key={category.id}
              from="up"
              delay={index * 0.05}
              amount={0.2}
              className="flex h-full"
            >
              <TiltCard intensity={6} className="h-full">
                <GlassPanel
                  radius="2xl"
                  glowEdge
                  className="flex h-full flex-col gap-6 p-5 sm:p-7"
                >
                  {/* Кадр корзины: обложка повторяет пропорции фотографии,
                      чтобы вертикальные торты и сдоба не обрезались до полосы. */}
                  <div className="relative aspect-[4/5] overflow-hidden rounded-[1.3rem] sm:aspect-[4/3]">
                    <Image
                      src={category.image.src}
                      alt={category.image.alt}
                      width={category.image.width}
                      height={category.image.height}
                      sizes="(max-width: 1024px) 92vw, (max-width: 1480px) 45vw, 640px"
                      className="size-full object-cover transition-transform duration-[1100ms] ease-[cubic-bezier(0.16,1,0.3,1)] group-hover:scale-[1.07]"
                    />
                    <span
                      aria-hidden="true"
                      className="pointer-events-none absolute inset-0 bg-gradient-to-t from-night-950/82 via-night-950/8 to-transparent"
                    />
                    <span className="absolute top-3 left-3 flex items-center gap-2 rounded-full bg-night-950/74 px-3 py-1.5 backdrop-blur-md">
                      <Icon
                        name={category.icon}
                        className="size-4 text-[var(--wm-accent)]"
                      />
                      <span className="num text-[0.62rem] tracking-[0.26em] text-[var(--wm-ink)]">
                        {category.index}
                      </span>
                    </span>
                    {category.image.caption ? (
                      <span className="absolute bottom-3 left-3 rounded-full bg-night-950/72 px-3 py-1.5 text-[0.62rem] tracking-[0.18em] text-[var(--wm-ink)] uppercase backdrop-blur-md">
                        {category.image.caption}
                      </span>
                    ) : null}
                  </div>

                  <div className="flex flex-col gap-3">
                    <span className="text-[0.62rem] font-semibold tracking-[0.24em] text-[var(--wm-accent)] uppercase">
                      {category.name}
                    </span>
                    <h3 className="min-w-0 font-display text-[1.4rem] leading-tight font-semibold break-words hyphens-auto text-[var(--wm-ink)] sm:text-[1.8rem]">
                      {category.headline}
                    </h3>
                    <p className="text-[0.96rem] leading-relaxed text-[var(--wm-muted)]">
                      {category.description}
                    </p>
                  </div>

                  <div className="flex flex-col gap-3">
                    <span className="text-[0.62rem] tracking-[0.24em] text-[var(--wm-muted)] uppercase">
                      {COPY.itemsLabel}
                    </span>
                    <ul className="grid gap-2 sm:grid-cols-2">
                      {category.items.map((item) => (
                        <li
                          key={item}
                          className="flex items-start gap-2.5 text-sm leading-snug text-[var(--wm-ink)]"
                        >
                          <span
                            aria-hidden="true"
                            className="mt-1.5 size-1.5 shrink-0 rounded-full bg-[var(--wm-accent)]"
                          />
                          {item}
                        </li>
                      ))}
                    </ul>
                  </div>

                  <p className="mt-auto flex flex-col gap-1.5 rounded-[1.15rem] border border-[color-mix(in_oklab,var(--wm-ink)_10%,transparent)] p-4 text-sm leading-relaxed text-[var(--wm-muted)]">
                    <span className="text-[0.62rem] tracking-[0.24em] text-[var(--wm-muted)] uppercase">
                      {COPY.noteLabel}
                    </span>
                    {category.note}
                  </p>

                  <MagneticButton
                    href={ORDER_PHONE_HREF}
                    onClick={() => trackPhoneClick("cakes")}
                    variant="outline"
                    size="sm"
                    strength={16}
                    fullWidth
                    className="w-full sm:w-fit"
                    ariaLabel={`Заказать по телефону: ${ORDER_PHONE.display}`}
                  >
                    {`${category.ctaLabel} · ${ORDER_PHONE.display}`}
                  </MagneticButton>
                </GlassPanel>
              </TiltCard>
            </Reveal>
          ))}
        </div>
      </div>
    </section>
  );
}
