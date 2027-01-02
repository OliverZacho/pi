import path from "node:path";
import { fileURLToPath } from "node:url";
import type { NextConfig } from "next";

// Resolve this config file's directory in both ESM and CJS contexts so
// Turbopack's workspace-root detection always points at the project.
// Without this pin, a stray lockfile higher up the filesystem (e.g.
// ~/package-lock.json from a global pnpm install) makes Next 16 infer
// the home directory as the workspace root, which silently breaks
// every dynamic API route (they 404 because Next is compiling out of
// the wrong tree).
const projectRoot = path.dirname(fileURLToPath(import.meta.url));

const nextConfig: NextConfig = {
  turbopack: {
    root: projectRoot
  },
  // sharp is a native module used by the logo-invert route — keep it external
  // so Next doesn't try to bundle its platform-specific binaries.
  serverExternalPackages: ["sharp"],
  // Next streams metadata into <body> for every UA outside this list, and its
  // default list leaves out Googlebot (it renders JS). Search Console still
  // reported "user-declared canonical: none" on our pages, so search and AI
  // crawlers get a blocking render with title/description/canonical in <head>.
  // Replaces Next's default list, so that list is repeated here.
  htmlLimitedBots:
    /Googlebot|bingbot|GPTBot|OAI-SearchBot|ChatGPT-User|ClaudeBot|Claude-User|PerplexityBot|[\w-]+-Google|Google-[\w-]+|Chrome-Lighthouse|Slurp|DuckDuckBot|baiduspider|yandex|sogou|bitlybot|tumblr|vkShare|quora link preview|redditbot|ia_archiver|BingPreview|applebot|facebookexternalhit|facebookcatalog|Twitterbot|LinkedInBot|Slackbot|Discordbot|WhatsApp|SkypeUriPreview|Yeti|googleweblight/i,
  // The Learn library moved from /docs to /learn to match its branding.
  // Permanently redirect old URLs so existing links and search results
  // (the guides are a public SEO surface) keep working.
  async redirects() {
    return [
      { source: "/docs", destination: "/learn", permanent: true },
      { source: "/docs/:slug", destination: "/learn/:slug", permanent: true },
      // The video tutorials page was retired; it was in the sitemap, so send
      // anyone (or any crawler) still holding the URL to the help hub.
      { source: "/tutorials", destination: "/help", permanent: true },
      // The "Change frequency" and "Unsubscribe" links in every notification
      // email point here. Keep it working: sent emails can't be updated.
      {
        source: "/settings/notifications",
        destination: "/settings?tab=notifications",
        permanent: false
      },
      // The 2026 Black Friday report was retired after the season; the Learn
      // article keeps its main findings. Temporary, so the URL can come back.
      {
        source: "/black-friday",
        destination: "/learn/how-much-brands-discount#black-friday",
        permanent: false
      }
    ];
  }
};

export default nextConfig;
