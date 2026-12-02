/**
 * Доменные типы сайта комплекса «ТЕРЕМОК».
 * Все данные живут в src/data/teremok.ts — компоненты только читают эти типы.
 */

/** Идентификаторы пяти «миров» комплекса. */
export type DirectionId = "bakery" | "bar" | "grocery" | "hardware" | "banquet";

/** Сценарий заявки: конкретное направление или комплекс целиком. */
export type BookingScenario = DirectionId | "complex";

/** Канал связи (телефон) — реальные номера комплекса. */
export type PhoneChannelId = "main" | "admin" | "mobile" | "bar";

/**
 * Доступные в проекте иконки Lucide.
 * Реестр и соответствие имён — в src/lib/icons.ts (Record<IconName, LucideIcon>).
 */
export type IconName =
  | "croissant"
  | "wheat"
  | "cake-slice"
  | "cookie"
  | "flame"
  | "wine"
  | "glass-water"
  | "music-2"
  | "mic"
  | "gift"
  | "shopping-basket"
  | "shopping-cart"
  | "leaf"
  | "apple"
  | "salad"
  | "wrench"
  | "hammer"
  | "brick-wall"
  | "paint-roller"
  | "ruler"
  | "hard-hat"
  | "crown"
  | "sparkles"
  | "calendar-heart"
  | "heart-handshake"
  | "users"
  | "star"
  | "truck"
  | "shield-check"
  | "timer"
  | "palette"
  | "party-popper"
  | "quote"
  | "utensils-crossed"
  | "store"
  | "badge-check"
  | "hand-platter"
  | "phone"
  | "phone-call"
  | "map-pin"
  | "clock"
  | "navigation";

/**
 * Палитра «мира». Значения попадают в CSS-переменные --wm-*
 * (см. src/app/globals.css), поэтому смена мира = смена одного объекта.
 */
export interface Palette {
  /** Основной акцент мира. */
  accent: string;
  /** Полупрозрачный акцент для подложек. */
  accentSoft: string;
  /** Второй акцент (неон / подсветка / блики). */
  accent2: string;
  /** Глубокий фон сцены. */
  bg: string;
  /** Поверхность карточек и панелей. */
  surface: string;
  /** Основной текст на фоне мира. */
  ink: string;
  /** Приглушённый текст. */
  muted: string;
  /** Мягкое свечение (rgba) для теней и ореолов. */
  glow: string;
}

/** Фотография: локальный файл из public/ или снимок из Unsplash CDN. */
export interface Photo {
  /** Путь вида /images/bakery/1.jpg или абсолютный URL. */
  src: string;
  alt: string;
  /** Интринсик-размеры — дают корректный aspect-ratio и убирают CLS. */
  width: number;
  height: number;
  caption?: string;
}

/** Факт-счётчик («40+ сортов хлеба»). */
export interface Fact {
  value: number;
  prefix?: string;
  suffix?: string;
  label: string;
}

/** Тезис направления (иконка + заголовок + текст). */
export interface Feature {
  icon: IconName;
  title: string;
  text: string;
}

/** Строка графика работы: машиночитаемая (для статуса «Открыто сейчас») + подпись. */
export interface ScheduleEntry {
  /** Индексы дней недели: 0 — понедельник … 6 — воскресенье. */
  days: number[];
  /** Человекочитаемая подпись дней: «Пн–Пт», «Сб», «Вс». */
  label: string;
  /** Время открытия «HH:MM»; null — выходной. */
  open: string | null;
  /** Время закрытия «HH:MM»; null — выходной. Если close < open — до утра. */
  close: string | null;
  /** Примечание к строке графика. */
  note?: string;
}

/** График работы мира или комплекса целиком. */
export interface Schedule {
  headline: string;
  entries: ScheduleEntry[];
  note?: string;
}

/** Телефонный канал. */
export interface PhoneChannel {
  id: PhoneChannelId;
  label: string;
  /** Номер в виде, удобном для копирования: +375177121965. */
  number: string;
  /** Отформатированное отображение: +375 (1771) 2-19-65. */
  display: string;
  hint: string;
  icon: IconName;
}

/** Географическая точка комплекса. */
export interface GeoPoint {
  lat: number;
  lng: number;
  /** Значение для копирования одной строкой: "54.645719, 27.477832". */
  value: string;
  plusCode: string;
}

