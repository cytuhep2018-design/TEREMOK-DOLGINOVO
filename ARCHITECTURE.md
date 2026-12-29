# ТЕРЕМОК — архитектура сайта пекарни и кондитерской

**Концепция.** Флагманский анимационный сайт-визитка ремесленной пекарни и
кондитерской «ТЕРЕМОК» в агрогородке Долгиново. Никакой коммерции: ни цен, ни
корзины, ни каталога. Один экран-конвейер (витрина → ремесло → ассортимент →
утро пекарни → кадры → публикации о пекарне → как добраться → подвал), координаты
и четыре сценария заявки. Каждая секция — кинематографичная сцена с инерционным
скроллом. Никаких «миров», бара-клуба, продуктового магазина, стройтоваров и
банкетного зала: только хлеб, закваска, сдоба, пироги и торты на заказ.

**Стек (зафиксированные версии):**

| Пакет | Версия | Назначение |
|---|---|---|
| `next` | 16.4.6 | App Router, `next/font`, метаданные, JSON-LD |
| `react` / `react-dom` | 19.x | клиентские компоненты в секциях |
| `typescript` | 5.x | `strict`, без `any` |
| `tailwindcss` | 4.3.5 | дизайн-токены через `@theme` в CSS (без `tailwind.config.js`) |
| `framer-motion` | 14.14.0 | `useScroll`, `useTransform`, `useSpring`, `layoutId`, `AnimatePresence` |
| `lenis` | 1.3.30 | плавный инерционный скролл |
| `lucide-react` | 1.85.0 | иконография — только «хлебный» набор, реестр в `src/lib/icons.ts` |

**Реальные реквизиты пекарни (единственный источник — `src/data/teremok.ts` → `BAKERY`):**

| Поле | Значение |
|---|---|
| Название и профиль | «ТЕРЕМОК» — пекарня и кондитерская (`name`, `kind`) |
| Юридическое лицо | ООО «ГРЕС-плюс» |
| Юридический адрес | Республика Беларусь, 220036, г. Минск |
| Фактический адрес | 222424, Республика Беларусь, Минская область, Вилейский район, аг. Долгиново, ул. Советская, 2А |
| Короткий адрес | аг. Долгиново, ул. Советская, 2А |
| GPS-координаты | `54.645719, 27.477832` (`geo.value` — одной строкой, для копирования) |
| Plus Code | `JFWG+5X Долгиново` |
| Часовой пояс | `Europe/Minsk` (UTC+3) — расчёт статуса «Открыто сейчас» |
| Маршрут (Яндекс Карты) | https://yandex.by/maps/-/CXsp5QPR |
| Маршрут (Google Maps) | https://maps.app.goo.gl/7DTVE7mkm6BFK4nk9 |
| Телефон пекарни (`main`) | +375 (1771) 2-19-65 — наличие выпечки, ассортимент и график |
| Телефон заказов (`order`) | +375 (29) 608-82-82 — торты и караваи на заказ, партии выпечки |
| График работы | Пн–Пт 07:00–19:00 · Сб 07:00–17:00 · Вс 08:00–15:00 |
| Домен для метаданных и JSON-LD | `siteUrl` = https://teremok-dolginovo.by |

> Примечание: в задании номер `+375 (29) 608-82-82` упоминался и как «телефон
> бара». Сайт играет в пекарню, поэтому номер лежит в канале `order` — приём
> заказов на торты, караваи и партии выпечки. Замена на другой номер — правка
> одного объекта `BAKERY.phones` в `src/data/teremok.ts`.

---

## 0. Принципы, на которых держится архитектура

1. **Данные отдельно от JSX.** Ни одной текстовой константы внутри компонентов: контент,
   телефоны, часы, фотографии, реплики кнопок и тексты формы заявки — из
   `src/data/teremok.ts` (`BAKERY`, `CRAFT_PILLARS`, `CATEGORIES`, `MORNING_TIMELINE`,
   `GALLERY_IMAGES`, `ORDER_OPTIONS`, `SECTION_COPY`). Палитра одна и живёт CSS-переменными
   `--wm-*` в `:root` (`src/app/globals.css`), поэтому ребрендинг — правка токенов,
   а не стилей компонентов.
