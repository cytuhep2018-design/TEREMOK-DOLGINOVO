import { BAKERY } from "@/data/teremok";
import type { PhoneChannel, Schedule, SeasonId, SeasonSchedule } from "@/types/teremok";

/**
 * Классы: склейка truthy-значений, вложенные массивы поддерживаются.
 * bigint в списке не зря: ReactNode в React 19 включает bigint, поэтому
 * выражение «reactNode && …» даёт в union в том числе 0n.
 */
type ClassValue = string | number | bigint | false | null | undefined | ClassValue[];

export function cn(...parts: ClassValue[]): string {
  const flat: string[] = [];
  const walk = (value: ClassValue): void => {
    if (value === false || value === null || value === undefined) return;
    if (Array.isArray(value)) {
      value.forEach(walk);
      return;
    }
    flat.push(String(value));
  };
  parts.forEach(walk);
  return flat.join(" ");
}

/** +375 (1771) 2-19-65 → tel:+375177121965 */
export function toPhoneHref(number: string): string {
  return `tel:${number.replace(/[^\d+]/g, "")}`;
}

export function toSmsHref(number: string): string {
  return `sms:${number.replace(/[^\d+]/g, "")}`;
}

export function pad2(value: number): string {
  return value.toString().padStart(2, "0");
}

export function clamp(value: number, min: number, max: number): number {
  return Math.min(Math.max(value, min), max);
}

/** Телефон пекарни по id канала. */
export function pickPhone(
  phones: PhoneChannel[],
  id: PhoneChannel["id"],
): PhoneChannel {
  const found = phones.find((phone) => phone.id === id);
  if (!found) {
    throw new Error(`Телефонный канал «${id}» отсутствует в BAKERY.phones`);
  }
  return found;
}

/**
 * Время открытия витрины по первому графику сезона, который показывают до
 * первой сверки с клиентскими часами: «08:00». Его отдаёт серверный HTML в
 * бейдже статуса и в шкале графика, поэтому страница никогда не стартует с
 * «--:--» или «Уточняем статус» — эти строки видны только до гидрации JS.
 */
export const DEFAULT_OPENING_TIME: string =
  BAKERY.seasons[0]?.schedule.entries.find((entry) => entry.open)?.open ?? "08:00";

/**
 * Фолбэк-подпись статуса работы для статического HTML: «Режим работы: с 08:00».
 * Час берут из графика, а не хардкодят, — часы правят только в `BAKERY.seasons`.
 */
export const FALLBACK_STATUS_LABEL: string = `Режим работы: с ${DEFAULT_OPENING_TIME}`;

/**
 * Ссылка на маршрут с координатами пекарни в query (fallback, если короткая ссылка недоступна). */
export function routeWithGeo(href: string, geo: { lat: number; lng: number }): string {
  return `${href}?z=17&ll=${geo.lng}%2C${geo.lat}&l=map`;
}

/**
 * Текущий год по серверным часам.
 * НЕ звать из клиентских компонентов: new Date() во время prerender Next
 * признаёт нестабильным значением — готовый год отдают пропсом из
 * Server Component (см. src/app/page.tsx и Footer).
 */
export function currentYear(): number {
  return new Date().getFullYear();
}

/**
 * Разбивка лид-абзаца на законченные строки: каждая строка выезжает из-под
 * своей маски (LineMaskText). Хвост, не уместившийся в лимит, склеивается
 * в последнюю строку, чтобы текст не обрывался.
 */
export function splitSentences(text: string, limit = 3): string[] {
  const parts = text
    .split(/(?<=[.!?])\s+/)
    .map((part) => part.trim())
    .filter(Boolean);

  if (parts.length <= limit) return parts;
  return [...parts.slice(0, limit - 1), parts.slice(limit - 1).join(" ")];
}

