import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  cacheComponents: true,
  partialPrefetching: true,
  images: {
    // Отключаем серверную оптимизацию Next (sharp + кэш /_next/image):
    // сжатые .jpg уже готовы к вебу (см. public/images/), а такой режим
    // гарантирует одинаковую отдачу локальных фото на любой машине и при
    // статическом хостинге, где нет image-оптимизатора.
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
