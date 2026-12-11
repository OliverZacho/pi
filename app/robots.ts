import type { MetadataRoute } from "next";
import { SITE_URL, DISALLOWED_PATHS, AI_TRAINING_BOTS, CRAWL_DELAYED_BOTS } from "@/lib/site";

export default function robots(): MetadataRoute.Robots {
  return {
    rules: [
      {
        // Everyone else, including search engines, AI *retrieval/citation*
        // bots (Googlebot, Bingbot, Applebot, OAI-SearchBot, ChatGPT-User,
        // PerplexityBot, Claude-User, Claude-SearchBot…) and the GPTBot /
        // Google-Extended training crawlers. They get the public marketing,
        // guide and brand surface. The app, auth, API and the rest of the
        // email archive stay off-limits. Bare prefixes block both the exact
        // path and everything beneath it.
        userAgent: "*",
        allow: "/",
        disallow: [...DISALLOWED_PATHS]
      },
      // Same access, slower pace. A bot with its own group ignores `*`, so
      // the disallow list is repeated here.
      ...Object.entries(CRAWL_DELAYED_BOTS).map(([userAgent, crawlDelay]) => ({
        userAgent,
        allow: "/",
        disallow: [...DISALLOWED_PATHS],
        crawlDelay
      })),
      {
        // Scrapers, data resellers and the training crawlers we still block
        // (see AI_TRAINING_BOTS). Honoured only by polite bots.
        userAgent: [...AI_TRAINING_BOTS],
        disallow: "/"
      }
    ],
    sitemap: `${SITE_URL}/sitemap.xml`,
    host: SITE_URL
  };
}
