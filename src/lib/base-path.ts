/**
 * Базовый путь сайта (нужен только при публикации в подпапке домена).
 *
 * СЕЙЧАС СТОИТ "/TEREMOK-DOLGINOVO" — сайт опубликован на
 * https://cytuhep2018-design.github.io/TEREMOK-DOLGINOVO/, поэтому в
 * next.config.ts включены output: "export" и basePath: BASE_PATH, а npm run build
 * пишет готовый статический сайт в out/.
 *
 * Чтобы снова уйти в локальный dev-режим (чистый http://localhost:3000/),
 * достаточно обнулить BASE_PATH, закомментировать output/basePath (и импорт)
 * в next.config.ts, вернуть cacheComponents/partialPrefetching, вернуть
 * "use cache" + cacheLife в page.tsx и layout.tsx и убрать force-static из
 * robots.ts/sitemap.ts (пошагово — ARCHITECTURE.md, раздел 2).
 *
 * Почему хелперы нужны вообще, даже когда BASE_PATH пустой:
 *  • next/link и next/font basePath подставляют сами;
 *  • next/image с images.unoptimized: true отдаёт src «как есть» — basePath
 *    НЕ добавляется (см. generateImgAttrs в next/dist/shared/lib/get-img-props.js);
 *  • metadata (OG-картинки, иконки) резолвится только относительно metadataBase
 *    и про basePath ничего не знает.
 * Поэтому пути к файлам из public/ и абсолютные URL для метаданных собираются
 * через withBasePath()/absoluteUrl(), а не хардкодом в компонентах — при
 * возврате публикации префикс появится сам, по всей сборке сразу.
 */
// Тип — string, а не литерал: сравнение `BASE_PATH === ""` в SITE_URL ниже и
// переключение режима («» ↔ «/TEREMOK-DOLGINOVO») не должны ломать сборку типов.
export const BASE_PATH: string = "/TEREMOK-DOLGINOVO";

/**
 * Публичный адрес сайта: используется для metadataBase, OG/Twitter-превью,
 * sitemap.xml, robots.txt и JSON-LD. Локально это dev-сервер; при публикации
 * адрес берётся из BASE_PATH, а для своего домена (teremok-dolginovo.by)
 * достаточно задать NEXT_PUBLIC_SITE_URL — код менять не придётся.
 */
export const SITE_URL =
  process.env.NEXT_PUBLIC_SITE_URL?.trim() ||
  (BASE_PATH === ""
    ? "http://localhost:3000"
    : `https://cytuhep2018-design.github.io${BASE_PATH}`);

/**
 * Локальный путь из public/ → путь с префиксом базового пути.
 * Ничего не трогает, если это внешний URL (внешний CDN), data:/blob:-схема,
 * относительная ссылка или якорь, а также если префикс уже на месте.
 */
export function withBasePath(path: string): string {
  if (!path.startsWith("/")) return path;
  if (path.startsWith("//")) return path;
  if (path === BASE_PATH || path.startsWith(`${BASE_PATH}/`)) return path;
  return `${BASE_PATH}${path}`;
}

/** Снимает префикс базового пути (для служебных ключей и разбора путей). */
export function withoutBasePath(path: string): string {
  if (path.startsWith(`${BASE_PATH}/`)) return path.slice(BASE_PATH.length);
  if (path === BASE_PATH) return "/";
  return path;
}

/**
 * Абсолютный URL для metadata, JSON-LD и OG-превью: локальный путь из public/
 * превращается в полный адрес опубликованного сайта, внешний URL (Unsplash)
 * возвращается без изменений.
 */
export function absoluteUrl(path: string): string {
  if (/^[a-z][a-z\d+\-.]*:/i.test(path)) return path;
  return new URL(withBasePath(path), `${SITE_URL}/`).toString();
}
