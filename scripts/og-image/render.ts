/**
 * Renders the sitewide social share image (public/og.png, 1200x630) from
 * scripts/og-image/og.html. The page reuses the homepage's wordmark, colours
 * and hero newsletter images, so edit og.html and re-run this after changing
 * any of those.
 *
 * Run with:
 *   npx --yes tsx scripts/og-image/render.ts
 *
 * After changing the image, bump OG_IMAGE_VERSION in lib/page-metadata.ts so
 * Slack, iMessage and LinkedIn fetch the new file instead of their cached copy.
 */
import path from "node:path";
import { pathToFileURL } from "node:url";
import { chromium } from "playwright";

const root = path.resolve(__dirname, "../..");
const html = path.join(root, "scripts/og-image/og.html");
const out = path.join(root, "public/og.png");

async function main() {
  const browser = await chromium.launch();
  const page = await browser.newPage({
    viewport: { width: 1200, height: 630 },
    deviceScaleFactor: 1
  });
  await page.goto(pathToFileURL(html).href);
  await page.waitForLoadState("networkidle");
  await page.screenshot({ path: out, type: "png" });
  await browser.close();
  console.log(`Wrote ${path.relative(root, out)}`);
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
