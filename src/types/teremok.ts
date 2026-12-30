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
 * Мессенджер, в который гость отправляет готовый текст заявки. Сервера у
 * сайта нет, поэтому доставка — чатом пекарни, а не POST в API.
 */
export type MessengerId = "telegram" | "viber";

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
  | "message-circle"
  | "leaf"
  | "newspaper"
  | "video";

/**
 * Формат публикации о пекарне: текстовый материал (статья, репортаж, обзор)
 * или видео (сюжет телеканала, видеоэкскурсия, вертикальный отзыв). От типа
 * зависит подпись кнопки карточки в `PressSection` — «Читать материал» или
 * «Смотреть видео».
 */
export type PressOutletKind = "article" | "video";

/**
 * Публикация о пекарне в СМИ и на видеоканалах.
 *
 * Поля живят карточку экрана «О нас пишут и снимают»: бейдж издания, дату,
 * заголовок материала, выдержку-цитату и внешнюю ссылку. Держим их в данных,
 * а не в разметке секции — тексты правят здесь, компонент только рисует.
 */
export interface PressItem {
  /** Стабильный ключ карточки: «belta-2026». */
  id: string;
  /** Издание или канал на бейдже: «БЕЛТА», «YouTube · Vilio_by». */
  outlet: string;
  /** Дата выхода для человека: «21 ноября 2026»; null — дата не указана. */
  date: string | null;
  /** Формат материала: статья или видео — от него берут подпись кнопки. */
  type: PressOutletKind;
  /** Подпись формата на бейдже: «Статья», «Репортаж», «Видеоэкскурсия». */
  format: string;
  /** Заголовок публикации. */
  title: string;
  /** Выдержка-цитата из материала. */
  quote: string;
  /** Полная ссылка на материал. */
  url: string;
}

/** Фотография: только локальный файл из public/images (внешних CDN нет). */
export interface Photo {
  /** Путь вида /images/bakery/cakes-1.jpg или /images/CENTR/facade-2.jpg. */
  src: string;
  alt: string;
  /** Интринсик-размеры — дают корректный aspect-ratio и убирают CLS. */
  width: number;
  height: number;
  /** Короткая подпись кадра для чипа и подписи первого экрана. */
  caption?: string;
  /**
   * Кадр грузится сразу: `priority` ставит `<link rel="preload">`, поэтому LCP
   * первого экрана не ждёт гидрации JS. Ставят только главному визуалу Hero.
   */
  eager?: boolean;
}

/**
 * Кадр витрины первого экрана: фотография + тёплая подпись.
 *
 * Подписи берутся из данных, а не из головы компонента: Hero только рисует то, что
 * лежит в HERO_SHOTS. Название кадра («Свежий хлеб») и пояснение в одну-две
 * строки едут вместе с фотографией, поэтому кадр не подписывают «на глаз».
 */
export interface HeroShot extends Photo {
  /** Короткое имя кадра-чипа: «Свежий хлеб». */
  label: string;
  /** Тёплое пояснение под кадром: одна-две строки живого текста пекарни. */
  note: string;
  /** Иконка сюжета кадра для чипа и превью. */
  icon: IconName;
}

/**
 * Факт-счётчик («90+ — разработанных технологических карт и рецептур»).
 *
 * `label` обязан честно разделять две цифры: 90+ — это всё, что разработано и
 * хранится в техкартах пекарни, а не то, что стоит на полке. Сколько реально
 * выпускают за день (около 30 видов вместе с кондитерами и пекарем), пишут в
 * том же `label` — формулировка «90+ видов каждый день» гостей вводит в заблуждение.
 */
export interface Fact {
  value: number;
  prefix?: string;
  suffix?: string;
  label: string;
}

/**
 * Карточка факта первого экрана: полный `label` остаётся для экрана ремесла,
 * короткая подпись `chip` — для трёх компактных плиток в Hero. Без короткой
 * подписи цифры первого экрана превращаются в простыню текста.
 */
export interface FactChip extends Fact {
  chip: string;
}

/** Тезис с иконкой: «Печём на месте». */
export interface Feature {
  icon: IconName;
  title: string;
  text: string;
}

/**
 * Столп ремесла: жидкий солод, печь, ручная работа. Каждый столп — экран
 * философии с реальным кадром пекарни и короткой метрикой.
 */
export interface CraftPillar {
  id: string;
  /** Порядковый номер в нумерации экранов: «01». */
  index: string;
  icon: IconName;
  title: string;
  text: string;
  /** Короткая метрика-подпись: «Солод вместо сухих добавок». */
  stat: string;
  /** Реальный кадр цеха, печи или полки. */
  photo: Photo;
}

