# ТЕРЕМОК — архитектура имиджевого сайта комплекса

**Концепция.** Флагманский анимационный сайт-визитка многопрофильного комплекса «ТЕРЕМОК».
Никакой коммерции: ни цен, ни корзины, ни каталога. Только образ, навигация по пяти «мирам»,
координаты и заявки. Каждая страница — кинематографичная сцена с инерционным скроллом.

**Стек (зафиксированные версии):**

| Пакет | Версия | Назначение |
|---|---|---|
| `next` | 16.4.6 | App Router, `next/font`, метаданные, JSON-LD |
| `react` / `react-dom` | 19.x | клиентские компоненты в секциях |
| `typescript` | 5.x | `strict`, без `any` |
| `tailwindcss` | 4.3.5 | дизайн-токены через `@theme` в CSS (без `tailwind.config.js`) |
| `framer-motion` | 14.14.0 | `useScroll`, `useTransform`, `useSpring`, `layoutId`, `AnimatePresence` |
| `lenis` | 1.3.30 | плавный инерционный скролл |
| `lucide-react` | 1.85.0 | иконография зон и контактов |

**Реальные реквизиты комплекса (единственный источник — `src/data/teremok.ts` → `COMPLEX`):**

| Поле | Значение |
|---|---|
| Название комплекса | «ТЕРЕМОК» |
| Юридическое лицо | ООО «ГРЕС-плюс» |
| Юридический адрес | Республика Беларусь, 220036, г. Минск |
| Фактический адрес | 222424, Республика Беларусь, Минская область, Вилейский район, аг. Долгиново, ул. Советская, 2А |
| GPS-координаты | `54.645719, 27.477832` (значение для копирования — одной строкой) |
| Plus Code | `JFWG+5X Долгиново` |
| Часовой пояс | `Europe/Minsk` (UTC+3) — расчёт статуса «Открыто сейчас» |
| Маршрут (Яндекс Карты) | https://yandex.by/maps/-/CXsp5QPR |
| Маршрут (Google Maps) | https://maps.app.goo.gl/7DTVE7mkm6BFK4nk9 |
| Основной / администрация | +375 (1771) 2-19-65 · +375 (1771) 3-60-00 |
| Мобильный / заказы | +375 (29) 608-82-82 |
| Бар «Теремок» (бронь столиков) | +375 (29) 352-22-35 |

> Примечание: в задании телефон бара упоминался и как `+375 (29) 352-22-35`, и как `+375 (29) 608-82-82`.
> В данные положены оба: `352-22-35` — выделенная линия бара, `608-82-82` — общий приём заказов.
> Замена на один номер — правкой одного объекта `DIRECTIONS.bar` в `src/data/teremok.ts`.

---

## 0. Принципы, на которых держится архитектура

1. **Данные отдельно от JSX.** Ни одной текстовой константы внутри компонентов: весь контент,
   палитры, телефоны, часы и фотографии — из `src/data/teremok.ts`. Дизайн-система читает
   палитру как CSS-переменные (`--wm-*`), поэтому переключение «мира» — это смена одного
   объекта в inline-стиле, а не правка стилей.
2. **Анимация = скролл-привязка, а не таймеры.** Все параллаксы строятся на `useScroll({ target })`
   + `useTransform`, значения завязаны на `useSpring` — так анимация остаётся прерываемой и
   не «дёргается» при реверс-скролле.
3. **Один `layoutId` на один морфинг.** Пилюля навигации, табы направлений и обложки галерей
   используют разные `layoutId`, чтобы Framer Motion не путал общие элементы.
4. **Degraded motion.** Всё, что движется, оборачивается в `useReducedMotion()`-гейт: при
   `prefers-reduced-motion` остаются только кросс-фейды opacity без трансформаций.
5. **Доступность.** `aria-label` на всех иконочных кнопках, focus-trap + `Esc` в модалках,
   клавиатурная навигация `←/→` в Навигаторе и Лайтбоксе, `focus-visible`-обводки из токенов.
