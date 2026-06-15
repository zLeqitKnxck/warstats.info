import type { MetadataRoute } from "next";

import { siteConfig } from "@/lib/site";

const staticRoutes = [
  "",
  "/compare",
  "/rankings",
  "/clan-war-stats",
  "/deck-stats",
  "/player-stats",
  "/best-war-decks",
  "/clan-war-tracker",
  "/tools",
  "/about",
  "/privacy",
  "/terms",
  "/contact",
  "/fan-content-policy"
];

export default function sitemap(): MetadataRoute.Sitemap {
  return staticRoutes.map((route) => ({
    url: `${siteConfig.url}${route}`,
    lastModified: new Date(),
    changeFrequency: route ? "weekly" : "daily",
    priority: route ? 0.75 : 1
  }));
}
