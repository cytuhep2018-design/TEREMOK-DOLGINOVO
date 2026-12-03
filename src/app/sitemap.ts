import type { MetadataRoute } from "next";
import { SITE_URL } from "@/lib/base-path";

/**
 * sitemap.ts — тоже metadata route handler: в локальном режиме он статический
 * без конфигурации. `export const dynamic = "force-static"` нужен только на
 * output: "export" (публикация на Pages) — подробности в src/app/robots.ts.
 */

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
