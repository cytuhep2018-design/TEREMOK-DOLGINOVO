import type { MetadataRoute } from "next";
import { SITE_URL } from "@/lib/base-path";

/**
 * robots.ts — это metadata route handler, и на output: "export" Next требует,
 * чтобы такой роут был явно статическим: иначе сборка падает ошибкой
 * «export const dynamic = "force-static"/export const revalidate not configured
 * on route "/robots.txt"». Поэтому robots.txt и sitemap.xml пререндерятся на
 * билде через force-static (на cacheComponents этот config запрещён — см.
 * комментарий в next.config.ts).
 */
export const dynamic = "force-static";

export default function robots(): MetadataRoute.Robots {
  return {
    rules: [{ userAgent: "*", allow: "/" }],
    sitemap: `${SITE_URL}/sitemap.xml`,
    host: SITE_URL,
  };
}
