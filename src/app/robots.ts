import type { MetadataRoute } from "next";
import { SITE_URL } from "@/lib/base-path";

/**
 * robots.ts — это metadata route handler. На output: "export" (публикация на
 * GitHub Pages, текущий режим) Next требует явной статичности от route handlers
 * и падает со строкой «export const dynamic = "force-static"/export const
 * revalidate not configured on route "/robots.txt"» — поэтому он здесь обязателен.
 * При возврате в локальный dev-режим (cacheComponents: true) этот config
 * запрещён как route segment config и его убирают (см. next.config.ts).
 */
export const dynamic = "force-static";

export default function robots(): MetadataRoute.Robots {
  return {
    rules: [{ userAgent: "*", allow: "/" }],
    sitemap: `${SITE_URL}/sitemap.xml`,
    host: SITE_URL,
  };
}
