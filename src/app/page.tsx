import { Footer } from "@/components/layout/Footer";
import { Directions } from "@/components/sections/Directions";
import { Gallery } from "@/components/sections/Gallery";
import { Hero } from "@/components/sections/Hero";
import { Location } from "@/components/sections/Location";
import { Navigator } from "@/components/sections/Navigator";

/**
 * Год юридической строки подвала. Footer — клиентский компонент, а new Date()
 * внутри клиентского рендера Next считает нестабильным значением prerender,
 * поэтому год считаем на сервере и фиксируем кэшем на время сборки: в первом
 * же байте HTML он уже есть, и гидрация не мигает.
 *
 * «use cache» + cacheLife здесь убраны: они требуют cacheComponents, а он
 * несовместим с output: "export" (см. next.config.ts). В режиме экспорта вся
 * страница пререндерится один раз на билде, поэтому серверный вызов и так
 * отдаёт фиксированное значение года.
 */
function buildYear(): number {
  return new Date().getFullYear();
}

/**
 * Конвейер экранов: Hero → Navigator → Directions → Gallery → Location → Footer.
 * Этап 1 — первый экран и подвал; экраны «миров», галереи и локации
 * подключаются на Этапе 2 в этом же порядке.
 */
export default function Page() {
  const year = buildYear();

  return (
    <main id="main">
      <Hero />
      <Navigator />
      <Directions />
      <Gallery />
      <Location />
      <Footer year={year} />
    </main>
  );
}