2. **Анимация = скролл-привязка, а не таймеры.** Все параллаксы строятся на `useScroll({ target })`
   + `useTransform`, значения завязаны на `useSpring` — так анимация остаётся прерываемой и
   не «дёргается» при реверс-скролле.
3. **Один `layoutId` на один морфинг.** Пилюля активной ссылки шапки (`header-nav-active`),
   вкладки сценариев заявки (`order-scenario-pill`), фильтр галереи (`gallery-filter-pill`)
   и обложка открытого кадра (`gallery-<id>`) используют разные `layoutId`, чтобы
   Framer Motion не путал общие элементы.
4. **Degraded motion.** Всё, что движется, оборачивается в `useReducedMotion()`-гейт: при
   `prefers-reduced-motion` остаются только кросс-фейды opacity без трансформаций.
5. **Доступность.** `aria-label` на всех иконочных кнопках, focus-trap + `Esc` в форме заявки,
   клавиатурная навигация `←/→` и `Esc` в Лайтбоксе, `aria-current` у активного экрана шапки,
   `focus-visible`-обводки из токенов.
6. **Производительность.** Фото — только локальные снимки из `public/images/bakery/` и
   `public/images/CENTR/`: внешних CDN (Unsplash и прочих) в проекте нет. Интринсик-размеры
   `width`/`height` лежат в данных, поэтому первый кадр получает `priority`, остальные —
   ленивую загрузку, а сдвигов layout (CLS) нет; тяжёлые слои (3D-tilt, blur) отключены
   на мобильных.
 7. **Часы — вне клиентского рендера.** Next 16 признаёт нестабильным значением
    `new Date()` / `Date.now()`, прочитанные во время prerender клиентского компонента.
    Всё, что связано со временем, живёт по двум схемам: клиентские часы (`useNowStatus`)
    читаются через `useSyncExternalStore` с серверным снапшотом `null`, а «статическое»
    время (год копирайта, месяц в JSON-LD) считает Server Component и отдаёт в клиент
    пропсом (`src/app/page.tsx` → `Footer`, `src/app/layout.tsx`). Сейчас включён
    `output: "export"` (публикация на Pages), поэтому `'use cache'` + `cacheLife("max")`
    из этих функций убраны — `cacheComponents` несовместим с экспортом, см. раздел
    «2. Публикация на GitHub Pages». При возврате в локальный dev-режим директивы
    возвращают вместе с `cacheComponents: true`.
 8. **Иконка — статический тег.** Имя иконки из данных рендерит примитив
    `<Icon name={…} />` (`src/components/ui/Icon.tsx`), поэтому JSX-тег постоянен.
    `getIcon()` из `src/lib/icons.ts` остаётся для НЕ-JSX мест: переменная-компонент,
    собранная прямо в рендере, нарушает правило `react-hooks/static-components`.



---

## 1. Структура проекта

