/**
 * Единственный источник контента пекарни и кондитерской «ТЕРЕМОК»: реквизиты,
 * контакты, ассортимент выпечки, ремесло, утро пекарни, кадры и тексты экранов.
 *
 * ВАЖНО. Числа в блоках `facts`/`stat` и часы работы — презентационные значения:
 * их правят только здесь, в одном месте. Реальные реквизиты, адреса, GPS и
 * телефоны взяты из технического задания и не выдуманы.
 *
 * Фотографии — только реальные локальные снимки из public/images/bakery/ и
 * public/images/CENTR/. Внешних CDN (Unsplash и прочих) в проекте нет: пути
 * собирает shot(), размеры указаны настоящие — они сняты с самих файлов.
 *
 * ПАРТИЯ КАДРОВ. Исходники лежат в pictures/new_bakery/{hero,cakes,bread,pastry}/.
 * Скрипт scripts/optimize-bakery-photos.mjs поворачивает их по EXIF, сжимает в
 * .jpg (quality 85, максимум 1600px по ширине) и пишет в public/images/bakery/
 * с префиксами hero-1.jpg, cakes-1.jpg, bread-1.jpg, pastry-1.jpg. Нумерация
 * совпадает с порядком имён исходников, а размеры в этом файле взяты из
 * метаданных готовых файлов — после новой партии кадров перезапускайте скрипт и
 * переносите цифры оттуда, не прикидывая «на глаз».
 */
import type {
  BakeryInfo,
  CraftPillar,
  CraftShowcase,
  Feature,
  GalleryFilter,
  GalleryFilterId,
  GalleryGroupId,
  GalleryImage,
  GalleryYear,
  GalleryYearLabel,
  HeroShot,
  IconName,
  MorningStep,
  MessengerId,
  NavItem,
  OrderOption,
  OrderScenario,
  Photo,
  PressItem,
  ProductCategory,
  SeasonId,
  SeasonSchedule,
} from "@/types/teremok";
import { withBasePath, withoutBasePath } from "@/lib/base-path";

/**
 * Реальный снимок из public/images. `subfolder` — подпапка группы кадров, например
 * «chronology/2024» для архивной хроники: так кадры одной темы не сваливаются в
 * общую кучу файлов, а скрипты оптимизации чистят только свою папку.
 *
 * Префикс базового пути нужен, чтобы фото открывались и на GitHub Pages
 * (https://…/TEREMOK-DOLGINOVO/images/…), и локально: next/image при
 * images.unoptimized не добавляет basePath к src самостоятельно.
 */
function shot(
  folder: "bakery" | "CENTR",
  file: string,
  alt: string,
  width: number,
  height: number,
  caption?: string,
  subfolder = "",
): Photo {
  const dir = subfolder ? `${folder}/${subfolder}` : folder;

  return {
    src: withBasePath(`/images/${dir}/${file}`),
    alt,
    width,
    height,
    caption,
  };
}

/**
 * Стабильный ключ кадра: путь без директории и расширения («bakery/cakes-1»).
 * Ключ снимается до того, как в пути появился префикс базового пути, поэтому
 * он не зависит от локального режима или публикации в подпапке Pages.
 */
function photoKey(photo: Photo): string {
  return withoutBasePath(photo.src)
    .replace("/images/", "")
    .replace(/\.[^.]*$/, "");
}

/** Якоря всех экранов одностраничника. */
export const SECTION_IDS = {
  hero: "top",
  craft: "craft",
  assortment: "assortment",
  morning: "morning",
  gallery: "gallery",
  /** Экран публикаций о пекарне: СМИ, сюжеты телеканалов и видеообзоры. */
  press: "press",
  location: "location",
  /**
   * Якорь подвала. Секции «Контакты» больше нет: адрес, график и телефоны
   * собрались в одном финальном блоке `Location`, поэтому `contacts` —
   * алиас того же экрана (скрытый маркер ставит Location). Навигация и футер
   * ведут на него, и битых якорей на странице не остаётся.
   */
  contacts: "location",
  /** Экран частых вопросов (FAQ): расписание выпечки, сроки заказов и адрес. */
  faq: "faq",
} as const;

/**
 * Реквизиты пекарни и кондитерской «ТЕРЕМОК» — ООО «ГРЕС-плюс»,
 * агрогородок Долгиново, Вилейский район.
 */
export const BAKERY: BakeryInfo = {
  name: "ТЕРЕМОК",
  kind: "пекарня и кондитерская",
  legalName: "ООО «ГРЕС-плюс»",
  legalAddress:
    "Республика Беларусь, 220036, г. Минск, Бетонный проезд 19а, офис 4",
  unp: "190706678",
  actualAddress:
    "222424, Республика Беларусь, Минская область, Вилейский район, аг. Долгиново, ул. Советская, 2А",
  shortAddress: "аг. Долгиново, ул. Советская, 2А",
  geo: {
    lat: 54.645719,
    lng: 27.477832,
    value: "54.645719, 27.477832",
    plusCode: "JFWG+5X Долгиново",
  },
  timezone: "Europe/Minsk",
  routes: [
    {
      provider: "yandex",
      label: "Яндекс Карты",
      href: "https://yandex.by/maps/-/CXsp5QPR",
    },
    {
      provider: "google",
      label: "Google Maps",
      href: "https://maps.app.goo.gl/7DTVE7mkm6BFK4nk9",
    },
  ],
  siteUrl: "https://teremokdolginovo.by",
  tagline: "Свежий хлеб, сдоба и торты на заказ",
  description:
    "«ТЕРЕМОК» — ремесленная пекарня и кондитерская в агрогородке Долгиново: свежий хрустящий хлеб, сдоба и торты на заказ. Ржаной и пшеничный хлеб ставим на настоящем фирменном жидком солоде. К 08:00 утра ждём покупателей на свежий хрустящий хлеб — во вторник, среду, пятницу, субботу и воскресенье.",
  phones: [
    {
      id: "main",
      label: "Пекарня «Теремок»",
      number: "+375177121965",
      display: "+375 (1771) 2-19-65",
      hint: "Наличие выпечки, ассортимент и график работы",
      icon: "phone",
    },
    {
      id: "order",
      label: "Заказы · торты и караваи",
      number: "+375296088282",
      display: "+375 (29) 608-82-82",
      hint: "Торты и пирожные на заказ, караваи, партии хлеба и сдобы",
      icon: "phone-call",
    },
  ],
  /* Мессенджеры заявки. Оба привязаны к каналу «order» — тот же номер, что у
     телефона заказов. Telegram-аккаунта у пекарни нет, поэтому ссылка ведёт на
     номер: t.me/+375… открывает чат с ним. Как только появится @username,
     достаточно вписать его сюда — модалка заявки больше править не будет. */
  messengers: [
    {
      id: "telegram",
      label: "Telegram",
      hint: "Чат откроется с уже готовым текстом заявки",
      icon: "send",
      phone: "order",
      username: null,
    },
    {
      id: "viber",
      label: "Viber",
      hint: "Текст подставится в сообщение на номер заказов",
      icon: "message-circle",
      phone: "order",
      username: null,
    },
  ],
  facade: [
    shot(
      "CENTR",
      "facade-2.jpg",
      "Фасад пекарни и кондитерской «ТЕРЕМОК» в агрогородке Долгиново — главный вход",
      1191,
      623,
      "Фасад со стороны улицы Советской",
    ),
    shot(
      "CENTR",
      "facade-1.jpg",
      "Пекарня «ТЕРЕМОК» в Долгиново — снимок здания с другого ракурса",
      767,
      577,
      "Входная группа",
    ),
  ],
  /**
   * Кадр первого экрана — крупный снимок свежего хлеба из цеха: первый экран
   * продаёт ремесленную выпечку, а не здание. OG/Twitter-превью и image в
   * JSON-LD берут этот же кадр; фасады (`facade`) живут в блоке «Как добраться».
   */
  hero: shot(
    "bakery",
    "bread-1.jpg",
    "Свежий хрустящий хлеб пекарни «ТЕРЕМОК» крупным планом — выпечка из цеха",
    961,
    1280,
    "Свежий хлеб, только из печи",
  ),
  facts: [
    {
      value: 8,
      prefix: "0",
      suffix: ":00",
      chip: "к 8 утра ждём",
      label: "к 08:00 утра ждём покупателей на свежий хлеб",
    },
    {
      value: 90,
      suffix: "+",
      chip: "техкарт и рецептур",
      label:
        "разработанных технологических карт и рецептур, а ежедневно вместе с кондитерами и пекарем выпускаем около 30 видов продукции",
    },
    {
      value: 7,
      suffix: " дней",
      chip: "в неделю открыты",
      label: "дней в неделю открыты с 08:00 — хлеб печём пять из них",
    },
  ],
  seasons: [
    {
      id: "winter",
      title: "Осенне-зимний режим",
      chipLabel: "Осень-зима",
      periodLabel: "1 октября – 28 февраля",
      fromMonth: 10,
      fromDay: 1,
      toMonth: 2,
      toDay: 28,
      schedule: {
        headline: "Зимой: будни до 20:00, суббота до 21:00",
        entries: [
          { days: [0, 1, 2, 3, 4], label: "Пн–Пт", open: "08:00", close: "20:00" },
          { days: [5], label: "Сб", open: "08:00", close: "21:00" },
          { days: [6], label: "Вс", open: "08:00", close: "19:00" },
        ],
        note: "Хлеб печём пять дней в неделю — вторник, среда, пятница, суббота, воскресенье: к 08:00 полка уже полная. Вечером на полке то, что испекли с утра; торты на заказ собираем за сутки.",
      },
    },
    {
      id: "summer",
      title: "Весенне-летний режим",
      chipLabel: "Весна-лето",
      periodLabel: "1 марта – 30 сентября",
      fromMonth: 3,
      fromDay: 1,
      toMonth: 9,
      toDay: 30,
      schedule: {
        headline: "Летом: будни и суббота до 21:00",
        entries: [
          { days: [0, 1, 2, 3, 4, 5], label: "Пн–Сб", open: "08:00", close: "21:00" },
          { days: [6], label: "Вс", open: "08:00", close: "19:00" },
        ],
        note: "Хлеб печём пять дней в неделю — вторник, среда, пятница, суббота, воскресенье: к 08:00 полка уже полная. Сдобу печём всё утро, а торты на заказ собираем за сутки.",
      },
    },
  ],
  ctaLabel: "Позвонить в пекарню",
};

