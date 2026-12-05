import type { MetadataRoute } from "next";
import { SITE_URL } from "@/lib/base-path";

/**
 * sitemap.ts — тоже metadata route handler: `export const dynamic =
 * "force-static"` обязателен на output: "export" (публикация на Pages, текущий
 * режим) и убирается при возврате в локальный dev-режим — подробности в
 * src/app/robots.ts.
 */
export const dynamic = "force-static";

/** Одностраничник: в индекс отдаётся только корень с якорями экранов. */
export default function sitemap(): MetadataRoute.Sitemap {
  return [
    {
      url: `${SITE_URL}/`,
      changeFrequency: "weekly",
      priority: 1,
    },
  ];
}
