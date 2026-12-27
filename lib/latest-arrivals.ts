/**
 * "Just in" on the homepage: the newest campaigns from the brands starred as
 * Recommended in admin (`companies.is_curated`, the same list that drives
 * Explore's Recommended feed), with the time each one landed. It is the page's proof that the
 * archive is alive, so it has to come from the database, never from a list
 * someone must remember to refresh.
 *
 * Rendered into the homepage's hourly ISR: two small queries per regeneration.
 */
import { NON_CAMPAIGN_CATEGORIES } from "@/lib/admin-types";
import { resolveBrandLogo } from "@/lib/logo-dev";
import { BRAND_LOGO_TRANSFORM, getSignedAssets } from "@/lib/storage";
import { getSupabaseAdmin } from "@/lib/supabase-admin";

const ARRIVAL_COUNT = 6;
/** Fewer than this looks broken rather than live, so the section hides. */
const MIN_ARRIVALS = 4;
/** Older than this isn't "just in": if ingestion stalls, the section hides. */
const MAX_AGE_HOURS = 72;

/** Our capture inboxes are signed up as "Bird"; skip mail that greets it. */
const PERSONALISED = /\bbird\b/i;

export type LatestArrival = {
  id: string;
  brand: string;
  logoUrl: string | null;
  subject: string;
  receivedAt: string;
};

type ArrivalBrand = {
  id: string;
  name: string;
  logoUrl: string | null;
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
  brands: ArrivalBrand[],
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
      brand: brand.name,
      logoUrl: brand.logoUrl,
      subject,
      receivedAt: row.received_at
    });
  }
  return picks;
}

/** Never throws: a failure costs the homepage this section, never the page. */
export async function loadLatestArrivals(): Promise<LatestArrival[]> {
  try {
    const supabase = getSupabaseAdmin();
    const { data: companies, error: companiesError } = await supabase
      .from("companies")
      .select("id, name, domain, logo_source, logo_storage_path")
      .eq("is_curated", true)
      .is("deleted_at", null);
    if (companiesError) throw new Error(companiesError.message);

    // Logos an admin picked by hand win over Logo.dev, as everywhere else.
    const manualPaths = (companies ?? []).flatMap((c) =>
      c.logo_source === "manual" && c.logo_storage_path
        ? [c.logo_storage_path]
        : []
    );
    const signed: Record<string, string> =
      manualPaths.length > 0
        ? await getSignedAssets(manualPaths, { transform: BRAND_LOGO_TRANSFORM })
        : {};
    const brands = (companies ?? []).map((c) => ({
      id: c.id,
      name: c.name,
      logoUrl: resolveBrandLogo(
        c.logo_storage_path ? (signed[c.logo_storage_path] ?? null) : null,
        c.logo_source,
        c.domain
      )
    }));
    if (brands.length === 0) return [];

    const since = new Date(Date.now() - MAX_AGE_HOURS * 3_600_000).toISOString();
    const { data, error } = await supabase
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