/**
 * Сезон по id: переключатель режимов, карточка второго сезона и JSON-LD берут
 * график отсюда, а не ищут его по массиву.
 */
export const SEASON_BY_ID: Record<SeasonId, SeasonSchedule> = Object.fromEntries(
  BAKERY.seasons.map((season) => [season.id, season]),
) as Record<SeasonId, SeasonSchedule>;

/** Порядок кнопок переключателя: такой же, как порядок сезонов в BAKERY.seasons. */
export const SEASON_IDS: SeasonId[] = BAKERY.seasons.map((season) => season.id);

/**
 * Режим, который рисуется до первой сверки с клиентскими часами: сервер не
 * знает месяца, поэтому серверный HTML и первый клиентский рендер сходятся на
 * первом сезоне списка — осенне-зимнем (тот же приём, что и с годом в Footer).
 */
export const DEFAULT_SEASON_ID: SeasonId = BAKERY.seasons[0]?.id ?? "winter";

/**
 * Лента кадров выпечки: пять снимков цеха и витрины.
 *
 * Состав: торты, хлеб, сдоба и сладкая витрина — только то, что пекарня даёт
 * гостю попробовать. Фасады (`hero-1`, `hero-2`) из этой ленты убраны: здание
 * показывают в финальном блоке «Как добраться», где его и ищут. Все кадры
 * подобраны широкие (4:3 и шире), чтобы рамка 4/3 ничего не резала. Подписи
 * label/note живут здесь — секции только рисуют то, что лежит в данных.
 */
export const HERO_SHOTS: HeroShot[] = [
  {
    ...shot(
      "bakery",
      "bread-3.jpg",
      "Свежий хрустящий хлеб пекарни «ТЕРЕМОК» — полка сразу после печи",
      1280,
      961,
      "Полка после печи",
    ),
    label: "Свежий хлеб",
    note: "Ржаной и пшеничный на фирменном жидком солоде: корка хрустит, мякиш не крошится.",
    icon: "wheat",
  },
  {
    ...shot(
      "bakery",
      "cakes-1.jpg",
      "Торты и пирожные кондитерского цеха пекарни «ТЕРЕМОК» в Долгиново",
      1280,
      960,
      "Кондитерский цех",
    ),
    label: "Торты и караваи",
    note: "Коржи, крем, надпись и ягоды — праздничный торт собирают под ваш повод за сутки.",
    icon: "cake-slice",
  },
  {
    ...shot(
      "bakery",
      "pastry-14.jpg",
      "Сдоба и слойки ручной формовки в пекарне «ТЕРЕМОК»",
      1280,
      960,
      "Сдоба ручной формовки",
    ),
    label: "Сдоба и слойки",
    note: "Ватрушки, булки с маком и плюшки лепят руками — партия за партией всё утро.",
    icon: "croissant",
  },
  {
    ...shot(
      "bakery",
      "cakes-11.jpg",
      "Пирожные и торты на витрине кондитерской части пекарни «ТЕРЕМОК»",
      1280,
      960,
      "Сладкая витрина",
    ),
    label: "Пирожные и сезонные торты",
    note: "Эклеры, корзинки с ягодами и сезонные торты — кондитеры собирают их каждый день.",
    icon: "sparkles",
  },
  {
    ...shot(
      "bakery",
      "bread-7.jpg",
      "Полка пекарни «ТЕРЕМОК» с хлебом и сдобой к открытию витрины",
      960,
      1280,
      "Полка к открытию",
    ),
    label: "Полка к восьми утра",
    note: "Двери открыты с 08:00 — и зимой, и летом: свежий хлеб к утру на полке, в 10:00 выпечка закончена.",
    icon: "sunrise",
  },
];

/** Цитата экрана философии — голос пекарни, а не рекламный слоган. */
export const CRAFT_QUOTE = {
  text: "Хлеб — это мука, вода, соль и время. Всё остальное делает руками пекарь: обминает, формирует, сажает в печь и слушает, как трещит корка.",
  author: "Пекарня «Теремок», Долгиново",
};

/** Три столпа ремесла: солод и тесто, печь, ручная работа. */
export const CRAFT_PILLARS: CraftPillar[] = [
  {
    id: "malt",
    index: "01",
    icon: "sprout",
    title: "Настоящий фирменный жидкий солод",
    text: "Ржаной и пшеничный хлеб мы ставим на настоящем жидком солоде (экстракте), а не на сухом порошке. Главное преимущество жидкого солода (экстракта) перед сухим — это высокая концентрация готовых сахаров, чистый вкус без шелухи и отсутствие необходимости предварительного заваривания. Поэтому у хлеба ровный карамельный цвет, плотный ароматный мякиш и та самая хрустящая корка.",
    stat: "Солод вместо сухих добавок",
    photo: shot("bakery", "bread-2.jpg", "Свежий ржаной и пшеничный хлеб разных форм на полке пекарни «Теремок»", 961, 1280, "Хлеб разных форм"),
  },
  {
    id: "oven",
    index: "02",
    icon: "flame-kindling",
    title: "Печь разогреваем с утра — к открытию витрины",
    text: "Печь разогреваем с утра, чтобы к открытию витрины полка уже была полной: замес, формовка и первая партия уезжают на под до 08:00. Всю дневную выпечку садим в печь и заканчиваем к 10:00, поэтому к 08:00 утра ждём покупателей на свежий хрустящий хлеб во вторник, среду, пятницу, субботу и воскресенье.",
    stat: "240 °C подового жара",
    photo: shot("bakery", "bread-4.jpg", "Полка с хлебом сразу после печи в пекарне «Теремок»", 960, 1280, "Полка сразу после печи"),
  },
  {
    id: "hands",
    index: "03",
    icon: "chef-hat",
    title: "Руки пекаря, а не конвейер",
    text: "Ни одна булка не проходит мимо рук: тесто делят, подкатывают, делают жгуты и косички, начинку выкладывают вручную. Поэтому ватрушки различаются по форме — и это правильный знак: партию делали люди, а не автомат.",
    stat: "0 полуфабрикатов из заморозки",
    photo: shot("bakery", "pastry-14.jpg", "Сдоба и слойки ручной формовки в пекарне «Теремок»", 1280, 960, "Сдоба и слойки"),
  },
];

/**
 * Акцентный кадр экрана ремесла: крупный снимок хлеба рядом с текстом о пекарне.
 * Кадр портретный (3:4) — под него в Craft.tsx стоит вертикальная рамка, поэтому
 * next/image не режет ни буханку, ни руки на полке.
 */
export const CRAFT_SHOWCASE: CraftShowcase = {
  ...shot(
    "bakery",
    "bread-1.jpg",
    "Свежий хрустящий хлеб пекарни «ТЕРЕМОК» крупным планом — снимок из цеха",
    961,
    1280,
    "Свежий хлеб, только из печи",
  ),
  icon: "wheat",
  note: "Караван с крупным зерном сразу из печи: выпечка за день одна, к вечеру полка пустая.",
};

/** Короткие обещания пекарни: четыре причины вернуться. Тип `Feature[]`
 *  держит имена иконок узкими литералами IconName, поэтому <Icon name={…}/>
 *  принимает их без приведения типов. */
export const CRAFT_FEATURES: Feature[] = [
  {
    icon: "flame",
    title: "Печём на месте",
    text: "Никакой разморозки «под заказ»: тесто месят здесь, а горячий хлеб выезжает из печи к открытию витрины.",
  },
  {
    icon: "cake-slice",
    title: "Торты под ваш повод",
    text: "Именинные, детские и корпоративные — с нужным количеством порций, вкусом и надписью.",
  },
  {
    icon: "wheat",
    title: "Мука, вода, соль и время",
    text: "Простые рецепты, честные продукты и руки пекаря — то, за чем возвращаются годами.",
  },
  {
    icon: "croissant",
    title: "Завтрак на бегу",
    text: "Круассан с кремом, сырник и батон «на завтра» — соберём с собой за минуту.",
  },
] as const;