```
e:\VS CODE\PORTAL HTML XLEB\
├─ ARCHITECTURE.md                  этот документ
├─ package.json  name: "teremok"
├─ next.config.ts                   публикация на Pages: output: "export" + basePath: BASE_PATH,
│                                   images.unoptimized (свои jpg, оптимизатор не нужен),
│                                   allowedDevOrigins (cacheComponents выключен ради экспорта)
├─ .github/workflows/deploy.yml     деплой на Pages: push в main + ручной запуск (артефакт out/)
├─ tsconfig.json  eslint.config.mjs  postcss.config.mjs  next-env.d.ts  .gitignore
├─ public/
│  ├─ textures/grain.svg            плёночное зерно для overlay-слоя
│  ├─ images/bakery/*.jpg           159 реальных кадров пекарни: торты (134), сдоба (15),
│                                   хлеб (8), витрина и вход (2) — они же группы ленты галереи
│  └─ images/CENTR/facade-*.jpg     2 реальных снимка фасада на улице Советской
│                                   (иконка сайта — src/app/icon.svg: марка «Т»-терем-окно)
└─ src/
   ├─ app/
   │  ├─ layout.tsx                 шрифты, метаданные, JSON-LD Bakery, <LenisProvider>,
   │  │                             <OrderProvider>, <ScrollProgress/>, <NoiseOverlay/>, <CursorGlow/>
   │  ├─ page.tsx                   конвейер экранов: Hero → Craft → Assortment →
   │  │                             MorningTimeline → Gallery → PressSection → Location → Footer;
   │  │                             <main max-w-full overflow-x-clip> — защита от вылезания на 320px
   │  ├─ globals.css                Tailwind v4 `@theme`, одна бренд-палитра в `:root`,
   │  │                             keyframes, utilities (`.num`, стекло, focus-обводки)
   │  └─ sitemap.ts  robots.ts  icon.svg
   ├─ types/teremok.ts              доменные типы: IconName, CategoryId, OrderScenario, Photo,
   │                                Fact, Feature, CraftPillar, ProductCategory, MorningStep,
   │                                Schedule(+Entry), PhoneChannel, GeoPoint, RouteLink,
   │                                BakeryInfo, MessengerContact, OrderOption, GalleryImage(+Group), GalleryFilter,
   │                                NavItem
   ├─ data/teremok.ts               РЕАЛЬНЫЕ реквизиты `BAKERY` (телефоны + `messengers` заявки) + `CRAFT_PILLARS`/`CRAFT_FEATURES`
   │                                + 4 `CATEGORIES` + 8 шагов `MORNING_TIMELINE` + `GALLERY_IMAGES`
   │                                + `ORDER_OPTIONS` (4 сценария) + `NAV_SECTIONS` + `SECTION_COPY`
   ├─ lib/
   │  ├─ base-path.ts               BASE_PATH (/TEREMOK-DOLGINOVO), SITE_URL, withBasePath(), absoluteUrl()
   │  ├─ jsonld.ts                  JSON-LD `Bakery`: адрес, geo, телефоны, часы, маршруты, offers
   │  ├─ order-message.ts           текст заявки + ссылки `t.me/…?text=` и `viber://forward?text=` +
   │  │                             открытие чата в том же тапе (борется с попапами)
   │  ├─ icons.ts                   `ICONS: Record<IconName, LucideIcon>` — только «хлебный» набор
   │  ├─ utils.ts                   cn(), toPhoneHref(), pickPhone(), pad2(), clamp(), splitSentences(),
   │  │                             pluralizeRu(), hoursText(), dayBar(), toPercent(), timeToMinutes(),
   │  │                             todayIso(), formatDateRu(), controller Lenis (register/get)
   │  └─ hooks/
   │     ├─ useActiveSection.ts     IntersectionObserver → активный якорь для шапки
   │     ├─ useNowStatus.ts         «Открыто сейчас» по Europe/Minsk через useSyncExternalStore
   │     │                          (серверный снапшот null — нет расхождения HTML при гидрации)
   │     ├─ useTodayIso.ts          минимальная дата выдачи — тоже внешний стор, null на сервере
   │     ├─ useCopyToClipboard.ts   копирование GPS и Plus Code, fallback на execCommand
   │     ├─ useCountUp.ts           счётчики фактов (rAF + spring, старт по inView)
   │     ├─ useMouseParallax.ts     нормализованные -1…1 координаты курсора (desktop)
   │     └─ useLockBodyScroll.ts    стоп Lenis + html overflow при открытых оверлеях
   └─ components/
      ├─ layout/
      │  ├─ Header.tsx              fixed, blur по скроллу, активный экран, телефон, CTA заявки
      │  ├─ MobileNav.tsx           полноэкранное меню: экраны, статус, телефоны, кнопка заявки
      │  ├─ ScrollProgress.tsx      тонкая полоса прогресса прокрутки
      │  ├─ NoiseOverlay.tsx        grain + vignette + световые пятна (fixed, pointer-events-none)
      │  ├─ CursorGlow.tsx          курсор-подсветка (desktop, off при reduced-motion)
      │  └─ Footer.tsx              id="contacts": юридическая строка, якоря, телефоны, автор сайта
      ├─ motion/
      │  ├─ LenisProvider.tsx       Lenis + rAF + единый API прокрутки useScrollTo()
      │  ├─ SplitText.tsx           посимвольный кинетический заголовок (blur→резкость, clip-mask)
      │  ├─ LineMaskText.tsx        построчное проявление текста из-под маски
      │  ├─ Reveal.tsx              whileInView-проявление с направлением и стаггером
      │  ├─ Parallax.tsx            y/scale/opacity-слой по useScroll + useSpring
      │  ├─ TiltCard.tsx            3D-наклон по курсору + блик + preserve-3d слои
      │  ├─ MagneticButton.tsx      магнитное притяжение кнопки
      │  ├─ MorphTabs.tsx           вкладки с морфингом пилюли (layoutId)
      │  ├─ Marquee.tsx             бесконечная бегущая строка ключевых слов
      │  └─ Counter.tsx             живой счётчик факта
      ├─ sections/
      │  ├─ Hero.tsx                ЭКРАН 1 — параллакс витрины, статус, счётчики, бегущая строка
      │  ├─ Craft.tsx               ЭКРАН 2 — липкая колонка, три столпа ремесла, четыре тезиса
      │  ├─ Assortment.tsx          ЭКРАН 3 — четыре категории с 3D-наклоном и кнопкой заявки
      │  ├─ MorningTimeline.tsx     ЭКРАН 4 — восемь шагов утра с живой отметкой «сейчас»
      │  ├─ Gallery.tsx             ЭКРАН 5 — bento-сетка кадров с фильтром и shared-layout
      │  ├─ PressSection.tsx        ЭКРАН 6 — `PRESS_ITEMS`: СМИ, телеканалы и видеообзоры (цель click_press)
      │  ├─ Location.tsx            ЭКРАН 7 — адрес, GPS, маршруты, график-полосы, телефоны, заявка
      │  ├─ Lightbox.tsx            полноэкранный просмотр кадра (shared layout с миниатюрой)
      │  ├─ GeoCopy.tsx             строка координат/Plus Code с копированием в один тап
      │  └─ OrderModal.tsx          модалка заявки (торт, каравай, партия, вопрос) + OrderProvider:
      │                             текст заявки → Telegram / Viber, копирование и звонок как запасные выходы
      └─ ui/
         Button.tsx  Badge.tsx  SectionHeading.tsx  Kicker.tsx  BrandMark.tsx
         PhoneLink.tsx  StatusNowOpen.tsx  GlassPanel.tsx  Icon.tsx
