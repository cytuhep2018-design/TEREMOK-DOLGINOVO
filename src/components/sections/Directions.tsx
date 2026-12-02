"use client";

/**
 * ══════════════════════════════════════════════════════════════════════════
 * МИРЫ КОМПЛЕКСА — пять историй, сшитых в одно полотно
 * ══════════════════════════════════════════════════════════════════════════
 * Порядок задаёт `DIRECTIONS` — он же порядок вкладок Навигатора и чипов
 * фильтра галереи. Каждая секция сама красит свой фон переменными --wm-*,
 * поэтому здесь только пояснение-завязка да передача палитры предыдущего
 * мира: стык двух миров обязан перетекать, а не обрываться цветной полосой.
 * Прокрутка к миру идёт через якоря `direction.anchor` и Lenis-смещение
 * шапки, поэтому заголовки миров никогда не прячутся под фиксированной
 * шапкой и компас-колонкой.
 * ══════════════════════════════════════════════════════════════════════════
 */

import { Reveal } from "@/components/motion/Reveal";
import { SectionHeading } from "@/components/ui/SectionHeading";
import { DIRECTIONS, SECTION_COPY } from "@/data/teremok";
import { DirectionStory } from "./DirectionStory";

export function Directions() {
  return (
    <div className="relative">
      <div className="mx-auto w-full max-w-[1480px] px-4 pt-4 pb-2 sm:px-6 lg:px-10 lg:pt-6">
        <Reveal from="up">
          <SectionHeading
            kickerIndex={SECTION_COPY.worlds.index}
            kicker={SECTION_COPY.worlds.kicker}
            title={SECTION_COPY.worlds.title}
            description={SECTION_COPY.worlds.description}
          />
        </Reveal>
      </div>

      {DIRECTIONS.map((direction, index) => (
        <DirectionStory
          key={direction.id}
          direction={direction}
          previousPalette={
            index === 0 ? undefined : DIRECTIONS[index - 1].palette
          }
        />
      ))}
    </div>
  );
}
