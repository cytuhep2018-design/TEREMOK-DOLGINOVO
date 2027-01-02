"use client";

/**
 * ══════════════════════════════════════════════════════════════════════════
 * ЧАСТЫЕ ВОПРОСЫ — расписание выпечки, сроки заказов и адрес пекарни
 * ══════════════════════════════════════════════════════════════════════════
 * Пары «вопрос — ответ» приходят из `FAQ` (src/data/teremok.ts): там они сверены
 * с `BAKERY.seasons`, `MORNING_TIMELINE` и `SECTION_COPY.location`, поэтому
 * секция не заводила собственных часов, сроков и адресов — только рисует.
 *
 * Раскрытие делает нативная пара `<details>` / `<summary>`: никакого состояния,
 * `useEffect` или счётчика кликов в компоненте нет, весь HTML статический и
 * отвечает уже в первом байте. Стрелка-шеврон — декоративная (`aria-hidden`),
 * системный маркер `<summary>` скрыт утилитой `marker:hidden`, а поворот рисует
 * CSS-селектор `group-open:` — тот же приём, что и стрелки в шапке.
 *
 * Доступность: `<summary>` сам себя делает кнопкой с состоянием `expanded`,
 * поэтому `aria-expanded` вручную не ставим (дублирование состояния). Открытым
 * по умолчанию держим первый вопрос, чтобы хотя бы один ответ был виден сразу и
 * в HTML до гидрации.
 *
 * Мобильные 320–430px: у колонок `min-w-0`, у вопроса и ответа — `break-words`,
 * сетка `md:grid-cols-2` на узком экране складывается в одну колонку, поэтому
 * длинные ответы не распирают карточку за правый край.
 * ══════════════════════════════════════════════════════════════════════════
 */

import { ChevronDown } from "lucide-react";
import { Reveal } from "@/components/motion/Reveal";
import { Kicker } from "@/components/ui/Kicker";
import { SectionHeading } from "@/components/ui/SectionHeading";
import { FAQ, SECTION_IDS } from "@/data/teremok";

/** Надстрочник, заголовок и пояснение секции (тексты живут здесь — см. .clinerules). */
const KICKER_INDEX = "05.5";
const KICKER = "Частые вопросы";
const TITLE = "Отвечаем на то, что спрашивают чаще всего";
const DESCRIPTION =
  "Свежий хлеб ждём к 08:00, торты и караваны принимаем минимум за сутки, а пекарня стоит у дороги на Советской — с удобным подъездом для авто и подходом для пешеходов.";

/** Подпись счётчика вопросов в правом слоте заголовка. */
const COUNT_LABEL = "вопроса из жизни пекарни";
/** Нижняя строка секции: куда идти, если ответа не нашлось. */
const ASIDE_HINT =
  "Не нашли свой вопрос — позвоните на канал заказов, подскажем наличие и сроки за минуту.";
/** Надстрочник нижней строки секции. */
const ASIDE_KICKER = "Остались вопросы";

/**
 * Одна карточка вопроса: `<details>` раскрывается сам, компонент ничего не
 * запоминает — поэтому `open` ставим только первому вопросу (индекс 0), чтобы
 * хотя бы один ответ был виден уже в статическом HTML.
 */
function FaqItem({
  item,
  index,
}: {
  item: Readonly<{ q: string; a: string }>;
  index: number;
}) {
  return (
    <Reveal from="up" delay={index * 0.05} className="flex h-full">
      <details
        open={index === 0}
        className="group/faq flex min-w-0 flex-1 flex-col rounded-[1.4rem] border border-[color-mix(in_oklab,var(--wm-ink)_14%,transparent)] p-5 transition-colors duration-500 hover:border-[color-mix(in_oklab,var(--wm-accent)_45%,transparent)] sm:p-6"
      >
        <summary className="marker:hidden flex cursor-pointer list-none items-start justify-between gap-4 text-[1.02rem] leading-snug font-semibold break-words hyphens-auto text-[var(--wm-ink)] sm:text-[1.1rem]">
          <span className="flex min-w-0 flex-1 items-start gap-3">
            <span className="num mt-px shrink-0 text-[0.68rem] tracking-[0.18em] text-[var(--wm-accent)] uppercase">
              {String(index + 1).padStart(2, "0")}
            </span>
            <span className="min-w-0">{item.q}</span>
          </span>
          <ChevronDown
            aria-hidden="true"
            className="size-5 shrink-0 text-[var(--wm-accent)] transition-transform duration-500 group-open/faq:rotate-180"
          />
        </summary>

        <p className="mt-3.5 border-t border-[color-mix(in_oklab,var(--wm-ink)_10%,transparent)] pt-4 text-sm leading-relaxed break-words text-[var(--wm-muted)] sm:text-[0.95rem]">
          {item.a}
        </p>
      </details>
    </Reveal>
  );
}

/** Экран частых вопросов: расписание выпечки, сроки заказов и адрес пекарни. */
export function Faq() {
  return (
    <section
      id={SECTION_IDS.faq}
      className="relative border-t border-[color-mix(in_oklab,var(--wm-ink)_8%,transparent)] py-20 sm:py-24 lg:py-32"
    >
      <div className="mx-auto flex w-full max-w-[1480px] flex-col gap-12 overflow-x-clip px-4 sm:px-6 lg:px-10">
        <Reveal from="up">
          <SectionHeading
            kicker={KICKER}
            kickerIndex={KICKER_INDEX}
            title={TITLE}
            description={DESCRIPTION}
            aside={
              <span className="num inline-flex max-w-sm items-center gap-2 rounded-full border border-[color-mix(in_oklab,var(--wm-ink)_14%,transparent)] px-4 py-2.5 text-xs tracking-[0.18em] text-[var(--wm-muted)] uppercase">
                <span
                  aria-hidden="true"
                  className="size-1.5 shrink-0 rounded-full bg-[var(--wm-accent)]"
                />
                <span className="min-w-0 break-words">
                  {FAQ.length} {COUNT_LABEL}
                </span>
              </span>
            }
          />
        </Reveal>

        <div className="grid min-w-0 grid-cols-1 items-stretch gap-5 md:grid-cols-2">
          {FAQ.map((item, index) => (
            <FaqItem key={item.q} item={item} index={index} />
          ))}
        </div>

        <Reveal
          from="up"
          className="flex min-w-0 flex-wrap items-center gap-3 text-sm text-[var(--wm-muted)]"
        >
          <Kicker line={false}>{ASIDE_KICKER}</Kicker>
          <span className="min-w-0 max-w-2xl leading-relaxed break-words">{ASIDE_HINT}</span>
        </Reveal>
      </div>
    </section>
  );
}