/** Краткие названия дней: индекс 0 — понедельник. */
/**
 * Русская плюрализация счётчика: формы — [один, несколько, много]. Счётчики
 * кадров, отзывов и фактов встречаются в нескольких секциях, поэтому общие
 * правила склонения живут здесь, а не внутри компонентов.
 */
export function pluralizeRu(
  count: number,
  forms: readonly [string, string, string],
): string {
  const value = Math.abs(Math.trunc(count));
  const mod10 = value % 10;
  const mod100 = value % 100;

  if (mod10 === 1 && mod100 !== 11) return forms[0];
  if (mod10 >= 2 && mod10 <= 4 && (mod100 < 10 || mod100 >= 20)) return forms[1];
  return forms[2];
}

export const WEEKDAYS_SHORT = ["Пн", "Вт", "Ср", "Чт", "Пт", "Сб", "Вс"] as const;

/** Полные названия дней для тултипов. */
export const WEEKDAYS_LONG = [
  "понедельник",
  "вторник",
  "среда",
  "четверг",
  "пятница",
  "суббота",
  "воскресенье",
] as const;

/**
 * Цифры телефона → маска «+375 (29) 608-82-82». Ведёт себя терпеливо:
 * ведущий «8» считается кодом страны, лишние символы отбрасываются,
 * недописанный номер не рассыпается на середине ввода.
 */
export function formatPhoneRu(value: string): string {
  const raw = value.replace(/\D/g, "").replace(/^8(?=\d{10}$)/, "375");
  if (!raw) return "";

  const body = raw.startsWith("375") ? raw.slice(3) : raw;
  let out = "+375";

  if (body.length > 0) out += ` (${body.slice(0, 2)}`;
  if (body.length >= 2) out += ")";
  if (body.length > 2) out += ` ${body.slice(2, 5)}`;
  if (body.length > 5) out += `-${body.slice(5, 7)}`;
  if (body.length > 7) out += `-${body.slice(7, 9)}`;

  return out;
}

/** Номер считается набранным, если это 375 плюс девять цифр. */
export function isValidPhoneBy(value: string): boolean {
  const raw = value.replace(/\D/g, "");
  return raw.length === 12 && raw.startsWith("375");
}

/**
 * Сегодняшняя ISO-дата («ГГГГ-ММ-ДД») по таймзоне комплекса.
 * ЗВАТЬ ТОЛЬКО из обработчиков событий и эффектов: new Date() во время
 * prerender клиентского компонента Next 16 признаёт нестабильным значением,
 * поэтому минимальную дату заявки вычисляют после mount (см. BookingModal).
 */
export function todayIso(timeZone = "Europe/Minsk"): string {
  const parts = new Intl.DateTimeFormat("en-GB", {
    timeZone,
    calendar: "gregory",
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
  }).formatToParts(new Date());

  const read = (type: Intl.DateTimeFormatPartTypes): string =>
    parts.find((part) => part.type === type)?.value ?? "";

  return `${read("year")}-${read("month")}-${read("day")}`;
}

/**
 * День недели по ISO-дате в той же нумерации, что и ScheduleEntry.days:
 * 0 — понедельник … 6 — воскресенье. Встроенный getUTCDay отсчитывает дни от
 * воскресенья, поэтому сдвигаем шкалу на сутки.
 *
 * Пустая строка с сервера даёт null: до первой сверки мы не знаем, какой
 * график считать сегодняшним, поэтому на сервере new Date не вызывается вовсе.
 */
export function isoDayIndex(isoDate: string): number | null {
  if (isoDate.length !== 10) return null;

  const parsed = new Date(`${isoDate}T00:00:00Z`);
  if (Number.isNaN(parsed.getTime())) return null;

  return (parsed.getUTCDay() + 6) % 7;
}

/**
 * Месяц из ISO-даты «ГГГГ-ММ-ДД»: 1–12. Пустой ввод и мусор дают null —
 * до первой сверки с клиентом мы не знаем ни месяца, ни сезона (на сервере
 * new Date() не вызывается вовсе, см. todayIso и useTodayIso).
 */