/** Четыре корзины ассортимента: витрина собрана из этих карточек. */
export const CATEGORIES: ProductCategory[] = [
  {
    /* id остаётся "sourdough": на него ссылается CategoryId и сценарии заявки. */
    id: "sourdough",
    index: "01",
    name: "Свежий хлеб, сдоба и торты на заказ",
    headline: "Хлеб, который ждут к утру",
    description:
      "Ржаной, зерновой, солодовый и пшеничный — на настоящем фирменном жидком солоде (экстракте). Хлеб печём пять дней в неделю: вторник, среда, пятница, суббота, воскресенье. К 08:00 утра полка стоит полная и тёплая, а в 10:00 дневная выпечка закончена — отдельной вечерней выпечки у нас не бывает, вечером продают то, что испекли с утра.",
    icon: "wheat",
    image: shot("bakery", "bread-5.jpg", "Полка со свежим хлебом в пекарне «Теремок»", 960, 1280, "Хлебная полка пекарни"),
    items: [
      "Ржаной «Долгиновский» на солоде",
      "Зерновой с семечками и льном",
      "Бородинский на жидком солоде",
      "Батон нарезной и «столичный»",
      "Чиабатта и фокачча с травами",
      "Тыквенный и ржано-пшеничный",
    ],
    note: "Тёплый хлеб и сдобу фасуем в специализированные пищевые викет-пакеты с макроперфорацией (двумя вентиляционными отверстиями 4–8 мм): они работают как воздуховод для отвода лишнего пара, предотвращают образование конденсата и сохраняют корочку хрустящей.",
    scenario: "batch",
    ctaLabel: "Заказать партию хлеба по телефону",
  },
  {
    id: "pastry",
    index: "02",
    name: "Сдоба и слойки",
    headline: "Тёплая сдоба к чаю — с самого утра",
    description:
      "Ватрушки с творогом, булки с маком и корицей, плюшки, кремли и слойки с начинками — лепим и печём всё утро: в печь они уходят с утра, поэтому к 10:00 витрина стоит полная и тёплая.",
    icon: "croissant",
    image: shot("bakery", "pastry-1.jpg", "Сдоба и булочки на витрине пекарни «Теремок»", 576, 1280, "Витрина сдобы"),
    items: [
      "Ватрушки с творогом и вареньем",
      "Булки с маком, корицей и изюмом",
      "Слойка с яблоком и грушей",
      "Рулет с маком и с повидлом",
      "Открытые слойки с ягодой",
      "Плюшки, кремли и печенье к чаю",
    ],
    note: "Сдобу режем на порции: берите булку на дорогу или всю партию — на семейный стол.",
    scenario: "batch",
    ctaLabel: "Заказать сдобу по телефону",
  },
  {
    id: "cakes",
    index: "03",
    name: "Авторские торты и караваи",
    headline: "Торт, который соберут под ваш повод",
    description:
      "Кондитерский цех работает на заказ: «Медовик», «Прага», «Киевский», детские торты с надписью и большие праздничные — на день рождения, юбилей, свадьбу или корпоратив.",
    icon: "cake-slice",
    image: shot("bakery", "cakes-1.jpg", "Торты и пирожные кондитерского цеха пекарни «Теремок»", 1280, 960, "Кондитерская витрина"),
    items: [
      "«Медовик» классический и «Прага»",
      "Детский торт с надписью и цифрами",
      "Праздничный торт на 100 гостей",
      "Пирожные и эклеры к столу",
      "Шоколадный «Киевский»",
      "Сезонные торты с ягодами",
    ],
    note: "Заказ принимаем минимум за сутки, в разгар праздников — за 2–3 дня.",
    scenario: "cake",
    ctaLabel: "Заказать торт по телефону",
  },
  {
    id: "morning",
    index: "04",
    name: "Выпечка к завтраку",
    headline: "Завтрак, который соберут за минуту",
    description:
      "Восемь утра — на полках свежая утренняя выпечка к домашнему столу: круассаны с кремом и шоколадом, сырники, творожные слойки, печенье и мини-кексы. Заходите по дороге на работу или в школу — соберём быстро и в правильный пакет.",
    icon: "croissant",
    image: shot("bakery", "pastry-15.jpg", "Утренняя витрина со свежей выпечкой в пекарне «Теремок»", 1280, 960, "Утренняя витрина"),
    items: [
      "Круассаны с кремом и шоколадом",
      "Сырники и творожные слойки",
      "Печенье и мини-кексы",
      "Батон «на завтрак» и сдоба",
      "Слойка с яблоком и грушей",
      "Плюшки и кремли к чаю",
    ],
    note: "Горячая выпечка на полках с открытия: в печь её сажают с утра, к 10:00 дневной выпуск закончен.",
    scenario: "question",
    ctaLabel: "Уточнить наличие по телефону",
  },
];

/** Быстрый доступ к категории витрины по id (типобезопасно). */
export const CATEGORY_BY_ID: Record<string, ProductCategory> = Object.fromEntries(
  CATEGORIES.map((category) => [category.id, category]),
);

/**
 * Таймлайн утра пекарни: от первого замеса до всей дневной выпечки на
 * прилавке. Точное время замеса пекарня не афиширует — хлеб садят в печь и
 * заканчивают к 10:00, поэтому шкала начинается с открытия в 08:00, а самый
 * поздний шаг — 11:00 (кондитеры собирают торты на заказ). Двери открываем в
 * 08:00 и зимой, и летом; хлеб печём пять дней в неделю — вторник, среда,
 * пятница, суббота, воскресенье. Времена шагов совпадают с обоими сезонными
 * графиками.
 */
export const MORNING_TIMELINE: MorningStep[] = [
  {
    time: "08:00",
    title: "Открытие: свежий хлеб уже на полках",
    text: "В восемь утра — и зимой, и летом — двери открываются, когда первая партия уже остыла до тёплого. Во вторник, среду, пятницу, субботу и воскресенье к этому часу на полке стоит свежий хрустящий хлеб; в понедельник и четверг приходите за свежей сдобой и тортами.",
    icon: "sunrise",
    meta: "к 08:00 ждём гостей",
  },
  {
    time: "09:00",
    title: "Сдоба: ватрушки, булки, плюшки",
    text: "Всё утро цех лепит и допекает сдобу: творог растёрт, мак запарен, корица смешана с сахаром. Формы уходят в печь одна за другой, поэтому к обеду витрина стоит тёплой и полной.",
    icon: "croissant",
    meta: "начинки — свои, с утра",
  },
  {
    time: "10:00",
    title: "Дневная выпечка закончена",
    text: "К десяти утра последняя дежа закрыта: караваи, батон, булки и сдоба остывают на полках и ждут гостей. Второй заход в печь мы не делаем — вечером покупают то, что испекли с утра.",
    icon: "hand-platter",
    meta: "хлеб печём до 10:00",
  },
  {
    time: "11:00",
    title: "Кондитерский цех собирает торты на заказ",
    text: "Коржи остывают, крем варится партиями, кондитер собирает торты под ваш повод: пропитка, выравнивание, надпись, ягоды. Заказ, оформленный сегодня, стоит готовый к выдаче.",
    icon: "cake-slice",
    meta: "заказ за сутки",
  },
];

/** Бегущая строка первого экрана. */
export const MARQUEE_WORDS: string[] = [
  BAKERY.name,
  "свежий хрустящий хлеб",
  "к 08:00 утра ждём покупателей",
  "вт · ср · пт · сб · вс",
  "90+ техкарт и рецептур",
  "~30 видов продукции ежедневно",
  "сдоба и слойки",
  "торты на заказ",
  "выпечка к завтраку",
  BAKERY.shortAddress,
];

/** Пункты навигации шапки: якоря экранов одностраничника. */
export const NAV_SECTIONS: NavItem[] = [
  { anchor: SECTION_IDS.craft, label: "Ремесло" },
  { anchor: SECTION_IDS.assortment, label: "Ассортимент" },
  { anchor: SECTION_IDS.morning, label: "Утро пекарни" },
  { anchor: SECTION_IDS.gallery, label: "Галерея" },
  /* Материалы СМИ и видеообзоры стоят отдельным экраном после галереи. */
  { anchor: SECTION_IDS.press, label: "О нас пишут" },
  /* Финальный блок один: адрес, график и телефоны живут в «Как добраться». */
  { anchor: SECTION_IDS.location, label: "Как добраться" },
];

/** Якоря, за которыми следит подсветка шапки. */
export const SPY_SECTION_IDS: string[] = NAV_SECTIONS.map((item) => item.anchor);

/**
 * Публикации о пекарне в СМИ и на видеоканалах — экран «О нас пишут и снимают».
 *
 * Порядок — от крупных информагентств к обзорам и зрительским видео. Даты,
 * заголовки, выдержки-цитаты и ссылки держим здесь: `PressSection` только
 * рисует карточку, а тексты правят в этом файле (единственный источник истины).
 */
export const PRESS_ITEMS: PressItem[] = [
  {
    id: "belta-2026",
    outlet: "БЕЛТА",
    date: "21 ноября 2026",
    type: "article",
    format: "Статья",
    title:
      "Хлеб на закваске, булочки бриоши, круассаны. Чем деревенские пекарни так привлекают минчан",
    quote:
      "С появлением пекарни удалось полностью закрыть потребность в хлебобулочных и кондитерских изделиях жителей почти 50 населённых пунктов Долгиновского сельсовета.",
    url: "https://belta.by/society/view/hleb-na-zakvaske-bulochki-brioshi-kruasany-chem-derevenskie-pekarni-privlekajut-dazhe-minchan-811988-2026/",
  },
  {
    id: "stv-2026",
    outlet: "Телеканал СТВ",
    date: "20 декабря 2026",
    type: "video",
    format: "Репортаж",
    title: "Торговля до последней булочки: как развивается хлебное дело в глубинке",
    quote:
      "Главный принцип пекарни за эти годы не изменился: здесь работают на живой закваске, без искусственных добавок, и каждый грамм выверен.",
    url: "https://ctv.by/news/obshestvo/torgovlya-do-poslednej-bulochki-kak-razvivaetsya-hlebnoe-delo-v-glubinke",
  },
  {
    id: "mir24-2026",
    outlet: "МТРК «МИР 24»",
    date: "13 декабря 2026",
    type: "article",
    format: "Статья и сюжет",
    title:
      "Хлеб с квашеной капустой и свекольные булочки: чем удивляют пекари в селах Беларуси?",
    quote:
      "Наше главное преимущество — это горячий хлеб и близость к покупателю, плюс качественное местное сырьё.",
    url: "https://by.mir24.tv/news/16696816/hleb-s-kvashenoj-kapustoj-i-svekolnye-bulochki:-chem-udivlyayut-pekari-v-selah-belarusi",
  },
  {
    id: "mlyn-2024",
    outlet: "МЛЫН.BY",
    date: "16 ноября 2024",
    type: "article",
    format: "Репортаж",
    title:
      "От магазинов до пекарни: как предприниматель из Минска развивает бизнес в деревне Вилейского района",
    quote:
      "Семейное дело в Долгиново выросло из небольшого магазина в полноценное хлебопекарное и кондитерское производство.",
    url: "https://mlyn.by/16112024/ot-magazinov-do-pekarni-kak-predprinimatel-iz-minska-razvivaet-biznes-v-derevne-vilejskogo-rajona/",
  },
  {
    id: "roshleb-2026",
    outlet: "Российский Союз пекарей",
    date: "21 декабря 2026",
    type: "article",
    format: "Отраслевой обзор",
    title: "Торговля до последней булочки: как развивается хлебное дело в глубинке",
    quote:
      "В две смены: ночью выпекают до 70 наименований хлеба и батонов, а днём цех превращается в кондитерскую.",
    url: "https://roshleb.com/news/torgovlia-do-poslednei-bulocki-kak-razvivaetsia-xlebnoe-delo-v-glubinke",
  },
  {
    id: "youtube-tsepakh-2026",
    outlet: "YouTube · Обзор производства",
    date: null,
    type: "video",
    format: "Видеоэкскурсия",
    title:
      "От магазинов до пекарни: экскурсия по цеху и дегустация выпечки в Долгиново",
    quote:
      "Мужской хлеб с жареным луком, свекольные булочки, хрустящие багеты с чесноком и сочники на местном твороге.",
    url: "https://www.youtube.com/watch?v=js0YObQD5ls",
  },
  {
    id: "tiktok-phsnezhok-2025",
    outlet: "TikTok · @ph.snezhok",
    date: "13 мая 2025",
    type: "video",
    format: "Видеоотзыв",
    title: "Визит в магазин и пекарню «Теремок» в агрогородке Долгиново",
    quote:
      "За свекольным хлебом, булочками и багетом с чесноком сюда специально приезжают даже за 30 километров.",
    url: "https://www.tiktok.com/@ph.snezhok/video/7504035019942300933",
  },
];