/**
 * Акцентный кадр экрана ремесла: крупный снимок плюс подпись и иконка сюжета,
 * чтобы рамка в Craft.tsx собиралась только из «данных».
 */
export interface CraftShowcase extends Photo {
  icon: IconName;
  /** Пояснение под кадром: что на нём видно гостю. */
  note: string;
}

/** Категория ассортимента — карточка витрины с 3D-наклоном. */
export interface ProductCategory {
  id: CategoryId;
  /** Порядковый номер карточки: «01». */
  index: string;
  /** Название категории: «Свежий хлеб». */
  name: string;
  /** Слоган карточки: «Хлеб, который ждут к утру». */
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

/** Шаг таймлайна утра пекарни: от замеса до всей дневной выпечки на прилавке. */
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

/**
 * Контакт мессенджера: сюда гость отправляет готовый текст заявки.
 * Telegram ведёт на username (если аккаунта нет — на номер канала), Viber
 * переадресует текст на номер заказов.
 */
export interface MessengerContact {
  id: MessengerId;
  /** Название в интерфейсе: «Telegram». */
  label: string;
  /** Подсказка под выбором: что произойдёт после отправки заявки. */
  hint: string;
  icon: IconName;
  /** Телефонный канал, к которому привязан мессенджер: «order». */
  phone: PhoneChannelId;
  /** Username Telegram без «@»; null — аккаунта нет, ведём на номер канала. */
  username: string | null;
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
  /** УНП юрлица ООО «ГРЕС-плюс» — показывается в реквизитах и подвале. */
  unp: string;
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
  /** Мессенджеры заявки: текст уходит в чат, сервера у сайта нет. */
  messengers: MessengerContact[];
  /** Реальные фотографии фасада (public/images/CENTR). */
  facade: Photo[];
  /**
   * Самый «вкусный» кадр сайта: OG/Twitter-превью и image в JSON-LD.
   * Сам первый экран собран из HERO_SHOTS — там витрина из шести кадров.
   */
  hero: Photo;
  facts: FactChip[];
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

/**
 * Кадры галереи по сюжетам: папки новой партии фотографий пекарни
 * (hero/cakes/bread/pastry) и хроника по годам (chronology/2021…2026).
 * Фасады из public/images/CENTR в ленту не входят —
 * те же самые снимки стоят в HERO_SHOTS и в экране «Как добраться».
 */
export type GalleryGroupId = "hero" | "cakes" | "bread" | "pastry" | "chronology";

/**
 * Год фотопартии: хроника пекарни ведётся с 2021 по 2026 год. Новый год хроники
 * достаточно добавить в `CHRONOLOGY_GROUPS` — чип фильтра и счётчик появятся сами.
 */
export type GalleryYear = 2021 | 2022 | 2023 | 2024 | 2025 | 2026;

/**
 * Год как подпись-ключ: «2026». Числовой год в id чипа был бы строковым ключом
 * `GALLERY_COUNTS` и значением tab у MorphTabs, поэтому год везде живёт строкой,
 * а числовая версия остаётся в поле `year` кадра.
 */
export type GalleryYearLabel = `${GalleryYear}`;

/**
 * Значение фильтра галереи: «все кадры», одна группа сюжетов или один год
 * хроники. Год — отдельный фильтр: лента показывается и вперемешку, и по годам.
 */
export type GalleryFilterId = GalleryGroupId | "all" | GalleryYearLabel;

/** Кадр галереи: фотография + привязка к своей группе сюжетов. */
export interface GalleryImage extends Photo {
  /** Стабильный ключ кадра: путь без директории и расширения («bakery/cakes-1»). */
  id: string;
  group: GalleryGroupId;
  /** Подпись группы на плитке и в Лайтбоксе: «Торты и караваи», «Свежий хлеб». */
  groupLabel: string;
  /** Иконка группы для чипа-маркера. */
  groupIcon: IconName;
  /** Год хроникального кадра; у кадров сюжетных групп года нет. */
  year?: GalleryYear;
}

/**
 * Размер плитки Bento-галереи: `feature` занимает две колонки и две строки,
 * `wide` — две колонки в одну строку, остальные остаются одинарными.
 */
export type GalleryTileSpan = "feature" | "wide" | "regular";

/**
 * Чип фильтра галереи (счётчик кадров берётся из GALLERY_COUNTS).
 * `compact` помечает годовые чипы: они короче сюжетных и на мобильном
 * переносятся плотной строкой, чтобы не вылеза за правый край экрана.
 */
export interface GalleryFilter {
  id: GalleryFilterId;
  label: string;
  icon: IconName;
  compact?: boolean;
}

/** Пункт навигации шапки: якорь экрана + подпись. */
export interface NavItem {
  anchor: string;
  label: string;
}