export function isoMonth(isoDate: string): number | null {
  if (isoDate.length !== 10) return null;

  const month = Number.parseInt(isoDate.slice(5, 7), 10);
  if (Number.isNaN(month) || month < 1 || month > 12) return null;
  return month;
}

/**
 * id активного сезона по номеру месяца. Период, у которого toMonth меньше
 * fromMonth, переходит через Новый год («1 октября – 28 февраля»), поэтому для
 * него проверяются обе половины шкалы. Вне всех периодов — null.
 */
export function seasonIdForMonth(
  seasons: SeasonSchedule[],
  month: number | null,
): SeasonId | null {
  if (month === null) return null;

  for (const season of seasons) {
    const { fromMonth, toMonth } = season;

    if (fromMonth > toMonth) {
      if (month >= fromMonth || month <= toMonth) return season.id;
      continue;
    }

    if (month >= fromMonth && month <= toMonth) return season.id;
  }

  return null;
}

/** Данные активного сезона; null, если месяц не попадает ни в один период. */
export function pickSeason(
  seasons: SeasonSchedule[],
  month: number | null,
): SeasonSchedule | null {
  const id = seasonIdForMonth(seasons, month);
  return seasons.find((season) => season.id === id) ?? null;
}

/** Тот же выбор по ISO-дате «ГГГГ-ММ-ДД» — нужен для «завтра» и «вчера». */
export function seasonForIso(
  seasons: SeasonSchedule[],
  isoDate: string,
): SeasonSchedule | null {
  return pickSeason(seasons, isoMonth(isoDate));
}

/** Второй режим работы: карточка «а как в другом сезоне» в секции локации. */
export function otherSeason(seasons: SeasonSchedule[], id: SeasonId): SeasonSchedule | null {
  return seasons.find((season) => season.id !== id) ?? null;
}

/**
 * ISO-дата ± N дней. Счёт ведётся от полудня UTC: переход на летнее время и
 * возврат с него не должны сдвигать календарный день.
 */
export function shiftIsoDate(isoDate: string, days: number): string {
  if (isoDate.length !== 10) return "";

  const parsed = new Date(`${isoDate}T12:00:00Z`);
  if (Number.isNaN(parsed.getTime())) return "";

  parsed.setUTCDate(parsed.getUTCDate() + days);

  return [
    String(parsed.getUTCFullYear()),
    pad2(parsed.getUTCMonth() + 1),
    pad2(parsed.getUTCDate()),
  ].join("-");
}

/** Границы действия сезона для JSON-LD: validFrom / validThrough. */
export interface SeasonBounds {
  validFrom: string;
  validThrough: string;
}

/**
 * Календарные границы сезона, к которому относится дата (year, month). Зимний
 * период стартовал в октябре прошлого года, если сейчас январь или февраль;
 * весенне-летний всегда открывается 1 марта того же года, что и reference.
 */
export function seasonBounds(season: SeasonSchedule, year: number, month: number): SeasonBounds {
  const wraps = season.toMonth < season.fromMonth;
  const startYear = wraps && month <= season.toMonth ? year - 1 : year;
  const endYear = wraps ? startYear + 1 : startYear;

  return {
    validFrom: `${startYear}-${pad2(season.fromMonth)}-${pad2(season.fromDay)}`,
    validThrough: `${endYear}-${pad2(season.toMonth)}-${pad2(season.toDay)}`,
  };
}

/** Родительный падеж месяцев: «14 марта 2026». */
const MONTHS_GENITIVE = [
  "января",
  "февраля",
  "марта",
  "апреля",
  "мая",
  "июня",
  "июля",
  "августа",
  "сентября",
  "октября",
  "ноября",
  "декабря",
] as const;

