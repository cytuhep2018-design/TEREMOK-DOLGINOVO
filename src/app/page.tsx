import { cacheLife } from "next/cache";
import { Footer } from "@/components/layout/Footer";
import { Assortment } from "@/components/sections/Assortment";
import { Craft } from "@/components/sections/Craft";
import { Gallery } from "@/components/sections/Gallery";
import { Hero } from "@/components/sections/Hero";
import { Location } from "@/components/sections/Location";
import { MorningTimeline } from "@/components/sections/MorningTimeline";

/**
 * Год юридической строки подвала. Footer — клиентский компонент, а new Date()
 * внутри клиентского рендера Next считает нестабильным значением prerender,
 * поэтому год считаем на сервере и фиксируем кэшем на время сборки: в первом
 * же байте HTML он уже есть, и гидрация не мигает.
 */
async function buildYear(): Promise<number> {
  "use cache";
  cacheLife("max");
  return new Date().getFullYear();
}

/**
 * Одностраничник пекарни «ТЕРЕМОК»: витрина → ремесло → ассортимент →
 * утро пекарни → кадры → как добраться → подвал-контакты. Магазинов,
 * бара и банкетного зала в конвейере больше нет: только хлеб, закваска,
 * сдоба, пироги и торты на заказ.
 */
export default async function Page() {
  const year = await buildYear();

  return (
    <main id="main">
      <Hero />
      <Craft />
      <Assortment />
      <MorningTimeline />
      <Gallery />
      <Location />
      <Footer year={year} />
    </main>
  );
}
