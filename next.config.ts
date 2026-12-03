import type { NextConfig } from "next";
// import { BASE_PATH } from "./src/lib/base-path"; // понадобится при возврате публикации

const nextConfig: NextConfig = {
  cacheComponents: true,
  partialPrefetching: true,
  // ЛОКАЛЬНЫЙ РЕЖИМ (сайт временно снят с GitHub Pages): output: "export" и
  // basePath убраны, поэтому dev-сервер снова отдаёт чистый
  // http://localhost:3000/ (без /TEREMOK-DOLGINOVO), а next build пишет
  // обычный продакшн-бандл в .next, а не статический набор файлов в out/.
  //
  // Как вернуть публикацию на GitHub Pages (3 правки, код трогать не нужно):
  //   1) BASE_PATH = "/TEREMOK-DOLGINOVO" в src/lib/base-path.ts;
  //   2) раскомментировать две строки ниже;
  //   3) вернуть import BASE_PATH выше и триггер push в .github/workflows/deploy.yml.
  // На output: "export" cacheComponents и partialPrefetching приходится
  // выключать: Next 16.4.6 не собирает их в режиме экспорта («Invariant: PPR
  // cannot be enabled in export mode»), а dynamic = "force-static" для robots.ts
  // и sitemap.ts на cacheComponents запрещён как route segment config.
  // output: "export",
  // basePath: BASE_PATH,
  // В dev-режиме Next.js 16 по умолчанию блокирует кросс-ориджин запросы к
  // служебным ресурсам /_next/* и /__nextjs_* (в консоли: «Blocked cross-origin
  // request to Next.js dev resource», ответ 403). Сопоставляется только hostname
  // из заголовка Origin, а для no-cors загрузок — из Referer: схема, порт, путь и
  // query игнорируются, поэтому записи пишутся без «http://» и без порта.
  // Маска: «*» заменяет ровно одну метку имени (для IPv4 — один октет), «**» —
  // одну и более, но только в начале. Partial-виды («192.168.*.5») не работают.
  // Без этих записей сайт с другого ПК или телефона в локальной сети открывается,
  // но падает на чанках, HMR-сокете и RSC-запросах: живёт только на самой машине.
  // Запускать нужно с «-H 0.0.0.0» (npm run dev:lan), иначе сервер слушает только
  // localhost и извне до него вообще не достучаться.
  allowedDevOrigins: [
    "192.168.1.*", // основная сеть 192.168.1.0/24 (этот сервер — 192.168.1.222)
    "192.168.0.*", // альтернативная подсеть 192.168.0.0/24
    "10.0.0.*", // подсеть 10.0.0.0/24 (роутеры, точки доступа, раздача с телефона)
    "localhost", // разрешён и по умолчанию, но фиксируем явно
  ],
  images: {
    // Отключаем серверную оптимизацию Next (sharp + кэш /_next/image):
    // сжатые .jpg уже готовы к вебу (см. public/images/), а такой режим
    // гарантирует одинаковую отдачу локальных фото на любой машине — и в
    // локальной сети, и при статическом хостинге (GitHub Pages), где нет
    // image-оптимизатора.
    // Для локальной сети это дополнительно снимает ошибки вида
    // GET /_next/image?url=%2Fimages%2F… — фото идут напрямую как статика,
    // поэтому на клиенте не нужен ни sharp, ни доступ к кэшу оптимизатора.
    unoptimized: true,
    // Внешних картинок на сайте нет: все кадры пекарни лежат в public/images/
    // (bakery/ и CENTR/), поэтому remotePatterns не нужен — любая чужая ссылка
    // на CDN здесь считается ошибкой данных, а не MissingLayout / 404 в проде.
    formats: ["image/avif", "image/webp"],
  },
  turbopack: {
    rules: {
      "*.css": {
        loaders: ["@tailwindcss/turbopack"],
        as: "*.css",
      },
    },
  },
};

export default nextConfig;
