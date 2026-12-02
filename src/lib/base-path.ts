/**
 * Базовый путь сайта при статическом экспорте (GitHub Pages).
 *
 * Сайт публикуется по адресу https://cytuhep2018-design.github.io/TEREMOK-DOLGINOVO/,
 * поэтому вся статика лежит в подпапке репозитория, а не в корне домена.
 *
 * Почему это вообще нужно:
 *  • next/link и next/font basePath подставляют сами;
 *  • a next/image с images.unoptimized: true отдаёт src «как есть» — basePath
 *    НЕ добавляется (см. generateImgAttrs в next/dist/shared/lib/get-img-props.js);
 *  • metadata (OG-картинки, иконки) резолвится только относительно metadataBase
 *    и про basePath ничего не знает.
 * Поэтому для локальных файлов из public/ префикс добавляем вручную — через
 * withBasePath()/absoluteUrl(), а не хардкодом в компонентах.
 *
 * ЗНАЧЕНИЕ ДОЛЖНО СОВПАДАТЬ С basePath В next.config.ts — конфиг импортирует
 * константу отсюда, так что правится только это место.
 */
export const BASE_PATH = "/TEREMOK-DOLGINOVO";

/**
 * Публичный адрес опубликованного сайта: используется для metadataBase,
 * OG/Twitter-превью, sitemap.xml, robots.txt и JSON-LD. Для своего домена
 * (teremok-dolginovo.by) достаточно задать NEXT_PUBLIC_SITE_URL в CI —
 * код менять не придётся.
 */
export const SITE_URL =
  process.env.NEXT_PUBLIC_SITE_URL?.trim() ||
  `https://cytuhep2018-design.github.io${BASE_PATH}`;

/**
 * Локальный путь из public/ → путь с префиксом базового пути.
 * Ничего не трогает, если это внешний URL (Unsplash), data:/blob:-схема,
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