```

### 1.1 Кто за что отвечает

| Слой | Правило |
|---|---|
| `app/` | Только сборка страницы, метаданные, шрифты. Никакой анимации и вёрстки секций. |
| `data/` | Единственный источник контента и палитры. Типы гарантируют полноту категорий, сценариев заявки и кадров. |
| `motion/` | Переиспользуемые анимационные примитивы, про тематику «Теремка» не знают. |
| `sections/` | Композиция примитивов + контент из данных. Каждая секция — клиентский компонент. |
| `ui/` | Презентабельные примитивы без анимации (кнопка, бейдж, заголовок секции). |
| `lib/` | Чистые функции и хуки, без JSX. |

### 1.2 Поток состояния между экранами

```
LenisProvider (rAF + useScrollTo/scrollToTop) ← Header, MobileNav и Footer катят к якорям
   ↑ скролл                                     ↓ клик
useActiveSection(SPY_SECTION_IDS) → подсветка пункта шапки (пилюля layoutId="header-nav-active")
OrderProvider (isOpen + scenario) → Hero, Assortment, Location и Footer зовут open(scenario)
Gallery (filter + activeId)       → Lightbox через shared layoutId="gallery-<id>"
MorningTimeline, Location, Footer ← часы внешнего стора useNowStatus, а не new Date() в рендере
OrderModal (минимум даты выдачи)  ← useTodayIso: то же чтение только после монтирования
```

Общий стор намеренно минимален: два React-контекста (прокрутка и заявка) + локальный
`useState` в секциях. Redux/Zustand не нужны — «глобальных» фактов два: куда прокручивать
страницу и какая заявка сейчас открыта.

### 1.3 Команды

```bash
npm run dev          # http://localhost:3000/TEREMOK-DOLGINOVO (basePath активен и в dev)
npm run build        # продуктовая сборка — гейт каждого этапа (пишет out/)
npx tsc --noEmit     # быстрая проверка типов перед сборкой
npx eslint src       # линтер: ошибок и предупреждений быть не должно
npx http-server out -p 8080   # проверить уже собранный экспорт (next start на экспорте недоступен)
```

## Порядок экранов (снизу вверх)

1. `Footer` — подвал: юридическая строка, якоря, телефоны и подпись автора сайта
   («Разработка и создание сайта — Alex Eroschuk»). Адрес, GPS и графики он не повторяет.
2. `Location` — «Как добраться» (06): адрес, GPS/Plus Code с копированием, ссылки на
   маршруты, график-полосы с переключателем сезонов и телефоны — один финальный блок.
3. `PressSection` — «О нас пишут и снимают» (05): карточки `PRESS_ITEMS` со ссылками
   на СМИ и видео; клик шлёт цель Метрики `click_press`.
4. `Gallery` — Bento-мозаика + Лайтбокс: кадры по группам (`cakes`, `bread`, `pastry`,
   `hero`) и хроника 2021–2026, фильтр по группам и годам, `/ ← → Esc` в лайтбоксе.
5. `MorningTimeline` — расписание «Утро пекарни»: часы + сезонные переключатели.
6. `Assortment` — 4 категории ассортимента: карточки-обёртки, hover-раскрытие.
7. `Craft` — «Философия и ремесло»: 4 столпа + бегущая строка фактов.
8. `Hero` — витрина: живой статус пекарни, hero-лента, счётчики, ticker.

## Итог: как добавить новый экран

1. Добавить тип и данные в `src/data/teremok.ts` + тип в `src/types/teremok.ts`.
2. Создать компонент в `src/components/sections/<Name>.tsx` (`motion` + `Reveal`).
3. Вставить в `src/app/page.tsx` между существующими секциями.
4. Типы — в `src/types/teremok.ts`, иконки — в реестр `src/lib/icons.ts`.


## 2. Публикация на GitHub Pages (ВКЛЮЧЕНА)

> **Статус на 2026-12-05:** публикация работает. В `next.config.ts` включены
> `output: "export"` и `basePath: BASE_PATH` (импорт `BASE_PATH` из
> `src/lib/base-path.ts`), `BASE_PATH = "/TEREMOK-DOLGINOVO"`, в workflow
> возвращён триггер `push: branches: [main]`. `npm run build` пишет готовый
> сайт в `out/`, `npm run dev` отдаёт его на **http://localhost:3000/TEREMOK-DOLGINOVO/**
> (префикс действует и в dev).
>
> **Как снова уйти в локальный режим** (5 правок, логика компонентов не меняется):
> `BASE_PATH = ""` → закомментировать `output`/`basePath` и `import BASE_PATH` →
> вернуть `cacheComponents: true` + `partialPrefetching: true` → вернуть
> `'use cache'` + `cacheLife("max")` в `buildYear()`/`buildDateAnchor()` → убрать
> `dynamic = "force-static"` из `robots.ts`/`sitemap.ts` и push-триггер из workflow.

**Адрес:** https://cytuhep2018-design.github.io/TEREMOK-DOLGINOVO/ — сайт живёт в подпапке
репозитория, поэтому весь проект собирается в статический экспорт и раздаётся как набор
файлов без Node-сервера.

| Что | Где | Зачем |
|---|---|---|
| `output: "export"` | `next.config.ts` | `next build` пишет готовый сайт в `out/` (index.html, 404.html, `_next/`, копия `public/`) |
| `basePath: BASE_PATH` | `next.config.ts` | префикс `/TEREMOK-DOLGINOVO` для всех ссылок, ассетов и `_next/` |
| `images.unoptimized: true` | `next.config.ts` | оптимизатор `next/image` требует Node-сервер;/jpeg уже сжаты → отдаём напрямую |
| `BASE_PATH` / `SITE_URL` | `src/lib/base-path.ts` | единственный источник правды о пути и адресе публикации; `next.config.ts` импортирует константу отсюда |
| `withBasePath()` | `src/lib/base-path.ts` | `next/image` с `unoptimized` НЕ добавляет basePath к `src`, поэтому путь к фото из `public/images/…` и к `public/textures/grain.svg` собирается вручную |
| `absoluteUrl()` | `src/lib/base-path.ts` | metadataBase/OG/Twitter/JSON-LD резолвятся только относительно `metadataBase` — для них нужны абсолютные URL с путём Pages |
| `dynamic = "force-static"` | `src/app/robots.ts`, `src/app/sitemap.ts` | обязателен при `output: "export"` (текущий режим): Next требует явной статичности от metadata route handlers (на `cacheComponents` этот config запрещён, поэтому экспорт и dev-режим не пересекаются) |
| `.nojekyll` не нужен | — | Pages собирается Actions-артефактом, Jekyll не участвует |

**Почему отключены `cacheComponents` и `partialPrefetching`:** в Next 16.4.6 они не
собираются в режиме экспорта («Invariant: PPR cannot be enabled in export mode»), а
`dynamic = "force-static"` на `cacheComponents` запрещён как route segment config.
Для полностью пререндеренного одностраничника это ничего не меняет.

**CI (`.github/workflows/deploy.yml`):** push в `main` (или ручной запуск) →
`actions/checkout@v4` → `actions/setup-node@v4` (Node 22, кэш npm) → `npm ci` →
`npm run build` → `actions/configure-pages@v5` → `actions/upload-pages-artifact@v3`
(папка `out/`) → job `deploy` c `actions/deploy-pages@v4`. В настройках репозитория
Pages → Source должен быть выбран **GitHub Actions**.

**Свой домен вместо Pages:** задать `NEXT_PUBLIC_SITE_URL` (например
`https://teremok-dolginovo.by`) в шаге сборки workflow — `SITE_URL` подхватит его,
и metadata/OG/sitemap/robots уедут на новый адрес без правок кода. `BASE_PATH`
при этом обнуляют в `src/lib/base-path.ts` (тогда `withBasePath()` работает как
тождественная функция).

**Проверка локально:** `npm run build`, затем раздать `out/` любым статическим
сервером с путём `/TEREMOK-DOLGINOVO` (например, `npx http-server out -p 8080`
и открыть `http://localhost:8080/TEREMOK-DOLGINOVO/`). Автоматическая проверка
префиксов — `node scripts/verify-base-paths.mjs`: она вытаскивает `BASE_PATH` из
`src/lib/base-path.ts`, собирает все пути на `images/…` и `textures/…` из `out/*.html`
и `out/*.txt` и падает, если встретился путь без префикса, ссылка на несуществующий
файл или вызов оптимизатора `/_next/image`.

<!-- APPEND-MARKER -->