/**
 * Сценарии заявки в модалке. Порядок = частота обращений: торт, каравай,
 * партия выпечки, затем вопрос. Тексты живёт здесь, модалка только рисует.
 */
export const ORDER_OPTIONS: OrderOption[] = [
  {
    id: "cake",
    label: "Торт на заказ",
    hint: "именинный, детский, праздничный",
    icon: "cake-slice",
    phone: "order",
    submitLabel: "Заказать торт",
    invitation:
      "Расскажите о поводе — кондитер перезвонит, предложит вкус, размер и надписи, а потом назовёт точную дату выдачи.",
    placeholder:
      "Повод, вкус и вес торта, количество гостей, надпись и во сколько заберёте",
    portionsLabel: "Сколько человек угощаем",
    portionsHint: "от 4 до 100: соберём под ваш объём",
    portionsRequired: true,
    dateRequired: true,
    checklist: [
      "Вкус, вес и количество порций",
      "Надпись, цифры и украшение торта",
      "Дата и время выдачи",
    ],
  },
  {
    id: "karavai",
    label: "Каравай",
    hint: "свадьба, юбилей, новоселье",
    icon: "crown",
    phone: "order",
    submitLabel: "Заказать каравай",
    invitation:
      "Каравай пекут под повод и на нужное количество гостей: обсудим вес, украшение, салфник и то, во сколько его забирать.",
    placeholder:
      "Повод, дата, количество гостей, пожелания по украшению и надписи",
    portionsLabel: "Сколько гостей угощаете",
    portionsHint: "от 6 до 100: от этого зависит вес каравая",
    portionsRequired: true,
    dateRequired: true,
    checklist: [
      "Вес каравая и количество порций",
      "Украшение, колосья и салфник",
      "Дата, время и во сколько забирать",
    ],
  },
  {
    id: "batch",
    label: "Партия выпечки",
    hint: "хлеб, сдоба, слойки",
    icon: "wheat",
    phone: "order",
    submitLabel: "Заказать партию",
    invitation:
      "Нужно 10 хлебов к празднику или сдобы на весь отдел? Напишите состав партии — пекарня соберёт к сроку и оставит на выдаче.",
    placeholder:
      "Что и сколько: хлеб, сдоба, слойки; дата, время и на кого собираем",
    portionsLabel: "Сколько нужно единиц",
    portionsHint: "например: 10 хлебов и 20 ватрушек",
    portionsRequired: true,
    dateRequired: true,
    checklist: [
      "Состав и объём партии",
      "Дата и время выдачи",
      "Заберёте сами или нужна доставка по району",
    ],
  },
  {
    id: "question",
    label: "Вопрос о выпечке",
    hint: "наличие, график, выпечка",
    icon: "quote",
    phone: "main",
    submitLabel: "Задать вопрос",
    invitation:
      "Спросите, что будет на полке к вашему приходу, к какому часу подходит свежий хлеб или как заказать нужный сорт, — ответим по телефону.",
    placeholder: "Что уточнить: какой хлеб, сколько, к какому часу",
    portionsLabel: "Сколько нужно",
    portionsHint: "необязательно",
    portionsRequired: false,
    dateRequired: false,
    checklist: ["Что есть на полке и когда свежая выпечка", "Отложить или собрать заказ", "Удобное время для звонка"],
  },
];

/** Быстрый доступ к сценарию заявки по id. */
export const ORDER_OPTION_BY_ID: Record<OrderScenario, OrderOption> =
  Object.fromEntries(ORDER_OPTIONS.map((option) => [option.id, option])) as Record<
    OrderScenario,
    OrderOption
  >;

/** Сценарий заявки по умолчанию: кнопка «Заказать торт или каравай». */
export const DEFAULT_ORDER_SCENARIO: OrderScenario = "cake";

/**
 * Мессенджер заявки по умолчанию: им пользуется большинство гостей, и ссылка
 * на него ведёт на обычный https — такие окна браузеры не блокируют.
 */
export const DEFAULT_MESSENGER_ID: MessengerId = "telegram";

/**
 * Кадр новой партии: файл из public/images/bakery и его настоящие размеры.
 *
 * ВАЖНО про подписи. Предметная подпись стоит только у кадров, чьё содержание
 * известно наверняка (фасад, входная группа). Остальные подписаны по группе
 * папки-исходника: cakes — торты и пирожные, bread — хлеб, pastry — сдоба и
 * слойки. Сюжет отдельного снимка мы не выдумываем: честная подпись
 * «Торты и караваи, кадр 12» лучше ошибочной.
 *
 * Порядок кадров = порядок имён исходников, его выдаёт
 * scripts/optimize-bakery-photos.mjs. Размеры берите из отчёта того скрипта —
 * они сняты с готовых файлов после EXIF-поворота и ресайза.
 */
interface BakeryFrame {
  file: string;
  width: number;
  height: number;
  /** Предметная подпись кадра, если его содержание известно точно. */
  title?: string;
}

/** Кадры pictures/new_bakery/hero — фасад и вход пекарни с улицы Советской. */
const HERO_FRAMES: BakeryFrame[] = [
  { file: "hero-1.jpg", width: 767, height: 577, title: "Входная группа пекарни «Теремок»" },
  { file: "hero-2.jpg", width: 1191, height: 623, title: "Фасад пекарни «Теремок» со стороны улицы Советской" },
];

/**
 * Кадры pictures/new_bakery/cakes — торты, пирожные и караваи кондитерского
 * цеха: 38 снимков со страницы «Вкусной истории» и 96 кадров из её
 * Viber-переписки. Порядок = порядок имён исходников из отчёта
 * scripts/optimize-bakery-photos.mjs.
 */