6. **Производительность.** Фото — Unsplash CDN с фиксированными параметрами `?q=80&w=…&auto=format&fit=crop`,
   `loading="lazy"` + `decoding="async"` ниже первого экрана, размеры кадров зафиксированы
   через `aspect-ratio` (нет CLS), тяжёлые слои (3D-tilt, blur) отключены на мобильных.
 7. **Часы — вне клиентского рендера.** Next 16 на `cacheComponents` признаёт нестабильным
    значением `new Date()` / `Date.now()`, прочитанные во время prerender клиентского
    компонента. Всё, что связано со временем, живёт по двум схемам: клиентские часы
    (`useNowStatus`) читаются через `useSyncExternalStore` с серверным снапшотом `null`,
    а «статическое» время (год копирайта) считает Server Component через `'use cache'` +
    `cacheLife("max")` и отдаёт в клиент пропсом (`src/app/page.tsx` → `Footer`).
    На `output: "export"` (публикация на Pages) `'use cache'` приходится убирать —
    `cacheComponents` несовместим с экспортом, см. раздел «Публикация».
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
├─ next.config.ts                   локальный dev-режим: cacheComponents + allowedDevOrigins,
│                                   images.unoptimized, remotePatterns → images.unsplash.com
│                                   (output/basePath для GitHub Pages закомментированы)
├─ .github/workflows/deploy.yml     деплой на Pages только вручную (workflow_dispatch, out/)
├─ tsconfig.json  eslint.config.mjs  postcss.config.mjs  next-env.d.ts  .gitignore
├─ public/
│  ├─ favicon.svg  icon.svg         марка «Т» (терем-окно)
│  ├─ textures/grain.svg            плёночное зерно для overlay-слоя
│  └─ map/dolginovo-plan.svg        стилизованный план (Этап 3)
└─ src/
   ├─ app/
   │  ├─ layout.tsx                 шрифты, <LenisProvider>, метаданные, JSON-LD, <ScrollProgress/>
   │  ├─ page.tsx                   конвейер экранов: Hero → Navigator → Directions → Gallery → Location → Footer
   │  ├─ globals.css                Tailwind v4 `@theme`, 5 палитр-скоупов, keyframes, utilities
   │  └─ sitemap.ts  robots.ts  icon.svg
   ├─ types/teremok.ts              доменные типы: DirectionId, Direction, Photo, Schedule, Fact, Feature, ComplexInfo
   ├─ data/teremok.ts               РЕАЛЬНЫЕ реквизиты + 5 направлений + производные выборки
   ├─ lib/
   │  ├─ base-path.ts               BASE_PATH (/TEREMOK-DOLGINOVO), SITE_URL, withBasePath(), absoluteUrl()
   │  ├─ utils.ts                   cn(), toPhoneHref(), pad2(), clamp(), photoUrl()
   │  └─ hooks/
   │     ├─ useActiveSection.ts     IntersectionObserver → активный якорь для шапки
   │     ├─ useCopyToClipboard.ts   копирование GPS + тост, fallback на execCommand
   │     ├─ useCountUp.ts           счётчики фактов (rAF + spring, старт по inView)
   │     ├─ useMouseParallax.ts     нормализованные -1…1 координаты курсора (desktop)
   │     ├─ useLockBodyScroll.ts    стоп Lenis + html overflow при открытых оверлеях
   │     └─ useNowStatus.ts         «Открыто сейчас» по Europe/Minsk (Этап 3)
   └─ components/
      ├─ layout/
      │  ├─ Header.tsx              fixed, blur по скроллу, активный раздел, CTA «Забронировать»
      │  ├─ MobileNav.tsx           полноэкранное меню, стаггер ссылок
      │  ├─ ScrollProgress.tsx      тонкая полоса прогресса, цвет = активный мир
      │  ├─ NoiseOverlay.tsx        grain + vignette + световые пятна (fixed, pointer-events-none)
      │  ├─ CursorGlow.tsx          курсор-подсветка (desktop, off при reduced-motion)
      │  └─ Footer.tsx              контакты, юр. данные ООО «ГРЕС-плюс», копирайт
      ├─ motion/
      │  ├─ LenisProvider.tsx       Lenis + rAF, синхронизация со скроллом framer-motion
      │  ├─ WorldThemeProvider.tsx  контекст активного направления + CSS-переменные --wm-*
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
      │  ├─ Hero.tsx                ЭКРАН 1
      │  ├─ DirectionQuickDock.tsx  интерактивная панель 5 переходов в Hero
      │  ├─ Navigator.tsx           ЭКРАН 2 — полноэкранный морфинг 5 миров
      │  ├─ Directions.tsx          ЭКРАН 3 — обёртка над пятью историями
      │  ├─ DirectionStory.tsx      одна история направления (коллаж + факты + часы + галерея)
      │  ├─ Gallery.tsx             ЭКРАН 4 — Bento-галерея с фильтрацией
      │  ├─ FilterTabs.tsx          BentoGrid.tsx
      │  ├─ Location.tsx            ЭКРАН 5 — GPS, маршруты, графики, карта, связь
      │  ├─ StylizedMap.tsx  GeoCopy.tsx  ScheduleTimeline.tsx  ContactCards.tsx
      │  ├─ Lightbox.tsx            полноэкранный просмотр (shared layout с миниатюрой)
      │  └─ BookingModal.tsx        модалка заявки (4 сценария)
      └─ ui/
         Button.tsx  Badge.tsx  SectionHeading.tsx  Kicker.tsx
         PhoneLink.tsx  StatusNowOpen.tsx  GlassPanel.tsx  Icon.tsx
