import type { MetadataRoute } from "next";
import { COMPLEX } from "@/data/teremok";

/** Одностраничник: в индекс отдаётся только корень с якорями экранов. */
export default function sitemap(): MetadataRoute.Sitemap {
  return [
    {
      url: `${COMPLEX.siteUrl}/`,
      changeFrequency: "weekly",
      priority: 1,
    },
  ];
}