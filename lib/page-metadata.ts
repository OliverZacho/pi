import type { Metadata } from "next";
import { SITE_URL } from "@/lib/site";

/**
 * Absolute URL for a public path, always built from `SITE_URL` so hosts are
 * never hand-written. Google indexed the apex (`pirol.app`) instead of the
 * canonical `www` host precisely because most pages shipped without a
 * canonical tag, so every indexable page must declare one.
 */
export function canonicalUrl(path: string): string {
  const trimmed = path.replace(/^\/+|\/+$/g, "");
  return trimmed ? `${SITE_URL}/${trimmed}` : SITE_URL;
}

type PageMetadataInput = {
  /** Full `<title>`, including the " — Pirol" suffix the site uses. */
  title: string;
  description: string;
  /** Path this page is served from, e.g. "/" or "/features/brands". */
  path: string;
  /** Social-card title, when the `<title>` reads badly out of context. */
  socialTitle?: string;
  /** Social-card description, when the meta description is too terse. */
  socialDescription?: string;
  /** Long-form pages (guides) are articles; everything else is a website. */
  type?: "website" | "article";
};

/**
 * Bump after re-rendering public/og.png (scripts/og-image/render.ts). Slack,
 * iMessage and LinkedIn cache card images by URL, so an unchanged URL keeps
 * showing the old picture for days.
 */
const OG_IMAGE_VERSION = 1;

/**
 * Sitewide share image. Without it, iMessage and WhatsApp scraped the first
 * large <img> on the page instead, which on the homepage was another brand's
 * newsletter (a GANNI product shot) under Pirol's title.
 */
const OG_IMAGE = {
  url: `${SITE_URL}/og.png?v=${OG_IMAGE_VERSION}`,
  width: 1200,
  height: 630,
  alt: "Pirol: see how the best brands do email"
};

/**
 * Card title for a page title. Tab titles carry a " — Pirol" suffix, which
 * reads as a stray dash on a link card; the card already names the site
 * (og:site_name, and the domain under the title in iMessage).
 */
function cardTitle(title: string): string {
  return title.replace(/\s+—\s+Pirol(?: Learn)?$/, "");
}

type SocialCardInput = {
  title: string;
  description?: string;
  url: string;
  type?: "website" | "article";
};

/**
 * Complete Open Graph + Twitter card. Next.js replaces (rather than merges)
 * the `openGraph` and `twitter` objects when a page overrides the root
 * layout's, so every page that sets a card builds the whole thing here.
 */
export function socialCard({
  title,
  description,
  url,
  type = "website"
}: SocialCardInput): Pick<Metadata, "openGraph" | "twitter"> {
  const heading = cardTitle(title);
  return {
    openGraph: {
      type,
      url,
      siteName: "Pirol",
      locale: "en",
      title: heading,
      description,
      images: [OG_IMAGE]
    },
    twitter: {
      card: "summary_large_image",
      title: heading,
      description,
      images: [OG_IMAGE]
    }
  };
}

/**
 * Title + description + self-referencing canonical + Open Graph / Twitter
 * card for one indexable page.
 */
export function pageMetadata({
  title,
  description,
  path,
  socialTitle,
  socialDescription,
  type = "website"
}: PageMetadataInput): Metadata {
  const url = canonicalUrl(path);

  return {
    title,
    description,
    alternates: { canonical: url },
    ...socialCard({
      title: socialTitle ?? title,
      description: socialDescription ?? description,
      url,
      type
    })
  };
}
