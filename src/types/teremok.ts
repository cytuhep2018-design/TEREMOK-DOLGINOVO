/**
 * Доменные типы сайта пекарни и кондитерской «ТЕРЕМОК».
 * Все данные живут в src/data/teremok.ts — компоненты только читают эти типы.
 */

/** Идентификаторы витрины: на что разделён ассортимент выпечки. */
export type CategoryId = "sourdough" | "pastry" | "cakes" | "morning";

/** Сценарий заявки: что именно заказывают в пекарне. */
export type OrderScenario = "cake" | "karavai" | "batch" | "question";

/** Канал связи (телефон) — реальные номера пекарни. */
export type PhoneChannelId = "main" | "order";

/**
 * Доступные в проекте иконки Lucide.
 * Реестр и соответствие имён — в src/lib/icons.ts (Record<IconName, LucideIcon>).
 * Список намеренно «хлебный»: иконок бара, продуктового и стройтоварного
 * магазина здесь нет — сайт рассказывает только о выпечке.
 */
export type IconName =
  | "wheat"
  | "sprout"
  | "flame"
  | "flame-kindling"
  | "chef-hat"
  | "hand-platter"
  | "croissant"
  | "cake-slice"
  | "cookie"
  | "sandwich"
  | "coffee"
  | "milk"
  | "utensils"
  | "timer"
  | "hourglass"
  | "sunrise"
  | "clock"
  | "sparkles"
  | "badge-check"
  | "shield-check"
  | "star"
  | "gift"
  | "crown"
  | "heart-handshake"
  | "calendar-heart"
  | "quote"
  | "store"
  | "map-pin"
  | "navigation"
  | "phone"
  | "phone-call"
  | "send"
  | "leaf";

/** Фотография: только локальный файл из public/images (внешних CDN нет). */
export interface Photo {
  /** Путь вида /images/bakery/32.jpg или /images/CENTR/facade-2.jpg. */
  src: string;
  alt: string;
  /** Интринсик-размеры — дают корректный aspect-ratio и убирают CLS. */
  width: number;
  height: number;
  caption?: string;
}

/** Факт-счётчик («40+ видов выпечки каждый день»). */
export interface Fact {
  value: number;
  prefix?: string;
  suffix?: string;
  label: string;
}

/** Тезис с иконкой: «Печём на месте». */
export interface Feature {
  icon: IconName;
  title: string;
  text: string;
}

/**
 * Столп ремесла: закваска, печь, ручная работа. Каждый столп — экран
 * философии с реальным кадром пекарни и короткой метрикой.
 */
export interface CraftPillar {
  id: string;
  /** Порядковый номер в нумерации экранов: «01». */
  index: string;
  icon: IconName;
  title: string;
  text: string;
  /** Короткая метрика-подпись: «36 часов холодного брожения». */
  stat: string;
  /** Реальный кадр цеха, печи или полки. */
  photo: Photo;
}

/** Категория ассортимента — карточка витрины с 3D-наклоном. */
export interface ProductCategory {
  id: CategoryId;
  /** Порядковый номер карточки: «01». */
  index: string;
  /** Название категории: «Хлеб на закваске». */
  name: string;
  /** Слоган карточки: «Хлеб, который ждут с утра». */
  headline: string;
  /** Пояснение категории. */
  description: string;
  icon: IconName;
  /** Реальный кадр категории. */
  image: Photo;
  /** Что именно печём — короткий список. */
  items: string[];
  /** Примечание о свежести и партиях. */
  note: string;
  /** Сценарий заявки, который открывает кнопка карточки. */
  scenario: OrderScenario;
  /** Подпись кнопки карточки. */
  ctaLabel: string;
}