const CAKES_FRAMES: BakeryFrame[] = [
  { file: "cakes-1.jpg", width: 1280, height: 960 },
  { file: "cakes-2.jpg", width: 1280, height: 960 },
  { file: "cakes-3.jpg", width: 1280, height: 960 },
  { file: "cakes-4.jpg", width: 1280, height: 960 },
  { file: "cakes-5.jpg", width: 1280, height: 960 },
  { file: "cakes-6.jpg", width: 1280, height: 960 },
  { file: "cakes-7.jpg", width: 960, height: 1280 },
  { file: "cakes-8.jpg", width: 960, height: 1280 },
  { file: "cakes-9.jpg", width: 960, height: 1280 },
  { file: "cakes-10.jpg", width: 960, height: 1280 },
  { file: "cakes-11.jpg", width: 1280, height: 960 },
  { file: "cakes-12.jpg", width: 960, height: 1280 },
  { file: "cakes-13.jpg", width: 960, height: 1280 },
  { file: "cakes-14.jpg", width: 960, height: 1280 },
  { file: "cakes-15.jpg", width: 960, height: 1280 },
  { file: "cakes-16.jpg", width: 960, height: 1280 },
  { file: "cakes-17.jpg", width: 942, height: 1280 },
  { file: "cakes-18.jpg", width: 721, height: 1280 },
  { file: "cakes-19.jpg", width: 1075, height: 1072 },
  { file: "cakes-20.jpg", width: 721, height: 1280 },
  { file: "cakes-21.jpg", width: 993, height: 1280 },
  { file: "cakes-22.jpg", width: 1210, height: 1280 },
  { file: "cakes-23.jpg", width: 988, height: 1280 },
  { file: "cakes-24.jpg", width: 721, height: 1280 },
  { file: "cakes-25.jpg", width: 1280, height: 1226 },
  { file: "cakes-26.jpg", width: 1214, height: 1280 },
  { file: "cakes-27.jpg", width: 1214, height: 1280 },
  { file: "cakes-28.jpg", width: 1029, height: 1280 },
  { file: "cakes-29.jpg", width: 1070, height: 1280 },
  { file: "cakes-30.jpg", width: 721, height: 1280 },
  { file: "cakes-31.jpg", width: 1042, height: 1280 },
  { file: "cakes-32.jpg", width: 721, height: 1280 },
  { file: "cakes-33.jpg", width: 721, height: 1280 },
  { file: "cakes-34.jpg", width: 721, height: 1280 },
  { file: "cakes-35.jpg", width: 960, height: 1280 },
  { file: "cakes-36.jpg", width: 720, height: 1280 },
  { file: "cakes-37.jpg", width: 720, height: 1280 },
  { file: "cakes-38.jpg", width: 720, height: 1280 },
  { file: "cakes-39.jpg", width: 721, height: 1280 },
  { file: "cakes-40.jpg", width: 976, height: 1280 },
  { file: "cakes-41.jpg", width: 1010, height: 1280 },
  { file: "cakes-42.jpg", width: 1091, height: 1280 },
  { file: "cakes-43.jpg", width: 979, height: 1280 },
  { file: "cakes-44.jpg", width: 1182, height: 1280 },
  { file: "cakes-45.jpg", width: 1058, height: 1280 },
  { file: "cakes-46.jpg", width: 1016, height: 1280 },
  { file: "cakes-47.jpg", width: 1094, height: 1280 },
  { file: "cakes-48.jpg", width: 779, height: 1280 },
  { file: "cakes-49.jpg", width: 1159, height: 1280 },
  { file: "cakes-50.jpg", width: 1139, height: 1280 },
  { file: "cakes-51.jpg", width: 1280, height: 1227 },
  { file: "cakes-52.jpg", width: 1206, height: 1280 },
  { file: "cakes-53.jpg", width: 779, height: 1280 },
  { file: "cakes-54.jpg", width: 1045, height: 1280 },
  { file: "cakes-55.jpg", width: 721, height: 1280 },
  { file: "cakes-56.jpg", width: 1165, height: 1280 },
  { file: "cakes-57.jpg", width: 1066, height: 1280 },
  { file: "cakes-58.jpg", width: 883, height: 967 },
  { file: "cakes-59.jpg", width: 1129, height: 1280 },
  { file: "cakes-60.jpg", width: 648, height: 640 },
  { file: "cakes-61.jpg", width: 619, height: 783 },
  { file: "cakes-62.jpg", width: 720, height: 1233 },
  { file: "cakes-63.jpg", width: 720, height: 610 },
  { file: "cakes-64.jpg", width: 838, height: 1280 },
  { file: "cakes-65.jpg", width: 885, height: 1280 },
  { file: "cakes-66.jpg", width: 894, height: 1280 },
  { file: "cakes-67.jpg", width: 854, height: 1280 },
  { file: "cakes-68.jpg", width: 1106, height: 1280 },
  { file: "cakes-69.jpg", width: 721, height: 1280 },
  { file: "cakes-70.jpg", width: 721, height: 1280 },
  { file: "cakes-71.jpg", width: 721, height: 1280 },
  { file: "cakes-72.jpg", width: 960, height: 1280 },
  { file: "cakes-73.jpg", width: 721, height: 1280 },
  { file: "cakes-74.jpg", width: 721, height: 1280 },
  { file: "cakes-75.jpg", width: 1221, height: 1280 },
  { file: "cakes-76.jpg", width: 881, height: 1280 },
  { file: "cakes-77.jpg", width: 721, height: 1280 },
  { file: "cakes-78.jpg", width: 959, height: 1280 },
  { file: "cakes-79.jpg", width: 894, height: 1280 },
  { file: "cakes-80.jpg", width: 1049, height: 1280 },
  { file: "cakes-81.jpg", width: 1148, height: 1280 },
  { file: "cakes-82.jpg", width: 980, height: 1280 },
  { file: "cakes-83.jpg", width: 953, height: 1280 },
  { file: "cakes-84.jpg", width: 1168, height: 1280 },
  { file: "cakes-85.jpg", width: 1280, height: 1159 },
  { file: "cakes-86.jpg", width: 960, height: 1280 },
  { file: "cakes-87.jpg", width: 576, height: 1280 },
  { file: "cakes-88.jpg", width: 719, height: 1280 },
  { file: "cakes-89.jpg", width: 960, height: 1280 },
  { file: "cakes-90.jpg", width: 1280, height: 1222 },
  { file: "cakes-91.jpg", width: 1255, height: 1280 },
  { file: "cakes-92.jpg", width: 1280, height: 1066 },
  { file: "cakes-93.jpg", width: 721, height: 1280 },
  { file: "cakes-94.jpg", width: 1066, height: 1280 },
  { file: "cakes-95.jpg", width: 721, height: 1280 },
  { file: "cakes-96.jpg", width: 721, height: 1280 },
  { file: "cakes-97.jpg", width: 721, height: 1280 },
  { file: "cakes-98.jpg", width: 1139, height: 1280 },
  { file: "cakes-99.jpg", width: 1280, height: 1202 },
  { file: "cakes-100.jpg", width: 1253, height: 1280 },
  { file: "cakes-101.jpg", width: 1280, height: 1152 },
  { file: "cakes-102.jpg", width: 1280, height: 1170 },
  { file: "cakes-103.jpg", width: 1151, height: 1280 },
  { file: "cakes-104.jpg", width: 1058, height: 1280 },
  { file: "cakes-105.jpg", width: 1280, height: 1261 },
  { file: "cakes-106.jpg", width: 1243, height: 1280 },
  { file: "cakes-107.jpg", width: 1203, height: 1280 },
  { file: "cakes-108.jpg", width: 994, height: 1280 },
  { file: "cakes-109.jpg", width: 976, height: 1280 },
  { file: "cakes-110.jpg", width: 1039, height: 1280 },
  { file: "cakes-111.jpg", width: 1121, height: 1280 },
  { file: "cakes-112.jpg", width: 1257, height: 1280 },
  { file: "cakes-113.jpg", width: 1280, height: 1126 },
  { file: "cakes-114.jpg", width: 1280, height: 1181 },
    { file: "cakes-115.jpg", width: 1115, height: 1280 },
  { file: "cakes-116.jpg", width: 1199, height: 1280 },
  { file: "cakes-117.jpg", width: 1221, height: 1280 },
  { file: "cakes-118.jpg", width: 1250, height: 1280 },
  { file: "cakes-119.jpg", width: 1188, height: 1280 },
  { file: "cakes-120.jpg", width: 1280, height: 1202 },
  { file: "cakes-121.jpg", width: 1174, height: 1280 },
  { file: "cakes-122.jpg", width: 1056, height: 1280 },
  { file: "cakes-123.jpg", width: 1280, height: 1260 },
  { file: "cakes-124.jpg", width: 1280, height: 1251 },
  { file: "cakes-125.jpg", width: 1280, height: 1257 },
  { file: "cakes-126.jpg", width: 1280, height: 1170 },
  { file: "cakes-127.jpg", width: 1226, height: 1280 },
  { file: "cakes-128.jpg", width: 1280, height: 1255 },
  { file: "cakes-129.jpg", width: 1247, height: 1280 },
  { file: "cakes-130.jpg", width: 1214, height: 1280 },
  { file: "cakes-131.jpg", width: 1207, height: 1280 },
  { file: "cakes-132.jpg", width: 1280, height: 1213 },
  { file: "cakes-133.jpg", width: 1126, height: 1280 },
  { file: "cakes-134.jpg", width: 621, height: 708 },
];

/** Кадры pictures/new_bakery/bread — свежий хлеб, батон и зерновой. */
const BREAD_FRAMES: BakeryFrame[] = [
  { file: "bread-1.jpg", width: 961, height: 1280 },
  { file: "bread-2.jpg", width: 961, height: 1280 },
  { file: "bread-3.jpg", width: 1280, height: 961 },
  { file: "bread-4.jpg", width: 960, height: 1280 },
  { file: "bread-5.jpg", width: 960, height: 1280 },
  { file: "bread-6.jpg", width: 960, height: 1280 },
  { file: "bread-7.jpg", width: 960, height: 1280 },
  { file: "bread-8.jpg", width: 960, height: 1280 },
];

/** Кадры pictures/new_bakery/pastry — сдоба, булочки и слойки. */
const PASTRY_FRAMES: BakeryFrame[] = [
  { file: "pastry-1.jpg", width: 576, height: 1280 },
  { file: "pastry-2.jpg", width: 576, height: 1280 },
  { file: "pastry-3.jpg", width: 576, height: 1280 },
  { file: "pastry-4.jpg", width: 576, height: 1280 },
  { file: "pastry-5.jpg", width: 576, height: 1280 },
  { file: "pastry-6.jpg", width: 720, height: 1280 },
  { file: "pastry-7.jpg", width: 576, height: 1280 },
  { file: "pastry-8.jpg", width: 576, height: 1280 },
  { file: "pastry-9.jpg", width: 960, height: 1280 },
  { file: "pastry-10.jpg", width: 960, height: 1280 },
  { file: "pastry-11.jpg", width: 960, height: 1280 },
  { file: "pastry-12.jpg", width: 960, height: 1280 },
  { file: "pastry-13.jpg", width: 960, height: 1280 },
  { file: "pastry-14.jpg", width: 1280, height: 960 },
  { file: "pastry-15.jpg", width: 1280, height: 960 },
];

/**
 * ХРОНИКА ПЕКАРНИ ПО ГОДАМ (2021–2026).
 *
 * Партия снимков из архива пекарни: исходники лежат вне репозитория в
 * E:\\VS CODE\\HRONOLOGY-bakary-foto\\{2021…2026}\\, а скрипт
 * scripts/optimize-chronology-photos.mjs поворачивает их по EXIF, уменьшает до
 * 1500px по ширине (портреты — до 2000px по высоте), упаковывает в прогрессивный
 * JPEG (quality 82, mozjpeg) и пишет в public/images/bakery/chronology/<год>/
 * <год>-<NN>.jpg. Год берётся из имени папки-исходника: в папке 2023 лежат кадры
 * с именами «2024_…», и по имени файла год определять нельзя.
 *
 * Порядок нумерации = порядок имён исходников (сортировка numeric), размеры в
 * списке ниже сняты со сжатых файлов — их выдаёт отчёт того же скрипта и сверяет
 * scripts/verify-photo-sizes.mjs. Подписи честные: «Хроника пекарни, 2021 год —
 * кадр 01», сюжет отдельного архивного снимка мы не выдумываем.
 */
