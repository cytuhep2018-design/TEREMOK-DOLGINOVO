"use client";

/**
 * МЕТРИКА — безопасная отправка целей Яндекс Метрики
 * ══════════════════════════════════════════════════════════════════════════
 * Счётчик (id 115727556) подключён в src/app/layout.tsx тегом `afterInteractive`,
 * поэтому в первый момент жизни страницы глобального `ym` ещё нет, а на
 * заблокированной или недоступной Метрике функция вообще никогда не появляется.
 * Обёртка ниже никогда не бросает ошибку: цель уходит, если загрузчик на месте,
 * и молча игнорируется в противном случае — ни один клик на витрине из-за
 * аналитики не должен ломаться или терять переход по ссылке.
 *
 * Единственное исключение — `trackPhoneClick`: он обязан дожить до момента,
 * когда браузер уйдёт на `tel:`, поэтому колбэк вызывают синхронно (см.
 * комментарий в функции).
 * ══════════════════════════════════════════════════════════════════════════
 */

/** Идентификатор счётчика Яндекс Метрики — тот же, что в src/app/layout.tsx. */
export const METRIKA_ID = 115727556;

/** Цели, которые сайт отправляет в Метрику. */
export type MetrikaGoal =
  /** Клик по любому номеру телефона (шапка, карточки, мобильная панель). */
  | "click_phone"
  /** Переход в Яндекс Карты или Google Maps. */
  | "click_map"
  /** Копирование GPS-координат в буфер. */
  | "copy_gps"
  /** Переход по ссылке материала СМИ или видеообзора из экрана «О нас пишут». */
  | "click_press"
  /** Звонок в пекарню: основной номер (наличие, график, ассортимент). */
  | "click_phone_bakery"
  /** Звонок на канал заказов: торты, караваи, партии выпечки. */
  | "click_phone_cakes"
  /** Интерес к тортам: гость смотрел кондитерскую витрину или блок заказа торта. */
  | "interest_cakes"
  /** Глубокий визит: гость пробыл на сайте достаточно долго, чтобы считать его заинтересованным. */
  | "engaged_visitor";

/**
 * Сигнатура загрузчика Метрики: `ym(id, 'init', …)`, `ym(id, 'reachGoal', …)`.
 * До подгрузки тега у `window.ym` заглушка-очередь из layout, и она тоже
 * принимает эти вызовы — цель доживёт до инициализации счётчика.
 */
type YandexMetrika = (
  id: number,
  method: "init" | "reachGoal",
  ...args: unknown[]
) => void;

declare global {
  interface Window {
    /** Загрузчик Метрики: появляется вместе с тегом из layout.tsx. */
    ym?: YandexMetrika;
  }
}

/**
 * UTM-метки текущего визита: их передают вместе с целью, чтобы в отчёте
 * Метрики было видно, из какого источника пришёл гость. Читаются при каждой
 * отправке — параметры никуда не деактивируются и не кэшируются.
 */
function readUtm(): Record<string, string> {
  if (typeof window === "undefined") return {};

  const p = new URLSearchParams(window.location.search);
  const utm: Record<string, string> = {};

  for (const k of ["utm_source", "utm_medium", "utm_campaign", "utm_content", "utm_term"]) {
    const v = p.get(k);
    if (v) utm[k] = v;
  }

  return utm;
}

/**
 * Отправить цель `reachGoal`. Проверка `typeof window` нужна затем, чтобы тот
 * же код без падения работал при серверном рендере (там `window` нет). Если в
 * адресе страницы есть UTM-метки, они уходят третьим аргументом вместе с целью.
 */
export function sendGoal(goal: MetrikaGoal): void {
  if (typeof window === "undefined") return;

  try {
    const utm = readUtm();
    if (Object.keys(utm).length > 0) window.ym?.(METRIKA_ID, "reachGoal", goal, utm);
    else window.ym?.(METRIKA_ID, "reachGoal", goal);
  } catch {
    /* Метрика не загрузилась или заблокирована — клик важнее аналитики. */
  }
}

/**
 * Цель клика по телефону. Её отправляют синхронно в том же обработчике, что и
 * переход: `tel:` уводит страницу в набор номера, и асинхронная отправка уже не
 * успела бы уйти. Дополнительно уходит сегментированная цель по каналу —
 * `click_phone_bakery` для основного номера и `click_phone_cakes` для канала
 * заказов, чтобы в Метрике развести «уточнить наличие» и «заказать торт».
 * Возвращаем `true`, если загрузчик был на месте — вызывающий код может по этому
 * признаку решить, нужен ли запасной путь.
 */
export function trackPhoneClick(kind?: "bakery" | "cakes"): boolean {
  sendGoal("click_phone");
  if (kind === "bakery") sendGoal("click_phone_bakery");
  if (kind === "cakes") sendGoal("click_phone_cakes");
  return typeof window !== "undefined" && typeof window.ym === "function";
}

/** Цель перехода в карты (Яндекс или Google). */
export function trackMapClick(): void {
  sendGoal("click_map");
}

/** Цель копирования GPS-координат. */
export function trackGpsCopy(): void {
  sendGoal("copy_gps");
}

/** Цель перехода по материалу СМИ или видеообзору из экрана «О нас пишут». */
export function trackPressClick(): void {
  sendGoal("click_press");
}

/**
 * Универсальный обработчик клика по внешней ссылке (tel:, карты, мессенджеры):
 * цель уходит синхронно в том же тике, поэтому `tel:` и `target="_blank"` не
 * теряют её. Возвращает true, чтобы `<a>` сам шёл по href — ничего отменять не нужно.
 */
export function onMetrikaLinkClick(goal: MetrikaGoal): true {
  sendGoal(goal);
  return true;
}

/** Ключи целей, отправленные в этой загрузке страницы — вторая отправка не нужна. */
const firedGoals = new Set<string>();

/**
 * Отправить «редкую» цель один раз на сессию: `interest_cakes` и
 * `engaged_visitor` считаются по повторным прокруткам и таймерам, поэтому без
 * защиты одна и та же цель улетела бы десятки раз и исказила отчёт Метрики.
 * Флаг ставим в `sessionStorage` (переживает переходы по якорям и перезагрузку
 * вкладки) плюс дублируем в памяти модуля — так срабатывает и защита от двух
 * вызовов в одном тике, и приватный режим, где `sessionStorage` недоступен
 * (ошибку глотаем и всё равно отправляем цель).
 */
export function oncePerSession(key: string, fn: () => void): void {
  if (typeof window === "undefined" || firedGoals.has(key)) return;
  firedGoals.add(key);
  try {
    const flag = `teremok_goal_${key}`;
    if (sessionStorage.getItem(flag)) return;
    sessionStorage.setItem(flag, "1");
  } catch {
    /* Приватный режим или переполнение хранилища — цель всё равно уходит. */
  }
  fn();
}

/** Цель интереса к тортам: кондитерская витрина или блок заказа торта. */
export function trackInterestCakes(): void {
  oncePerSession("interest_cakes", () => sendGoal("interest_cakes"));
}

/** Цель глубокого визита: гость провёл на сайте достаточно времени. */
export function trackEngagedVisitor(): void {
  oncePerSession("engaged_visitor", () => sendGoal("engaged_visitor"));
}
