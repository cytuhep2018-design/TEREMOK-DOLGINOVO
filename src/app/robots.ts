import type { MetadataRoute } from "next";
import { SITE_URL } from "@/lib/base-path";

/**
 * robots.ts — это metadata route handler. В локальном режиме он статический сам
 * по себе (данные берутся из констант), поэтому никакого route segment config не
 * нужно. Он понадобится, когда вернётся публикация: на output: "export" Next
 * требует явную статичность от route handlers и падает со строкой
 * «export const dynamic = "force-static"/export const revalidate not configured
 * on route "/robots.txt"» — тогда сюда возвращают `export const dynamic =
 * "force-static"`, а заодно выключают cacheComponents (см. next.config.ts).
 */

export default function robots(): MetadataRoute.Robots {
  return {
    rules: [{ userAgent: "*", allow: "/" }],
    sitemap: `${SITE_URL}/sitemap.xml`,
    host: SITE_URL,
  };
}