interface ChronologyYearFrames {
  year: GalleryYear;
  frames: BakeryFrame[];
}

const CHRONOLOGY_GROUPS: ChronologyYearFrames[] = [
  {
    year: 2021,
    frames: [
      { file: "2021-01.jpg", width: 1500, height: 1126 },
      { file: "2021-02.jpg", width: 1500, height: 1126 },
      { file: "2021-03.jpg", width: 1500, height: 1126 },
      { file: "2021-04.jpg", width: 1201, height: 1600 },
    ],
  },
  {
    year: 2022,
    frames: [
      { file: "2022-01.jpg", width: 1201, height: 1600 },
      { file: "2022-02.jpg", width: 1201, height: 1600 },
      { file: "2022-03.jpg", width: 1201, height: 1600 },
    ],
  },
  {
    year: 2023,
    frames: [
      { file: "2023-01.jpg", width: 1500, height: 845 },
      { file: "2023-02.jpg", width: 1500, height: 1125 },
      { file: "2023-03.jpg", width: 1500, height: 1125 },
      { file: "2023-04.jpg", width: 1500, height: 1125 },
      { file: "2023-05.jpg", width: 1500, height: 1125 },
      { file: "2023-06.jpg", width: 1500, height: 1125 },
      { file: "2023-07.jpg", width: 1200, height: 1600 },
      { file: "2023-08.jpg", width: 1200, height: 1600 },
      { file: "2023-09.jpg", width: 1200, height: 1600 },
      { file: "2023-10.jpg", width: 720, height: 1599 },
      { file: "2023-11.jpg", width: 720, height: 1599 },
      { file: "2023-12.jpg", width: 720, height: 1599 },
      { file: "2023-13.jpg", width: 720, height: 1599 },
      { file: "2023-14.jpg", width: 720, height: 1599 },
      { file: "2023-15.jpg", width: 720, height: 1599 },
    ],
  },
  {
    year: 2024,
    frames: [
      { file: "2024-01.jpg", width: 1280, height: 720 },
      { file: "2024-02.jpg", width: 720, height: 1280 },
      { file: "2024-03.jpg", width: 720, height: 1599 },
      { file: "2024-04.jpg", width: 720, height: 1599 },
      { file: "2024-05.jpg", width: 1500, height: 675 },
      { file: "2024-06.jpg", width: 1500, height: 675 },
      { file: "2024-07.jpg", width: 900, height: 1600 },
      { file: "2024-08.jpg", width: 900, height: 1600 },
      { file: "2024-09.jpg", width: 900, height: 1600 },
      { file: "2024-10.jpg", width: 1215, height: 1518 },
      { file: "2024-11.jpg", width: 1013, height: 1801 },
      { file: "2024-12.jpg", width: 1013, height: 1801 },
      { file: "2024-13.jpg", width: 1013, height: 1801 },
      { file: "2024-14.jpg", width: 1013, height: 1801 },
      { file: "2024-15.jpg", width: 960, height: 1280 },
      { file: "2024-16.jpg", width: 960, height: 1280 },
      { file: "2024-17.jpg", width: 960, height: 1280 },
      { file: "2024-18.jpg", width: 960, height: 1280 },
      { file: "2024-19.jpg", width: 1280, height: 960 },
      { file: "2024-20.jpg", width: 960, height: 1280 },
      { file: "2024-21.jpg", width: 960, height: 1280 },
      { file: "2024-22.jpg", width: 960, height: 1280 },
      { file: "2024-23.jpg", width: 960, height: 1280 },
      { file: "2024-24.jpg", width: 960, height: 1280 },
      { file: "2024-25.jpg", width: 960, height: 1280 },
      { file: "2024-26.jpg", width: 960, height: 1280 },
      { file: "2024-27.jpg", width: 960, height: 1280 },
      { file: "2024-28.jpg", width: 960, height: 1280 },
      { file: "2024-29.jpg", width: 960, height: 1280 },
      { file: "2024-30.jpg", width: 960, height: 1280 },
      { file: "2024-31.jpg", width: 960, height: 1280 },
      { file: "2024-32.jpg", width: 960, height: 1280 },
      { file: "2024-33.jpg", width: 960, height: 1280 },
      { file: "2024-34.jpg", width: 923, height: 2000 },
      { file: "2024-35.jpg", width: 923, height: 2000 },
    ],
  },
  {
    year: 2025,
    frames: [
      { file: "2025-01.jpg", width: 960, height: 1280 },
      { file: "2025-02.jpg", width: 1200, height: 1600 },
      { file: "2025-03.jpg", width: 1500, height: 1351 },
      { file: "2025-04.jpg", width: 1500, height: 1125 },
      { file: "2025-05.jpg", width: 1500, height: 1125 },
      { file: "2025-06.jpg", width: 1500, height: 1125 },
      { file: "2025-07.jpg", width: 960, height: 1280 },
      { file: "2025-08.jpg", width: 960, height: 1280 },
      { file: "2025-09.jpg", width: 1177, height: 1600 },
      { file: "2025-10.jpg", width: 901, height: 1600 },
      { file: "2025-11.jpg", width: 1075, height: 1072 },
      { file: "2025-12.jpg", width: 901, height: 1600 },
      { file: "2025-13.jpg", width: 1241, height: 1600 },
      { file: "2025-14.jpg", width: 1500, height: 1586 },
      { file: "2025-15.jpg", width: 1236, height: 1601 },
      { file: "2025-16.jpg", width: 901, height: 1600 },
      { file: "2025-17.jpg", width: 1500, height: 1436 },
      { file: "2025-18.jpg", width: 1500, height: 1582 },
      { file: "2025-19.jpg", width: 1500, height: 1582 },
      { file: "2025-20.jpg", width: 1286, height: 1600 },
      { file: "2025-21.jpg", width: 1337, height: 1600 },
      { file: "2025-22.jpg", width: 901, height: 1600 },
      { file: "2025-23.jpg", width: 1302, height: 1600 },
      { file: "2025-24.jpg", width: 901, height: 1600 },
      { file: "2025-25.jpg", width: 901, height: 1600 },
      { file: "2025-26.jpg", width: 901, height: 1600 },
      { file: "2025-27.jpg", width: 901, height: 1600 },
      { file: "2025-28.jpg", width: 1350, height: 1800 },
      { file: "2025-29.jpg", width: 1280, height: 960 },
      { file: "2025-30.jpg", width: 1076, height: 961 },
    ],
  },
  {
    year: 2026,
    frames: [
      { file: "2026-01.jpg", width: 1280, height: 960 },
      { file: "2026-02.jpg", width: 1280, height: 960 },
      { file: "2026-03.jpg", width: 1280, height: 960 },
      { file: "2026-04.jpg", width: 1500, height: 844 },
      { file: "2026-05.jpg", width: 1125, height: 2000 },
      { file: "2026-06.jpg", width: 1125, height: 2000 },
      { file: "2026-07.jpg", width: 1125, height: 2000 },
      { file: "2026-08.jpg", width: 740, height: 734 },
      { file: "2026-09.jpg", width: 1500, height: 1500 },
      { file: "2026-10.jpg", width: 640, height: 640 },
      { file: "2026-11.jpg", width: 626, height: 563 },
      { file: "2026-12.jpg", width: 736, height: 1104 },
    ],
  },
];

/**
 * Группы кадров галереи. Порядок списка = порядок ленты во вкладке «Все кадры»,
 * label — подпись вкладки и чипа на плитке, subject — основа alt-текста.
 */
interface FrameGroup {
  id: GalleryGroupId;
  label: string;
  subject: string;
  icon: IconName;
  frames: BakeryFrame[];
}

const FRAME_GROUPS: FrameGroup[] = [
  { id: "cakes", label: "Торты и караваи", subject: "Торты и пирожные кондитерского цеха", icon: "cake-slice", frames: CAKES_FRAMES },
  { id: "bread", label: "Свежий хлеб", subject: "Ржаной и пшеничный хлеб на настоящем солоде", icon: "wheat", frames: BREAD_FRAMES },
  { id: "pastry", label: "Сдоба и слойки", subject: "Сдоба, булочки и слойки", icon: "croissant", frames: PASTRY_FRAMES },
  { id: "hero", label: "Витрина и вход", subject: "Витрина и вход пекарни с улицы Советской", icon: "store", frames: HERO_FRAMES },
];

/**
 * Годы хроники от новых к старым: так и лента открывается свежими кадрами,
 * и строка годовых чипов читается «2026 → 2021».
 */
export const CHRONOLOGY_YEARS: GalleryYear[] = CHRONOLOGY_GROUPS.map(
  (group) => group.year,
).sort((a, b) => b - a);

/** Подпись года в чипе фильтра и на плитке: «2026». */
export function chronologyYearLabel(year: GalleryYear): GalleryYearLabel {
  return String(year) as GalleryYearLabel;
}

/** Фильтр-годовик ли это («2024») или обычная группа сюжетов? */
export function isChronologyYearLabel(id: GalleryFilterId): id is GalleryYearLabel {
  return (CHRONOLOGY_YEARS as number[]).includes(Number(id));
}

/**
 * Единая лента фотографий пекарни: торты, хлеб, сдоба, кадры витрины и хроника
 * по годам. По ней работают фильтр, Bento-сетка и Лайтбокс (ключ id — путь без
 * расширения, он не зависит от BASE_PATH). Хроника идёт последней и внутри
 * отсортирована от новых годов к старым: гость видит свежие кадры первыми.
 */
