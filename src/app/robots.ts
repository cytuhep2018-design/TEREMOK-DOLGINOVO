import type { MetadataRoute } from "next";
import { COMPLEX } from "@/data/teremok";

export default function robots(): MetadataRoute.Robots {
  return {
    rules: [{ userAgent: "*", allow: "/" }],
    sitemap: `${COMPLEX.siteUrl}/sitemap.xml`,
    host: COMPLEX.siteUrl,
  };
}