/**
 * "Just in" on the homepage: the newest campaigns from a hand-picked set of
 * brands, with the time each one landed. It is the page's proof that the
 * archive is alive, so it has to come from the database, never from a list
 * someone must remember to refresh.
 *
 * Rendered into the homepage's hourly ISR. Costs one indexed query per
 * regeneration; brand names, slugs and logos come from the cached catalogue.
 */
import { NON_CAMPAIGN_CATEGORIES } from "@/lib/admin-types";
import { loadIndexableBrands, type IndexedBrand } from "@/lib/brand-link-index";
import { resolveBrandLogo } from "@/lib/logo-dev";
import { getSupabaseAdmin } from "@/lib/supabase-admin";

/**
 * Brands allowed on the front page, by slug. Picked for being widely known,
 * sending in English and sending often enough that the list keeps moving.
 */
const FRONT_PAGE_SLUGS: ReadonlySet<string> = new Set([
  "a-p-c",
  "aesop",
  "aime-leon-dore",
  "arc-teryx",
  "arket",
  "by-malene-birger",
  "byredo",
  "coach",
  "cos",
  "everlane",
  "ferm-living",
  "filippa-k",
  "frama",
  "ganni",
  "jacquemus",
  "jo-malone",
  "kith",
  "marimekko",
  "mr-porter",
  "mytheresa",
  "norse-projects",
  "our-place",
  "patagonia",
  "ralph-lauren",
  "rapha",
  "reformation",
  "rhode",
  "s-zane",
  "sams-e-sams-e",
  "selfridges",
  "stine-goya",
  "teenage-engineering",
  "tekla",
  "tracksmith"
]);

const ARRIVAL_COUNT = 6;
/** Fewer than this looks broken rather than live, so the section hides. */
const MIN_ARRIVALS = 4;
/** Older than this isn't "just in": if ingestion stalls, the section hides. */
const MAX_AGE_HOURS = 72;

/** Our capture inboxes are signed up as "Bird"; skip mail that greets it. */
const PERSONALISED = /\bbird\b/i;

export type LatestArrival = {
  id: string;
  slug: string;
  brand: string;
  logoUrl: string | null;
  subject: string;
  receivedAt: string;
};

type ArrivalRow = {
  id: string;
  company_id: string | null;
  subject: string | null;
  received_at: string;
};

/** Newest email per brand, newest first. `rows` must be sorted newest first. */
export function pickArrivals(
  rows: ArrivalRow[],
  brands: Pick<IndexedBrand, "id" | "slug" | "name" | "domain">[],
  count = ARRIVAL_COUNT
): LatestArrival[] {
  const byId = new Map(brands.map((b) => [b.id, b]));
  const picks: LatestArrival[] = [];
  for (const row of rows) {
    if (picks.length >= count) break;
    const brand = row.company_id ? byId.get(row.company_id) : undefined;
    const subject = row.subject?.trim();
    if (!brand || !subject || PERSONALISED.test(subject)) continue;
    byId.delete(brand.id);
    picks.push({
      id: row.id,
      slug: brand.slug,
      brand: brand.name,
      logoUrl: resolveBrandLogo(null, null, brand.domain),
      subject,
      receivedAt: row.received_at
    });
  }
  return picks;
}

/** Never throws: a failure costs the homepage this section, never the page. */
export async function loadLatestArrivals(): Promise<LatestArrival[]> {
  try {
    const brands = (await loadIndexableBrands()).filter((b) =>
      FRONT_PAGE_SLUGS.has(b.slug)
    );
    if (brands.length === 0) return [];

    const since = new Date(Date.now() - MAX_AGE_HOURS * 3_600_000).toISOString();
    const { data, error } = await getSupabaseAdmin()
      .from("captured_emails")
      .select("id, company_id, subject, received_at")
      .in(
        "company_id",
        brands.map((b) => b.id)
      )
      .is("duplicate_of", null)
      .not("category", "in", `(${[...NON_CAMPAIGN_CATEGORIES].join(",")})`)
      .gte("received_at", since)
      .order("received_at", { ascending: false })
      .limit(60);
    if (error) throw new Error(error.message);

    const picks = pickArrivals(data ?? [], brands);
    return picks.length >= MIN_ARRIVALS ? picks : [];
  } catch (err) {
    console.error("Failed to load latest arrivals", err);
    return [];
  }
}