export const GALLERY_IMAGES: GalleryImage[] = [
  ...FRAME_GROUPS.flatMap<GalleryImage>((group) => {
    const total = group.frames.length;

    return group.frames.map((frame, index) => {
      const ordinal = String(index + 1).padStart(2, "0");

      /* Кадр с известным сюжетом подписываем предметно, остальные — по группе. */
      const alt = frame.title
        ? `${frame.title} — Долгиново, ул. Советская, 2А`
        : `${group.subject} в пекарне «${BAKERY.name}», Долгиново — кадр ${ordinal} из ${total}`;

      const photo = shot(
        "bakery",
        frame.file,
        alt,
        frame.width,
        frame.height,
        frame.title ?? `${group.label}, кадр ${ordinal}`,
      );

      return {
        id: photoKey(photo),
        group: group.id,
        groupLabel: group.label,
        groupIcon: group.icon,
        ...photo,
      };
    });
  }),

  /* Архив пекарни: подпись честная — год + номер кадра, сюжет не выдумываем. */
  ...CHRONOLOGY_YEARS.flatMap<GalleryImage>((year) => {
    const group = CHRONOLOGY_GROUPS.find((item) => item.year === year);

    if (!group) return [];

    return group.frames.map((frame, index) => {
      const ordinal = String(index + 1).padStart(2, "0");
      const label = `Хроника пекарни, ${year} год`;

      const photo = shot(
        "bakery",
        frame.file,
        `${label} — кадр ${ordinal}`,
        frame.width,
        frame.height,
        `Хроника пекарни, ${year} год — кадр ${ordinal}`,
        `chronology/${year}`,
      );

      return {
        id: photoKey(photo),
        group: "chronology" as const,
        groupLabel: label,
        groupIcon: "hourglass" as const,
        year,
        ...photo,
      };
    });
  }),
];

/**
 * Чипы фильтра галереи: «все кадры», затем все группы кадров по порядку
 * FRAME_GROUPS (хроника — последней), затем компактная строка годов от новых
 * к старым. Добавлять сюжеты теперь нужно только в FRAME_GROUPS или
 * CHRONOLOGY_GROUPS — подписи, иконки и счётчики подхватятся сами.
 */
export const GALLERY_FILTERS: GalleryFilter[] = [
  { id: "all", label: "Все кадры", icon: "sparkles" },
  ...FRAME_GROUPS.map((group) => ({ id: group.id, label: group.label, icon: group.icon })),
  { id: "chronology", label: "Хроника пекарни", icon: "hourglass" },
  ...CHRONOLOGY_YEARS.map<GalleryFilter>((year) => ({
    id: chronologyYearLabel(year),
    label: chronologyYearLabel(year),
    icon: "hourglass",
    compact: true,
  })),
];

/** Сколько кадров стоит за каждым чипом фильтра. */
function countGroup(group: GalleryGroupId): number {
  return GALLERY_IMAGES.filter((image) => image.group === group).length;
}

/**
 * Сколько кадров снято в конкретный год хроники. Параметр — `number`, а не
 * `GalleryYear`: чип фильтра хранит год строкой («2024»), и `Number(filter.id)`
 * даёт именно широкий `number`. Годовые чипы строятся только из
 * `CHRONOLOGY_GROUPS`, поэтому значение всегда настоящее.
 */
function countYear(year: number): number {
  return GALLERY_IMAGES.filter((image) => image.year === year).length;
}

export const GALLERY_COUNTS: Record<GalleryFilterId, number> = Object.fromEntries(
  GALLERY_FILTERS.map((filter) => [
    filter.id,
    filter.id === "all"
      ? GALLERY_IMAGES.length
      : isChronologyYearLabel(filter.id)
        ? countYear(Number(filter.id))
        : countGroup(filter.id),
  ]),
) as Record<GalleryFilterId, number>;

/**
 * Тексты экранов. Контент живёт в данных, поэтому правки формулировок
 * не трогают вёрстку секций, а модалка заявки читает подписи отсюда.
 */
