/**
 * Разметка schema.org для поисковиков: карточка LocalBusiness строится
 * исключительно из COMPLEX — никаких отдельных «рекламных» данных.
 */
import { COMPLEX, MARQUEE_WORDS } from "@/data/teremok";
import { absoluteUrl } from "@/lib/base-path";
import { toIsoTime } from "@/lib/utils";
import type { ScheduleEntry } from "@/types/teremok";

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

function openingHours(entries: ScheduleEntry[]) {
  const specification: Array<{
    "@type": string;
    dayOfWeek: string[];
    opens: string;
    closes: string;
  }> = [];

  for (const entry of entries) {
    const { open, close } = entry;
    if (!open || !close) continue;

    specification.push({
      "@type": "OpeningHoursSpecification",
      dayOfWeek: entry.days.map((day) => SCHEMA_DAYS[day] ?? SCHEMA_DAYS[0]),
      opens: toIsoTime(open),
      closes: toIsoTime(close),
    });
  }

  return specification;
}

/** JSON-LD одной строкой (значения детерминированы — нет расхождений SSR/CSR). */
export function localBusinessJsonLd(): string {
  return JSON.stringify({
    "@context": "https://schema.org",
    "@type": "LocalBusiness",
    "@id": `${COMPLEX.siteUrl}/#complex`,
    name: `Комплекс «${COMPLEX.name}»`,
    legalName: COMPLEX.legalName,
    slogan: COMPLEX.tagline,
    description: COMPLEX.description,
    url: COMPLEX.siteUrl,
    // Изображения отдаём абсолютными URL текущего деплоя: относительный путь
    // «/TEREMOK-DOLGINOVO/images/…» поисковик понял бы как путь в корне домена.
    image: COMPLEX.facade.map((photo) => absoluteUrl(photo.src)),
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
      latitude: COMPLEX.geo.lat,
      longitude: COMPLEX.geo.lng,
    },
    telephone: COMPLEX.phones.map((phone) => phone.number),
    openingHoursSpecification: openingHours(COMPLEX.schedule.entries),
    hasMap: COMPLEX.routes.map((route) => route.href),
    knowsAbout: MARQUEE_WORDS,
  });
}