/** «2026-03-14» → «14 марта 2026»; пустой ввод и мусор → пустая строка. */
export function formatDateRu(iso: string): string {
  const [year, month, day] = iso.split("-").map((part) => Number.parseInt(part, 10));
  if (!year || !month || !day) return "";
  const monthName = MONTHS_GENITIVE[month - 1] ?? "";
  return `${day} ${monthName} ${year}`;
}

/** Полоса графика внутри суточной шкалы: доли суток, а не пиксели. */
export interface DayBar {
  /** Начало полосы, доля суток 0…1. */
  start: number;
  /** Длина полосы, доля суток 0…1. */
  width: number;
  /** true — график уходит за полночь (бар «до 02:00»). */
  late: boolean;
  /** Ночной хвост после полуночи, доля суток 0…1. */
  tail: number;
}

const DAY_MINUTES = 1440;

/**
 * Геометрия полосы для таймлайна графиков. null — выходной. Если закрытие
 * раньше открытия (график за полночь), основная полоса дотягивается до конца
 * суток, а хвост после полуночи возвращается отдельным отрезком.
 */
export function dayBar(entry: {
  open: string | null;
  close: string | null;
}): DayBar | null {
  const open = timeToMinutes(entry.open);
  const close = timeToMinutes(entry.close);
  if (open === null || close === null) return null;

  if (close > open) {
    return { start: open / DAY_MINUTES, width: (close - open) / DAY_MINUTES, late: false, tail: 0 };
  }

  return {
    start: open / DAY_MINUTES,
    width: (DAY_MINUTES - open) / DAY_MINUTES,
    late: true,
    tail: close / DAY_MINUTES,
  };
}

/** Доля суток → CSS-процент: шкала таймлайна не зависит от ширины колонки. */
export function toPercent(fraction: number): string {
  return `${(Math.min(Math.max(fraction, 0), 1) * 100).toFixed(2)}%`;
}

/** "HH:MM" → минуты от полуночи; null → null. */
export function timeToMinutes(time: string | null): number | null {
  if (!time) return null;
  const [hours, minutes] = time.split(":").map((part) => Number.parseInt(part, 10));
  if (Number.isNaN(hours) || Number.isNaN(minutes)) return null;
  return hours * 60 + minutes;
}

/** Текстовое представление строк часов: «08:00 — 21:00» или «выходной». */
export function hoursText(entry: {
  open: string | null;
  close: string | null;
}): string {
  if (!entry.open || !entry.close) return "выходной";
  return `${entry.open} — ${entry.close}`;
}

/**
 * График сезона одной строкой: «Пн–Пт 08:00 — 20:00 · Сб 08:00 — 21:00».
 * Нужен переключателю сезонов и карточке второго режима, чтобы подписи дней
 * не приходилось переписывать руками и они не разъезжались с основным
 * графиком.
 */
export function scheduleSummary(schedule: Schedule): string {
  return schedule.entries.map((entry) => `${entry.label} ${hoursText(entry)}`).join(" · ");
}

/** «HH:MM» → "HH:MM:00" (для aria-подписей и JSON-LD). */
export function toIsoTime(time: string): string {
  return time.length === 5 ? `${time}:00` : time;
}

/**
 * Минимальный контракт экземпляра Lenis: чтобы lib-хуки не зависели от
 * React-компонента провайдера.
 */
export interface ScrollController {
  stop(): void;
  start(): void;
  resize(): void;
}

let scrollController: ScrollController | null = null;

/** Регистрирует экземпляр Lenis (вызывает LenisProvider). */
export function registerScrollController(instance: ScrollController | null): void {
  scrollController = instance;
}

export function getScrollController(): ScrollController | null {
  return scrollController;
}

/**
 * Якорь, который действительно есть в DOM: сначала предпочтительный,
 * иначе запасной. Пока секция мира не собрана, клик честно ведёт к
 * ближайшему существующему экрану вместо «мёртвого» нажатия.
 */
export function resolveAnchor(preferred: string, fallback: string): string {
  if (typeof document === "undefined") return preferred;
  return document.getElementById(preferred) ? preferred : fallback;
}