export const SECTION_COPY = {
  hero: {
    kickerIndex: "00",
    previewLabel: "Свежая выпечка каждое утро",
    previewHint: "Загляните в витрину — она собрана из реальных кадров пекарни",
    scrollHint: "листайте к ремеслу",
    addressLabel: "Адрес пекарни",
    phoneLabel: "Позвонить в пекарню",
    routeLabel: "Маршрут на карте",
    /** Подпись второй кнопки первого экрана: ведёт к корзинам ассортимента. */
    assortmentCta: "Смотреть ассортимент",
    /** Подпись-подсказка под кнопками: заказ принимается звонком. */
    ctaHint: "Заказ собирают по телефону: торты — за сутки, партию хлеба — к утру.",
    /** Короткая подпись цифр на первом экране (см. chip в BAKERY.facts). */
    factsLabel: "Пекарня в цифрах",
  },
  craft: {
    index: "01",
    kicker: "Философия и ремесло",
    title: "Мука, вода, соль и очень много терпения",
    description:
      "В «Теремке» хлеб не ускоряют: ржаной и пшеничный ставят на настоящем фирменном жидком солоде (экстракте), тесту дают столько времени, сколько нужно, а печь разогревают с утра к открытию витрины. Выпечка за день одна — с раннего утра и до 10:00: к 08:00 ждём покупателей на свежий хрустящий хлеб, к вечеру полка почти пустая, а отдельного «вечернего хлеба» у нас не бывает.",
    photoLabel: "Как это выглядит вживую",
    statLabel: "В цифрах",
    quoteLabel: "Слово пекаря",
  },
  assortment: {
    index: "02",
    kicker: "Ассортимент выпечки",
    title: "Четыре корзины: хлеб, сдоба, торты и выпечка к завтраку",
    description:
      "Витрина «Теремка» собрана из того, что пекут здесь же: свежий хрустящий хлеб на фирменном жидком солоде, сдоба и слойки, торты на заказ и выпечка к завтраку. Наведите на карточку — она наклонится к курсору, как противень к печи.",
    itemsLabel: "Что печём",
    noteLabel: "Кстати",
    openLabel: "Позвонить: +375 (29) 608-82-82",
  },
  morning: {
    index: "03",
    kicker: "Таймлайн утра пекарни",
    title: "Утро начинается с открытия — свежий хлеб к 08:00",
    description:
      "Печь разогреваем с утра, и в восемь утра на полке уже стоит свежий хрустящий хлеб. Хлеб печём пять дней в неделю — вторник, среда, пятница, суббота, воскресенье; в понедельник и четверг приходят за сдобой и тортами. В 10:00 дневная выпечка закончена.",
    liveLabel: "сейчас в пекарне",
    beforeLabel: "уже отработано",
    afterLabel: "будет позже",
    beforeCloseLabel: "пекарня закрыта",
    clockLabel: "время Долгиново",
    seasonLabel: "график сегодня",
  },
  gallery: {
    index: "04",
    kicker: "Фотогалерея пекарни",
    title: "Так «Теремок» выглядит вживую",
    description:
      "Торты и караваи, свежий хлеб, сдоба и слойки, витрина и вход на улице Советской — живые кадры, снятые в нашей пекарне и кондитерском цехе. Нажмите на любой снимок: он откроется во весь экран, листать можно стрелками или свайпом.",
    openLabel: "Открыть кадр во весь экран",
    yandexLabel: "Все фото и отзывы на Яндекс.Картах",
    yandexHint:
      "На карточке пекарни больше снимков, маршрут до двери и отзывы гостей Долгиново.",
    yandexAriaLabel: "Открыть карточку пекарни в Яндекс.Картах",
    photoWord: ["кадр", "кадра", "кадров"],
    filterAriaLabel: "Фильтр фотографий пекарни",
    /** Подпись над строкой годовых чипов хроники. */
    yearFilterLabel: "Годы хроники",
    /** Чип, снимающий привязку к году: вся хроника сразу. */
    yearAllLabel: "Все годы",
    yearFilterAriaLabel: "Фильтр кадров хроники по годам",
    lightboxTitle: "Фотогалерея пекарни «ТЕРЕМОК»",
  },
  /**
   * Экран публикаций о пекарне. Тексты держим здесь: `PressSection` рисует
   * карточки из `PRESS_ITEMS`, а подписи бейджей, кнопок и счётчика берёт отсюда.
   */
  press: {
    index: "05",
    kicker: "О нас пишут и снимают",
    title: "Нам доверяют хлеб не только покупатели — о нас рассказывают журналисты",
    description:
      "Сюжеты телеканалов, репортажи агентств и видеообзоры цеха: здесь ссылки на материалы, где о «Теремке» говорят своими словами — про солод, две смены и очередь у витрины.",
    /** Подпись счётчика материалов над сеткой карточек. */
    countLabel: "материалов о пекарне",
    /** Подпись кнопки текстового материала. */
    articleCta: "Читать материал",
    /** Подпись кнопки видеоматериала. */
    videoCta: "Смотреть видео",
    /** Подпись вместо даты, если дата выхода не указана. */
    noDateLabel: "без даты",
    /** ARIA-метка внешней ссылки карточки. */
    linkAriaLabel: "Открыть материал",
    /** нижняя строка секции: куда вести читателя после материалов. */
    asideHint:
      "Снимали «Теремок» и хотите показать свой сюжет — напишите или позвоните нам, мы открыты к съёмкам.",
    /** Надстрочник нижней строки секции. */
    asideKicker: "Съёмки и публикации",
  },
  location: {
    index: "06",
    kicker: "Где мы и когда открыты",
    title: "Улица Советская, 2А — в самом центре Долгиново",
    description:
      "Пекарня стоит у дороги и имеет удобный подъезд и подход как для автомобилей, так и для пешеходов. Копируйте координаты, стройте маршрут по картам, сверяйте график — и звоните, если нужны торты или большая партия выпечки.",
    addressLabel: "Адрес пекарни",
    addressHint: "Вход с улицы Советской, парковка рядом со зданием",
    legalLabel: "Реквизиты",
    legalHint: "Выпечку готовит и продаёт это юрлицо",
    legalLegalAddressLabel: "Юридический адрес",
    legalUnpLabel: "УНП",
    legalActualAddressLabel: "Фактический адрес",
    timezoneLabel: "Часовой пояс",
    timezoneHint: "Все графики на странице показаны по этому времени",
    geoLabel: "GPS-координаты",
    geoHint: "Точка у входа в пекарню — поставьте метку в навигаторе",
    plusCodeLabel: "Plus Code",
    plusCodeHint: "Открывается даже без адреса: введите код в Google Maps",
    copyLabel: "копировать",
    copiedLabel: "Скопировано!",
    copyErrorLabel: "не скопировалось",
    routeLabel: "Построить маршрут",
    routeHint: "Короткие ссылки ведут на карточку пекарни с отзывами и фото",
    /** Подсказка над кнопками карт в финальном блоке (короче routeHint). */
    mapsLabel: "Доехать до пекарни",
    mapsHint: "Откроется маршрут от вашего местоположения до двери на Советской.",
    scheduleLabel: "График работы пекарни",
    scheduleHint:
      "Полоски рисуют по выбранному сезону: каждая — сутки целиком от 00:00 до 24:00. Сегодняшний день подсвечен, по нему бежит отметка «сейчас».",
    seasonSwitchLabel: "Режим работы по сезонам",
    seasonSwitchHint:
      "Активный режим включает календарь: октябрь–февраль или март–сентябрь. Нажмите на карточку, чтобы посмотреть другой сезон и сравнить полосы.",
    seasonNowLabel: "действует сейчас",
    seasonShownLabel: "на экране",
    seasonAutoLabel: "включить режим по календарю",
    otherSeasonTitle: "Второй сезон",
    otherSeasonHint: "Так витрина работает вне показанного периода.",
    otherSeasonCta: "Показать этот график",
    todayLabel: "сегодня",
    closedLabel: "выходной",
    axisLabel: ["00:00", "06:00", "12:00", "18:00", "24:00"],
    cellAriaLabel: "График пекарни на день недели",
    legendAriaLabel: "Условные обозначения графика",
    contactsLabel: "Телефоны пекарни",
    contactsHint:
      "Номер открывается в приложение телефона — нажмите и говорите: назовём наличие и соберём заказ.",
    callActionLabel: "Позвонить",
    /** Подпись строки «сейчас» над шкалой графика. */
    nowLineLabel: "Сегодня",
    /** Подпись кнопки копирования координат в финальном блоке. */
    copyGeoCta: "Скопировать координаты",
    /** Подпись кнопки копирования Plus Code в финальном блоке. */
    copyPlusCta: "Скопировать Plus Code",
    bookingLabel: "Не хотите звонить — оставьте заявку",
    bookingText:
      "Перезвоним в рабочее время, подтвердим дату выдачи, соберём торт, каравай или партию выпечки к сроку.",
    bookingCta: "Оставить заявку",
    bookingCakeCta: "Заказать торт",
    bookingKaravaiCta: "Заказать каравай",
    bookingBatchCta: "Заказать партию выпечки",
  },
  /**
   * Подвал после слияния экранов: он больше не повторяет адрес, GPS и графики —
   * только юридическую строку, якоря и телефон. Тексты держим здесь, чтобы
   * Footer не заводил собственных формулировок.
   */
  footer: {
    kickerIndex: "06",
    kicker: "Пекарня в Долгиново",
    title: "Заходите на запах хлеба — остальное подскажем по телефону",
    phonesLabel: "Телефоны",
    screensLabel: "Экраны сайта",
    navHint:
      "Адрес, координаты, оба графика работы и телефоны — в блоке «Как добраться» выше.",
    toLocationCta: "К адресу, графику и телефонам",
    /** Подпись кнопки звонка в подвале (номер добавляют из BAKERY.phones). */
    callCta: "Позвонить",
    /** Подпись автора сайта — строка под копирайтом. */
    authorCredit: "Разработка и создание сайта — Alex Eroschuk",
    upLabel: "Наверх, к утренней витрине",
    howToOrder: [
      "Заказать торт, каравай или партию хлеба можно по телефонам пекарни с 08:00 и до закрытия витрины.",
      "Дежурную партию можно отложить по телефону: назовут время, пока она ещё тёплая.",
    ],
    callMorningHint:
      "Звоните с утра: пока идёт дневная выпечка, трубку берут сразу и называют, какой хлеб придёт к вашему приходу.",
  },
  order: {
    kicker: "Заявка в пекарню",
    title: "Оставьте заявку — перезвоним и соберём к сроку",
    description:
      "Выберите, что именно вам нужно: торт, каравай, партия хлеба или просто вопрос. Заявку принимает та смена, которая будет печь ваш заказ.",
    scenariosLabel: "Что заказываем",
    nameLabel: "Как вас зовут",
    namePlaceholder: "Имя, которое назовёте на выдаче",
    phoneLabel: "Телефон для перезвона",
    dateLabel: "Когда забираете",
    dateOptionalLabel: "дата необязательна",
    timeLabel: "Во сколько заберёте",
    timeOptionalLabel: "время необязательно",
    messageLabel: "Детали заказа",
    messengerLabel: "Куда отправить заявку",
    messengerHint: "можно и просто позвонить",
    submitNote:
      "Нажимая кнопку, вы открываете чат пекарни с уже готовым текстом заявки",
    windowLabel: "Отвечает та смена, которая будет печь ваш заказ: с 08:00 и до закрытия витрины",
    callInsteadLabel: "или сразу позвоните",
    errorName: "Представьтесь — как к вам обращаться",
    errorPhone: "Наберите номер полностью: +375 (XX) XXX-XX-XX",
    errorDate: "Выберите дату выдачи: её держат до созвона",
    errorDatePast: "Эта дата уже прошла — выберите будущую",
    errorPortions: "Укажите от 1 до 200 порций — больше соберём только под заказ",
    sentTitle: "Заявка собрана",
    sentText:
      "Откройте чат — текст заявки уже подставлен, останется нажать «Отправить». Пекарь или кондитер подтвердит дату выдачи и пересчитает всё по вашему количеству.",
    sentNote:
      "На сервер ничего не уходит: заявка живёт в вашем чате. Мессенджер не открылся? Скопируйте текст и пришлите его как удобно, либо позвоните — трубку поднимут.",
    sentCallLabel: "Позвонить сейчас",
    sentAgainLabel: "Отправить ещё одну",
    sentCloseLabel: "Закрыть",
    sentScenarioLabel: "Что заказываем",
    sentDateLabel: "Дата выдачи",
    sentTimeLabel: "Время выдачи",
    sentNameLabel: "Имя",
    sentPhoneLabel: "Телефон",
    sentPortionsLabel: "Объём",
    sentMessageLabel: "Детали",
    sentWhereLabel: "Куда отправляем",
    sentMessengerLabel: "Отправить заявку в мессенджер",
    sentMessengerHint:
      "Кнопка ведёт в чат с готовым текстом — перепечатывать ничего не нужно. Текст ниже можно скопировать и отправить любым способом.",
    sentTelegramLabel: "Открыть в Telegram",
    sentViberLabel: "Открыть в Viber",
    sentTextLabel: "Текст заявки",
    sentCopyLabel: "Скопировать текст заявки",
    sentCopiedLabel: "Текст скопирован",
    sentCopyErrorLabel: "Скопировать не удалось",
    sentChecklistLabel: "Что уточним по заявке",
    closeLabel: "Закрыть форму заявки",
  },
} as const;

/**
 * География пекарни: куда приезжают за выпечкой. Список держим в данных, чтобы
 * FAQ, JSON-LD `areaServed` и тексты экранов не заводили собственных перечней
 * населённых пунктов (единственный источник истины — этот файл).
 */
export const AREA_SERVED: string[] = [
  "аг. Долгиново",
  "Вилейский район",
  "Вилейка",
  "Мядель",
  "Будслав",
  "Кривичи",
  "Минская область",
  "Логойск",
  "Плещеницы",
  "Логойский район",
  "трасса Р58",
];

/**
 * Частые вопросы о пекарне. Ответы сверены с `BAKERY.seasons`, `MORNING_TIMELINE`
 * и `SECTION_COPY.location`: хлеб — вт, ср, пт, сб, вс к 08:00, дневная выпечка
 * закончена к 10:00 (вечернего захода в печь нет), торты — от суток, в праздники
 * за 2–3 дня. Компонент FAQ только рисует эти пары «вопрос — ответ».
 */
export const FAQ: ReadonlyArray<{ q: string; a: string }> = [
  {
    q: "По каким дням выпекают свежий хлеб?",
    a: "Во вторник, среду, пятницу, субботу и воскресенье — к 08:00 утра. В понедельник и четверг печём сдобу и торты.",
  },
  {
    q: "Бывает ли вечерняя выпечка хлеба?",
    a: "Нет. Дневная выпечка завершается к 10:00, вечернего захода в печь нет.",
  },
  {
    q: "За сколько дней нужно заказывать торт или каравай?",
    a: "Минимум за сутки. В праздники — за 2–3 дня.",
  },
  {
    q: "Где находится пекарня и есть ли подъезд?",
    a: "Аг. Долгиново, ул. Советская, 2А — у дороги. Удобный подъезд для авто и подход для пешеходов, парковка рядом.",
  },
];

/** Ссылки только на текстовые материалы СМИ (type === "article") из `PRESS_ITEMS`. */
export const MEDIA_ARTICLES: string[] = PRESS_ITEMS.filter(
  (item) => item.type === "article" && item.url,
).map((item) => item.url);

/** Все внешние ссылки публикаций о пекарне — статьи, сюжеты и видео. */
export const MEDIA_ALL_URLS: string[] = PRESS_ITEMS.filter((item) => item.url).map(
  (item) => item.url,
);







