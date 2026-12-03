/**
 * Разметка schema.org для поисковиков: карточка Bakery строится
 * исключительно из BAKERY и CATEGORIES — никаких отдельных «рекламных»
 * данных, чтобы на странице и в разметке не разъезжались адрес, телефоны
 * и график. Часы отдают обоими сезонными режимами, и каждый интервал помечен
 * validFrom/validThrough: поисковик берёт тот период, который действует
 * сегодня, а не смешивает зимние и летние часы.
 */
import { BAKERY, CATEGORIES, MARQUEE_WORDS } from "@/data/teremok";
import { absoluteUrl } from "@/lib/base-path";
import { seasonBounds, toIsoTime } from "@/lib/utils";

/** Дни недели в формате schema.org: индекс 0 — понедельник. */
const SCHEMA_DAYS = [
  "Monday",
  "Tuesday",
  "Wednesday",
  "Thursday",
  "Friday",
  "Saturday",
  "Sunday",
] as const;

/**
 * Часы работы по обоим сезонам: каждую строку графика ограничивают датами
 * его периода. Год и месяц передаёт макет — модуль часы не трогает, поэтому
 * вывод сервера остаётся детерминированным.
 */
function seasonalOpeningHours(year: number, month: number) {
  const specification: Array<{
    "@type": string;
    dayOfWeek: string[];
    opens: string;
    closes: string;
    validFrom: string;
    validThrough: string;
  }> = [];

  for (const season of BAKERY.seasons) {
    const { validFrom, validThrough } = seasonBounds(season, year, month);

    for (const entry of season.schedule.entries) {
      const { open, close } = entry;
      if (!open || !close) continue;

      specification.push({
        "@type": "OpeningHoursSpecification",
        dayOfWeek: entry.days.map((day) => SCHEMA_DAYS[day] ?? SCHEMA_DAYS[0]),
        opens: toIsoTime(open),
        closes: toIsoTime(close),
        validFrom,
        validThrough,
      });
    }
  }

  return specification;
}

/**
 * JSON-LD одной строкой (значения детерминированы — нет расхождений SSR/CSR).
 * year и month задают только календарный год дат validFrom/validThrough.
 */
export function localBusinessJsonLd(year: number, month: number): string {
  return JSON.stringify({
    "@context": "https://schema.org",
    "@type": "Bakery",
    "@id": `${BAKERY.siteUrl}/#bakery`,
    name: `Пекарня и кондитерская «${BAKERY.name}»`,
    legalName: BAKERY.legalName,
    slogan: BAKERY.tagline,
    description: BAKERY.description,
    url: BAKERY.siteUrl,
    // Изображения отдаём абсолютными URL текущего деплоя: относительный путь
    // «/TEREMOK-DOLGINOVO/images/…» поисковик понял бы как путь в корне домена.
    image: [BAKERY.hero, ...BAKERY.facade].map((photo) => absoluteUrl(photo.src)),
    address: {
      "@type": "PostalAddress",
      streetAddress: "ул. Советская, 2А",
      addressLocality: "аг. Долгиново",
      addressRegion: "Минская область",
      postalCode: "222424",
      addressCountry: "BY",
    },
    geo: {
      "@type": "GeoCoordinates",
      latitude: BAKERY.geo.lat,
      longitude: BAKERY.geo.lng,
    },
    telephone: BAKERY.phones.map((phone) => phone.number),
    openingHoursSpecification: seasonalOpeningHours(year, month),
    hasMap: BAKERY.routes.map((route) => route.href),
    knowsAbout: [...MARQUEE_WORDS, ...CATEGORIES.map((category) => category.name)],
    makesOffer: CATEGORIES.map((category) => ({
      "@type": "Offer",
      itemOffered: {
        "@type": "Product",
        name: category.name,
        description: category.description,
        image: absoluteUrl(category.image.src),
      },
    })),
  });
}