/** Ссылка на маршрут в картах. */
export interface RouteLink {
  provider: string;
  label: string;
  href: string;
}

/** Одно из пяти направлений комплекса. */
export interface Direction {
  id: DirectionId;
  /** Порядковый номер мира в навигации (1…5). */
  order: number;
  /** Полное название: «Пекарня и кондитерская». */
  name: string;
  /** Короткое название для доков и вкладок: «Пекарня». */
  shortName: string;
  /** Надстрочник секции: «Мир 01 · ремесленная выпечка». */
  kicker: string;
  /** Заголовок-слоган мира. */
  headline: string;
  /** Короткая строка-атмосфера. */
  tagline: string;
  /** Лид-абзац. */
  lead: string;
  /** История мира, 2–3 абзаца. */
  story: string[];
  /** Что внутри — короткий чек-лист. */
  offers: string[];
  icon: IconName;
  /** Якорь секции направления: #world-bakery. */
  anchor: string;
  palette: Palette;
  /** Ключевые слова для бегущей строки и навигатора. */
  keywords: string[];
  facts: Fact[];
  features: Feature[];
  schedule: Schedule;
  /** Главное фото мира (полноэкранные сцены). */
  hero: Photo;
  /** Фото для коллажей и галереи. */
  gallery: Photo[];
  /** Телефон мира, если у него выделенная линия. */
  phone?: PhoneChannelId;
  /** Подпись к кнопке действия. */
  ctaLabel: string;
}

/** Реквизиты и контактные данные комплекса (единственный источник истины). */
export interface ComplexInfo {
  name: string;
  legalName: string;
  legalAddress: string;
  actualAddress: string;
  /** Короткий адрес для шапок и подписей: «аг. Долгиново, ул. Советская, 2А». */
  shortAddress: string;
  geo: GeoPoint;
  /** IANA-таймзона для расчёта статуса «Открыто сейчас». */
  timezone: string;
  routes: RouteLink[];
  /** Базовый домен для метаданных и JSON-LD. */
  siteUrl: string;
  tagline: string;
  description: string;
  phones: PhoneChannel[];
  /** Реальные фотографии фасада. */
  facade: Photo[];
  facts: Fact[];
  schedule: Schedule;
}

/**
 * Сценарий заявки в модалке: одно из пяти направлений либо
 * весь комплекс целиком («complex»).
 */
export interface BookingOption {
  id: BookingScenario;
  /** Подпись вкладки-сценария: «Банкетный зал». */
  label: string;
  /** Короткая подпись под вкладкой: «дата под ключ». */
  hint: string;
  icon: IconName;
  /** Акцент сценария: красит модалку под свой мир. */
  accent: string;
  /** Телефон, по которому звонят сразу после отправки. */
  phone: PhoneChannelId;
  /** Подпись кнопки отправки: «Забронировать дату». */
  submitLabel: string;
  /** Приглашение над полями формы — голос мира, который принимает заявку. */
  invitation: string;
  /** Подсказка в текстовом поле комментария. */
  placeholder: string;
  /** Что именно уточняем по этому сценарию — список на экране подтверждения. */
  checklist: string[];
}

/**
 * Мир, к которому привязан кадр галереи: пять направлений плюс
 * снимки фасада комплекса.
 */
export type GalleryWorldId = DirectionId | "complex";

/** Значение фильтра Bento-галереи: «все миры» или один конкретный. */
export type GalleryFilterId = GalleryWorldId | "all";

/** Кадр Bento-галереи: фотография + привязка к своему миру. */
export interface GalleryItem extends Photo {
  /** Стабильный ключ кадра: путь без расширения либо id кадра Unsplash. */
  id: string;
  world: GalleryWorldId;
  /** Подпись мира на плитке и в Лайтбоксе: «Пекарня», «Бар-клуб». */
  worldLabel: string;
  /** Иконка мира для чипа-маркера. */
  worldIcon: IconName;
  /** Акцент мира — цветная точка и подсветка плитки. */
  accent: string;
}

/** Чип фильтра галереи (счётчик кадра берётся из GALLERY_COUNTS). */
export interface GalleryFilter {
  id: GalleryFilterId;
  label: string;
  icon: IconName;
}

/** Пункт навигации шапки. */
export interface NavItem {
  kind: "world" | "anchor";
  label: string;
  /** Для kind === "world". */
  world?: DirectionId;
  /** Для kind === "anchor". */
  anchor?: string;
}
