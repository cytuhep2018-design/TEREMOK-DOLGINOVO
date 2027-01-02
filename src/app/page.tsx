import { Footer } from "@/components/layout/Footer";
import { Assortment } from "@/components/sections/Assortment";
import { Craft } from "@/components/sections/Craft";
import { Faq } from "@/components/sections/Faq";
import { Gallery } from "@/components/sections/Gallery";
import { Hero } from "@/components/sections/Hero";
import { Location } from "@/components/sections/Location";
import { MorningTimeline } from "@/components/sections/MorningTimeline";
import { PressSection } from "@/components/sections/PressSection";

/**
 * Год юридической строки подвала. Footer — клиентский компонент, а new Date()
 * внутри клиентского рендера Next считает нестабильным значением prerender,
 * поэтому год считаем на сервере и фиксируем на время сборки: в режиме
 * экспорта (output: "export") вся страница пререндерится один раз на билде,
 * так что значение уже «запечено» в первом байте HTML и гидрация не мигает.
 *
 * «use cache» + cacheLife здесь убраны: это фича cacheComponents, а он
 * несовместим со статическим экспортом (см. комментарий в next.config.ts).
 * При возврате в локальный dev-режим их возвращают вместе с cacheComponents.
 */
function buildYear(): number {
  return new Date().getFullYear();
}

/**
 * Одностраничник пекарни «ТЕРЕМОК»: витрина → ремесло → ассортимент →
 * утро пекарни → кадры → публикации о пекарне → как добраться → подвал.
 * Магазинов, бара и банкетного зала в конвейере больше нет: только хлеб,
 * хлеб, сдоба, слойки и торты на заказ.
 *
 * `max-w-full overflow-x-clip` на <main> — второй пояс мобильной защиты
 * (320–430px): clip не создаёт скролл-контейнер (в отличие от hidden) и не
 * ломает sticky/Lenis, но не даёт широкой вложенности распузить страницу за
 * правый край экрана. Так же закрыты html и body в globals.css.
 */
export default function Page() {
  const year = buildYear();

  return (
    <main id="main" className="max-w-full overflow-x-clip pb-24 md:pb-0">
      <Hero />
      <Craft />
      <Assortment />
      <MorningTimeline />
      <Gallery />
      <PressSection />
      <Faq />
      <Location />
      <Footer year={year} />
    </main>
  );
}