/** Шаг таймлайна утра пекарни: от замеса до свежей партии на прилавке. */
export interface MorningStep {
  /** Время старта шага «HH:MM» — по времени Долгиново. */
  time: string;
  title: string;
  text: string;
  icon: IconName;
  /** Короткая заметка: «тесто отдыхает 40 минут». */
  meta?: string;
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

/** График работы пекарни в пределах одного сезона: строки дней и подписи. */
export interface Schedule {
  headline: string;
  entries: ScheduleEntry[];
  note?: string;
}

/** Идентификатор сезонного режима работы: осенне-зимний или весенне-летний. */
export type SeasonId = "winter" | "summer";

/**
 * Сезонный режим работы: границы периода + график, действующий внутри него.
 * Сезон выбирают по номеру месяца в часовом поясе пекарни (октябрь–февраль —
 * осенне-зимний, март–сентябрь — весенне-летний), поэтому 29 февраля попадает
 * в зимний режим без отдельных правил.
 */
export interface SeasonSchedule {
  id: SeasonId;
  /** Название режима для человека: «Осенне-зимний режим». */
  title: string;
  /** Короткая подпись кнопки-переключателя: «Осень-зима». */
  chipLabel: string;
  /** Подпись периода действия: «1 октября – 28 февраля». */
  periodLabel: string;
  /** Первый месяц действия, 1–12: нужен для validFrom в JSON-LD. */
  fromMonth: number;
  /** Первый день действия, 1–31. */
  fromDay: number;
  /** Последний месяц действия, 1–12: нужен для validThrough в JSON-LD. */
  toMonth: number;
  /** Последний день действия, 1–31: 28 февраля или 30 сентября. */
  toDay: number;
  /** График, который действует внутри периода. */
  schedule: Schedule;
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

/** Географическая точка пекарни. */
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

/**
 * Реквизиты и контакты пекарни и кондитерской «ТЕРЕМОК» — единственный
 * источник истины: от metadata и JSON-LD до подвала и модалки заявки.
 */
export interface BakeryInfo {
  name: string;
  /** Формат заведения: «пекарня и кондитерская». */
  kind: string;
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
  /** Реальные фотографии фасада (public/images/CENTR). */
  facade: Photo[];
  /** Главный кадр первого экрана — витрина с выпечкой. */
  hero: Photo;
  facts: Fact[];
  /** Сезоны работы: осенне-зимний и весенне-летний; активный выбирают по дате. */
  seasons: SeasonSchedule[];
  /** Подпись главной кнопки первого экрана. */
  ctaLabel: string;
}

/** Сценарий заявки в модалке: торт, каравай, партия выпечки или вопрос. */
export interface OrderOption {
  id: OrderScenario;
  /** Подпись вкладки-сценария: «Торт на заказ». */
  label: string;
  /** Короткая подпись под вкладкой: «именинный, детский, праздничный». */
  hint: string;
  icon: IconName;
  /** Телефон, по которому звонят сразу после отправки. */
  phone: PhoneChannelId;
  /** Подпись кнопки отправки: «Заказать торт». */
  submitLabel: string;
  /** Приглашение над полями — голос пекарни, которая принимает заявку. */
  invitation: string;
  /** Подсказка в текстовом поле комментария. */
  placeholder: string;
  /** Подпись поля объёма: «Сколько человек угощаем». */
  portionsLabel: string;
  /** Подсказка к полю объёма. */
  portionsHint: string;
  /** Поле объёма обязательно для этого сценария. */
  portionsRequired: boolean;
  /** Дата выдачи обязательна для этого сценария. */
  dateRequired: boolean;
  /** Что именно уточняем по этому сценарию — список на экране подтверждения. */
  checklist: string[];
}

/** Кадры делятся на два блока: пекарня (витрина, цех, выпечка) и фасад. */
export type GalleryGroupId = "bakery" | "facade";

/** Значение фильтра галереи: «все кадры» или одна группа. */
export type GalleryFilterId = GalleryGroupId | "all";

/** Кадр галереи: фотография + привязка к своей группе. */
export interface GalleryImage extends Photo {
  /** Стабильный ключ кадра: путь без директории и расширения («bakery/32»). */
  id: string;
  group: GalleryGroupId;
  /** Подпись группы на плитке и в Лайтбоксе: «Пекарня», «Фасад». */
  groupLabel: string;
  /** Иконка группы для чипа-маркера. */
  groupIcon: IconName;
}

/** Чип фильтра галереи (счётчик кадров берётся из GALLERY_COUNTS). */
export interface GalleryFilter {
  id: GalleryFilterId;
  label: string;
  icon: IconName;
}

/** Пункт навигации шапки: якорь экрана + подпись. */
export interface NavItem {
  anchor: string;
  label: string;
}


