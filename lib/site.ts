/**
 * Canonical, public-facing origin for the site. Used by the sitemaps,
 * robots.ts, llms.txt and metadataBase so every canonical URL agrees.
 *
 * Override per-environment with NEXT_PUBLIC_SITE_URL (no trailing slash).
 */
export const SITE_URL = (
  // www is the canonical host: the apex redirects to www (and Stripe webhooks
  // already depend on www), so every canonical/sitemap URL must say www or
  // crawlers land on a redirect hop.
  //
  // The apex redirect is a Vercel *domain* redirect, configured in the
  // dashboard (Project → Settings → Domains → pirol.app), not in
  // next.config.ts — a Next redirect can't fire because the edge answers the
  // apex before the app runs. It must be set to permanent (308); a 307 tells
  // Google the apex is the real URL and www is the temporary one, which is how
  // the homepage ended up indexed as https://pirol.app.
  process.env.NEXT_PUBLIC_SITE_URL ?? "https://www.pirol.app"
).replace(/\/$/, "");

/**
 * Public marketing / guide routes that are safe to index. The email
 * archive (explore, brands, collections, …) is intentionally absent —
 * crawlers should never be invited to walk the catalogue.
 */
export const PUBLIC_MARKETING_PATHS = [
  "/",
  "/pricing",
  "/black-friday",
  "/help",
  "/learn",
  "/features/brands",
  "/features/collections",
  "/features/comparisons",
  "/features/explore",
  "/features/following",
  "/privacy",
  "/terms",
  "/takedown"
] as const;

/**
 * Crawlers blocked from the whole site in robots.txt: scrapers, data
 * resellers and AI training crawlers we get nothing back from.
 *
 * Deliberately NOT listed (so they fall under the permissive `*` rule):
 * - search + AI *retrieval/citation* bots such as Googlebot, Bingbot,
 *   Applebot, OAI-SearchBot, ChatGPT-User, PerplexityBot, Perplexity-User,
 *   Claude-User and Claude-SearchBot. These fetch a page live to answer a
 *   user and link back to us.
 * - GPTBot, ClaudeBot and Google-Extended (unblocked 2026-12-11). Their
 *   training data is how ChatGPT, Claude and Gemini know Pirol exists when
 *   they answer without searching. ClaudeBot gets its own rule with a crawl
 *   delay (see CRAWL_DELAYED_BOTS). Google-Extended is only a robots token:
 *   Googlebot does the fetching, so allowing it costs no extra requests.
 *
 * Note: robots.txt is honour-system: only polite bots obey it, and
 * www.pirol.app sits on Vercel, not behind Cloudflare, so nothing at the
 * edge enforces this list. Heavy offenders need a Vercel Firewall rule.
 */
export const AI_TRAINING_BOTS = [
  "CCBot", // Common Crawl, feeds many training datasets
  "anthropic-ai", // retired Anthropic token, replaced by ClaudeBot
  "Applebot-Extended", // Apple AI training (plain Applebot stays allowed for search/Siri)
  "Bytespider", // ByteDance/TikTok, aggressive scraper
  "Meta-ExternalAgent", // Meta AI training
  "Amazonbot", // Amazon AI/Alexa harvesting
  "Omgilibot", // Webz.io, data reselling
  "Diffbot", // data-extraction reseller
  "PetalBot", // Huawei crawler
  "Timpibot" // Timpi crawler
] as const;

/**
 * Allowed crawlers that recrawl often enough to warrant a pause between
 * requests, in seconds. They get their own robots.txt group, which replaces
 * the `*` group for them, so it repeats DISALLOWED_PATHS.
 */
export const CRAWL_DELAYED_BOTS = { ClaudeBot: 5 } as const;

/**
 * Path prefixes crawlers must not enter: the app surface, auth, the API,
 * and the parts of the email archive we keep private.
 *
 * `/brands` is deliberately NOT here: brand pages render a public, SEO-tuned
 * locked view (data-driven summary + every section heading) for logged-out
 * visitors, so they're our intended search surface for "<brand> email
 * frequency / newsletter strategy" queries. The rest of the catalogue
 * (explore, collections, compare, shared `/c` links) stays off-limits.
 */
export const DISALLOWED_PATHS = [
  "/admin",
  "/api",
  "/auth",
  "/login",
  "/signup",
  "/access-denied",
  "/settings",
  "/saved",
  "/dashboard",
  "/following",
  "/your-brand",
  "/explore",
  "/collections",
  "/compare",
  "/c"
] as const;

/**
 * The per-section sitemaps listed by the /sitemap.xml index. Each is served
 * by app/sitemaps/sitemap.ts at /sitemaps/sitemap/<id>.xml.
 */
export const SITEMAP_SECTIONS = ["pages", "learn", "brands"] as const;