```

### 1.1 Кто за что отвечает

| Слой | Правило |
|---|---|
| `app/` | Только сборка страницы, метаданные, шрифты. Никакой анимации и вёрстки секций. |
| `data/` | Единственный источник контента и цветов. Типы гарантируют полноту всех 5 направлений. |
| `motion/` | Переиспользуемые анимационные примитивы, про тематику «Теремка» не знают. |
| `sections/` | Композиция примитивов + контент из данных. Каждая секция — клиентский компонент. |
| `ui/` | Презентабельные примитивы без анимации (кнопка, бейдж, заголовок секции). |
| `lib/` | Чистые функции и хуки, без JSX. |

### 1.2 Поток состояния между экранами

```
WorldThemeProvider (активный DirectionId + CSS-переменные --wm-*)
   ↑ по скроллу (SectionsSpy)            ↓ по клику
Hero.QuickDock → lenis.scrollTo("#world-bakery")
Navigator → setActiveWorld(id) → морфинг фона/акцентов + синхронизация ScrollProgress
DirectionStory(id) ← скоуп палитры через inline style={{ "--wm-accent": … }}
Gallery → Lightbox(фото, контекст направления)
Location → BookingModal(сценарий = DirectionId | "complex")
```

Общий стор намеренно минимален: один React-контекст + локальный `useState` в секциях.
Redux/Zustand не нужны — единственный «глобальный» факт это какое направление сейчас активно.

### 1.3 Команды

```bash
npm run dev          # http://localhost:3000
npm run build        # продуктовая сборка — гейт каждого этапа
npx tsc --noEmit     # быстрая проверка типов перед сборкой
```

## 2. Публикация на GitHub Pages (ВРЕМЕННО ВЫКЛЮЧЕНО)

> **Статус на 2026-12-02:** сайт снят с публикации и переделывается локально.
> В `next.config.ts` закомментированы `output: "export"` и `basePath`, в
> `src/lib/base-path.ts` стоит `BASE_PATH = ""`, поэтому dev-сервер отдаёт чистый
> **http://localhost:3000/**, `npm run build` пишет бандл в `.next` (папка `out/`
> из-под предыдущего деплоя — просто мусор), а workflow дёргается только вручную
> (`workflow_dispatch`). Вернуть публикацию — три правки, код не меняется:
> `BASE_PATH = "/TEREMOK-DOLGINOVO"` → раскомментировать `output`/`basePath`
> (и `import BASE_PATH`) → вернуть триггер `push: branches: [main]` в workflow.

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
| `dynamic = "force-static"` | `src/app/robots.ts`, `src/app/sitemap.ts` | возвращать при включении `output: "export"`: Next требует явной статичности от metadata route handlers (на `cacheComponents` этот config запрещён, поэтому экспорт и dev-режим не пересекаются) |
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
и открыть `http://localhost:8080/TEREMOK-DOLGINOVO/`). В `out/index.html` все
`src`/`href` должны быть с префиксом `/TEREMOK-DOLGINOVO`.

<!-- APPEND-MARKER -->

