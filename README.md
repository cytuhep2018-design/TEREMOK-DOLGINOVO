This is a [Next.js](https://nextjs.org) project bootstrapped with [`create-next-app`](https://nextjs.org/docs/app/api-reference/cli/create-next-app).

## Что это

Имиджевый сайт-визитка ремесленной пекарни и кондитерской «ТЕРЕМОК» в агрогородке
Долгиново (Вилейский район, Минская область). Никакой коммерции: ни цен, ни корзины,
ни каталога — только образ утренней пекарни, ассортимент, график работы, координаты и
заявка на торты, караваи и партии выпечки.

Порядок экранов: витрина (`Hero`) → ремесло (`Craft`) → ассортимент (`Assortment`) →
утро пекарни (`MorningTimeline`) → кадры (`Gallery`) → как добраться (`Location`) →
контакты (`Footer`).

Весь контент, телефоны, часы и тексты формы заявки лежат в `src/data/teremok.ts`,
архитектура и правила — в [ARCHITECTURE.md](ARCHITECTURE.md). Фотографии только
локальные: `public/images/bakery/` — 159 кадров галереи (`cakes-*` — 134,
`pastry-*` — 15, `bread-*` — 8, `hero-*` — 2) и `public/images/CENTR/` — 2 снимка
фасада. Внешних CDN-картинок в проекте нет.

## Что внутри

1. **Галерея** — Bento-мозаика с фильтром по группам кадров и Лайтбокс (`←`/`→`/`Esc`,
   зум-морфинг из плитки).
2. **Форма заявки** — модалка с 4 сценариями, телефонными каналами и формой
   (`OrderModal`, контекст `OrderContext`).
3. **Живой статус пекарни** — «открыто/закрыто» и часы по минскому времени
   (`useNowStatus` + `Europe/Minsk`), сезонные расписания (летний/зимний).
4. **Карта и маршруты** — блок «Как добраться» с GPS-координатами и ссылкой на маршрут.
5. **Анимации** — Framer Motion (появления, морфинг пилюль, параллакс), Lenis
   (плавный скролл), кастомный курсор, бегущие строки, зерно поверх страницы.
6. **SEO** — метаданные, `sitemap.xml`, `robots.txt`, JSON-LD `Bakery` (Единый реестр
   ОГРНИП) в `src/app/layout.tsx`.

## Getting Started

First, run the development server:

```bash
npm run dev
# or
yarn dev
# or
pnpm dev
# or
bun dev
```

Open [http://localhost:3000](http://localhost:3000) with your browser to see the result.

You can start editing the page by modifying `app/page.tsx`. The page auto-updates as you edit the file.

This project uses [`next/font`](https://nextjs.org/docs/app/building-your-application/optimizing/fonts) to automatically optimize and load [Geist](https://vercel.com/font), a new font family for Vercel.

## Learn More

To learn more about Next.js, take a look at the following resources:

- [Next.js Documentation](https://nextjs.org/docs) - learn about Next.js features and API.
- [Learn Next.js](https://nextjs.org/learn) - an interactive Next.js tutorial.

You can check out [the Next.js GitHub repository](https://github.com/vercel/next.js) - your feedback and contributions are welcome!

## Публикация на GitHub Pages (включена)

> **Статус:** сайт опубликован на <https://cytuhep2018-design.github.io/TEREMOK-DOLGINOVO/>.
> Автодеплой по пушам в `main` работает, плюс публикацию можно запустить вручную
> (Actions → Deploy TЕРЕМОК to GitHub Pages → Run workflow). В `next.config.ts`
> включены `output: "export"` и `basePath: BASE_PATH`, в `src/lib/base-path.ts` стоит
> `BASE_PATH = "/TEREMOK-DOLGINOVO"`, поэтому `npm run build` пишет готовый сайт в `out/`,
> а `npm run dev` открывает его на **http://localhost:3000/TEREMOK-DOLGINOVO/**.
>
> Снова выключить (локальная разработка): `BASE_PATH = ""` → закомментировать
> `output`/`basePath` и `import BASE_PATH` в `next.config.ts` → вернуть
> `cacheComponents`/`partialPrefetching`, `'use cache'` + `cacheLife("max")` в
> `page.tsx`/`layout.tsx` и `force-static` в `robots.ts`/`sitemap.ts` → убрать
> `push: branches: [main]` из `.github/workflows/deploy.yml`.

Исторически сайт публиковался по адресу <https://cytuhep2018-design.github.io/TEREMOK-DOLGINOVO/>
и собирался в статический экспорт: `next.config.ts` содержал `output: "export"`,
`basePath` и `images: { unoptimized: true }`, поэтому `npm run build`
писал готовый сайт в папку `out/`, а не запускал Node-сервер.

Префикс базового пути для картинок и метаданных задаёт `src/lib/base-path.ts`:
`BASE_PATH`, `SITE_URL`, `withBasePath()` (локальные пути из `public/`) и `absoluteUrl()`
(OG-превью, canonical, JSON-LD). `next/image` при `unoptimized` сам basePath не подставляет,
поэтому все ссылки на `public/images/...` и `public/textures/grain.svg` идут через хелпер.

Push в `main` запускает `.github/workflows/deploy.yml`: `npm ci` → `npm run build` →
публикация `out/` через `actions/upload-pages-artifact@v3` и `actions/deploy-pages@v4`.
В настройках репозитория **Pages → Build and deployment → Source: GitHub Actions**.

Проверить результат локально:

```bash
npm run build
node scripts/verify-base-paths.mjs   # все пути к картинкам обязаны быть с префиксом
npx http-server out -p 8080
# затем открыть http://localhost:8080/TEREMOK-DOLGINOVO/
```

## Notes

- The default starter `app/page.tsx` has been replaced with the bakery landing page.
- Styles use Tailwind CSS v4 with a custom `@theme` block in `app/globals.css`.
- Animations are powered by Framer Motion.

## Архитектура и правила

Полное описание того, из чего состоит страница, какие компоненты за что отвечают,
как устроены состояние, фотографии, публикация на GitHub Pages и порядок добавления
нового экрана — в файле **[ARCHITECTURE.md](ARCHITECTURE.md)**.
