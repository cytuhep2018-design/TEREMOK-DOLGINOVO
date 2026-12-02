import type { NextConfig } from "next";
import { BASE_PATH } from "./src/lib/base-path";

const nextConfig: NextConfig = {
  // Статический экспорт: next build отдаёт готовый набор файлов в папку out/
  // (index.html, 404.html, CSS/JS, копия public/), который GitHub Pages умеет
  // раздавать без Node-сервера. Серверные фичи (route handlers с Request,
  // rewrites/redirects, Server Actions, ISR, оптимизатор next/image с дефолтным
  // лоадером) в этом режиме недоступны — одностраничнику они и не нужны.
  output: "export",
  // Подпапка репозитория в URL Pages: https://cytuhep2018-design.github.io/TEREMOK-DOLGINOVO/
  // next/link и next/font префикс подставляют сами, а вот next/image (при
  // images.unoptimized) и metadata — нет: см. src/lib/base-path.ts.
  basePath: BASE_PATH,
  // ВАЖНО. cacheComponents (и зависящий от него partialPrefetching) здесь
  // выключены намеренно: в Next 16.4.6 они несовместимы со статическим
  // экспортом — сборка падает на «Invariant: PPR cannot be enabled in export
  // mode», а dynamic = "force-static", который output: export требует для
  // robots.ts и sitemap.ts, на cacheComponents объявить нельзя (несовместимый
  // route segment config).
  // Практических последствий нет: одностраничный сайт полностью пререндерится
  // на билде, а «нестабильные» значения (new Date) и так вынесены из клиентского
  // рендера — год подвала считает Server Component (см. src/app/page.tsx).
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
    // с при output: "export" она обязательна — дефолтный лоадер требует
    // Node-сервер, и Next на билде сам принудительно включает unoptimized.
    // Плюс сжатые .jpg уже готовы к вебу (см. public/images/), а такой режим
    // гарантирует одинаковую отдачу локальных фото на любой машине и при
    // статическом хостинге, где нет image-оптимизатора.
    // Для локальной сети это дополнительно снимает ошибки вида
    // GET /_next/image?url=%2Fimages%2F… — фото идут напрямую как статика,
    // поэтому на клиенте не нужен ни sharp, ни доступ к кэшу оптимизатора.
    unoptimized: true,
    // Фото направлений частично берутся из Unsplash CDN (см. src/data/teremok.ts).
    remotePatterns: [
      {
        protocol: "https",
        hostname: "images.unsplash.com",
        pathname: "/**",
      },
    ],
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
