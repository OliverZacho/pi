/**
 * Archive-wide aggregates for the Learn (`/docs`) library.
 *
 * Each `getX` function returns real, current numbers derived from the captured
 * email archive so the benchmark articles ("Which ESP do brands use?", "Best
 * time to send", …) can quote live figures that grow as more email lands. The
 * shape mirrors the per-brand teaser in `app/api/explore/brand-insight/route.ts`
 * (cohort/ESP logic) — only here the cohort is the *whole* archive rather than
 * a single brand.
 *
 * Server-only: every function reaches the database through the service-role
 * `getSupabaseAdmin()` client, exactly like the public teaser routes. They are
 * imported by the `/docs/[slug]` server component, which is ISR-cached
 * (`revalidate`). The archive itself is summarised per brand in the database
 * (see `loadArchiveSample`); nothing here reads individual emails.
 *
 * Resilience: a load failure returns `null`/empty, never throws — the article
 * page falls back to neutral prose instead of a 500.
 */
import { cache } from "react";
import { unstable_cache } from "next/cache";
import type { SupabaseClient } from "@supabase/supabase-js";
import {
  EMAIL_CATEGORY_LABELS,
  ESP_LABELS,
  NON_CAMPAIGN_CATEGORIES,
  type EmailCategory,
  type EspProvider
} from "@/lib/admin-types";
import { countryName } from "@/lib/country";
import { getSupabaseAdmin } from "@/lib/supabase-admin";
import { fetchAllRows } from "@/lib/supabase-paging";
import { loadIndexableBrands } from "@/lib/brand-link-index";

/** A brand needs at least this many sends to count toward a benchmark. */
const MIN_SENDS_PER_BRAND = 4;
/** An industry needs at least this many brands before we quote it. */
const MIN_BRANDS_PER_INDUSTRY = 6;
/** How long a computed benchmark is cached across requests (seconds). */
const INSIGHT_TTL = 1800;

/**
 * One brand's totals over the archive slice (the newest 40,000 de-duplicated
 * sends). Rolled up in the database by the `docs_brand_insight_stats`
 * snapshot, which feeds the ESP and content mix benchmarks. Timing, cadence and
 * discounts use the campaign snapshot instead: see `loadCampaignBrands`.
 */
type BrandAgg = {
  n: number;
  espCounts: Map<string, number>;
  /** Sends per classified type (e.g. "sale"); unclassified sends left out. */
  categories: Map<string, number>;
};

type BrandMeta = { markets: string[]; country: string | null };

type ArchiveSample = {
  /** Brand id → its totals. Includes since-deleted brands, as the old scan did. */
  stats: Map<string, BrandAgg>;
  /** Tracked-brand id → its industry tags + primary country. */
  brands: Map<string, BrandMeta>;
  /** Total tracked brands (not soft-deleted). */
  brandCount: number;
};

type InsightsPayload = {
  companies: { id: string; markets: string[] | null; country: string | null }[];
  brands: {
    company_id: string;
    sends: number;
    esp_counts: Record<string, number>;
    category_counts: Record<string, number>;
  }[];
};

/**
 * Loads the per-brand archive summary once per render (React `cache` dedups it
 * across the `getX` helpers). One RPC reading a snapshot refreshed by pg_cron
 * once a day at 04:12 UTC (supabase/migrations/20261125190100_docs_archive_insights.sql,
 * schedule in 20261125200000_docs_insight_stats_daily.sql), so a cache refresh
 * here costs ~30 ms however large the archive grows.
 *
 * It used to page ~22 x 1,000 email rows out of captured_emails in parallel;
 * each refresh then took 13 to 19 s per page and stalled ingest and every
 * other query behind it.
 *
 * Timing, cadence and discounts come from a different snapshot: see
 * `loadCampaignBrands`.
 */
const loadArchiveSample = cache(async (): Promise<ArchiveSample | null> => {
  try {
    const { data, error } = await getSupabaseAdmin().rpc("docs_archive_insights");
    if (error) throw error;
    const payload = data as unknown as InsightsPayload | null;
    if (!payload) return null;

    const brands = new Map<string, BrandMeta>();
    for (const c of payload.companies ?? []) {
      brands.set(c.id, {
        markets: (c.markets ?? []).filter(Boolean),
        country: c.country ?? null
      });
    }

    const stats = new Map<string, BrandAgg>();
    for (const b of payload.brands ?? []) {
      stats.set(b.company_id, {
        n: b.sends,
        espCounts: new Map(Object.entries(b.esp_counts ?? {})),
        categories: new Map(Object.entries(b.category_counts ?? {}))
      });
    }

    return { stats, brands, brandCount: brands.size };
  } catch (error) {
    console.error("[docs/insights] sample load failed", error);
    return null;
  }
});

/* ----------------------------- shared helpers ----------------------------- */

function topEspOf(a: BrandAgg): string | null {
  let top: string | null = null;
  let best = -1;
  for (const [esp, n] of a.espCounts) {
    if (n > best) {
      best = n;
      top = esp;
    }
  }
  return top;
}

/** Industry tag → ids of brands carrying it (a brand can sit in several). */
function industryBrandMap(sample: ArchiveSample): Map<string, string[]> {
  const m = new Map<string, string[]>();
  for (const [id, meta] of sample.brands) {
    for (const tag of meta.markets) {
      const arr = m.get(tag);
      if (arr) arr.push(id);
      else m.set(tag, [id]);
    }
  }
  return m;
}

/** Largest industries (by brand count) that clear the noise floor. */
function topIndustries(
  indMap: Map<string, string[]>,
  minBrands: number,
  limit: number
): { key: string; brandIds: string[] }[] {
  return [...indMap.entries()]
    .filter(([, ids]) => ids.length >= minBrands)
    .sort((a, b) => b[1].length - a[1].length)
    .slice(0, limit)
    .map(([key, brandIds]) => ({ key, brandIds }));
}

function prettyIndustry(key: string): string {
  const trimmed = key.trim();
  if (!trimmed) return key;
  return trimmed
    .split(/[\s_-]+/)
    .map((w) => (w.length === 0 ? w : w[0].toUpperCase() + w.slice(1)))
    .join(" ");
}

function espLabel(id: string): string {
  return ESP_LABELS[id as EspProvider] ?? prettyIndustry(id);
}

function categoryLabel(id: string): string {
  return EMAIL_CATEGORY_LABELS[id as EmailCategory] ?? prettyIndustry(id);
}

/* ----------------------------- brand examples ----------------------------- */

/**
 * A real brand behind a benchmark, linked from the article to its brand page.
 * `value` is the brand's own figure for the article's metric (formatted by
 * `article-insights.ts`); `label` carries a name where the metric needs one
 * (the ESP, the campaign type).
 */
export type ExampleBrand = {
  slug: string;
  name: string;
  value: number;
  label?: string;
};

/** How many brands an article names. */
const EXAMPLE_COUNT = 8;
/**
 * Sends a brand needs before we quote its own figure. Far above the benchmark
 * floor: an article naming a brand should be quoting a settled number, not
 * four emails.
 */
const EXAMPLE_MIN_SENDS = 20;

/**
 * Resolves ranked brand ids to linkable examples, keeping only brands whose
 * page is indexable (linking to a noindexed page wastes the crawl). A lookup
 * failure costs the article its examples, never the article.
 */
async function toExamples(
  ranked: { id: string; value: number; label?: string }[],
  limit = EXAMPLE_COUNT
): Promise<ExampleBrand[]> {
  const index = await loadIndexableBrands().catch((error) => {
    console.error("[docs/insights] brand index load failed", error);
    return [];
  });
  const byId = new Map(index.map((b) => [b.id, b]));
  const out: ExampleBrand[] = [];
  for (const r of ranked) {
    const brand = byId.get(r.id);
    if (!brand) continue;
    out.push({ slug: brand.slug, name: brand.name, value: r.value, label: r.label });
    if (out.length >= limit) break;
  }
  return out;
}

/* ------------------------------- ESP usage -------------------------------- */

export type EspInsights = {
  /** All tracked brands (the headline "brands we track"). */
  brandCount: number;
  /** Brands where we've confidently detected a primary ESP. */
  espBrandCount: number;
  top: { label: string; share: number };
  second: { label: string; share: number } | null;
  /** Top platforms by share of brands, descending. */
  ranking: { label: string; share: number }[];
  byIndustry: { industry: string; topEsp: string; share: number }[];
  /** The busiest brands on each of the two leading platforms. */
  examples: ExampleBrand[];
};

export const getEspInsights = unstable_cache(
  async (): Promise<EspInsights | null> => {
  const sample = await loadArchiveSample();
  if (!sample) return null;

  const agg = sample.stats;
  const brandEsp = new Map<string, string>();
  for (const [id, a] of agg) {
    if (a.n < MIN_SENDS_PER_BRAND) continue;
    const top = topEspOf(a);
    if (top) brandEsp.set(id, top);
  }
  if (brandEsp.size === 0) return null;

  const total = brandEsp.size;
  const counts = new Map<string, number>();
  for (const esp of brandEsp.values()) {
    counts.set(esp, (counts.get(esp) ?? 0) + 1);
  }
  const ranking = [...counts.entries()]
    .map(([esp, c]) => ({ label: espLabel(esp), share: Math.round((100 * c) / total) }))
    .sort((a, b) => b.share - a.share)
    .slice(0, 6);

  const indMap = industryBrandMap(sample);
  const byIndustry = topIndustries(indMap, MIN_BRANDS_PER_INDUSTRY, 4)
    .map(({ key, brandIds }) => {
      const local = new Map<string, number>();
      let n = 0;
      for (const id of brandIds) {
        const esp = brandEsp.get(id);
        if (!esp) continue;
        local.set(esp, (local.get(esp) ?? 0) + 1);
        n += 1;
      }
      let top: string | null = null;
      let best = -1;
      for (const [esp, c] of local) {
        if (c > best) {
          best = c;
          top = esp;
        }
      }
      return top && n > 0
        ? { industry: prettyIndustry(key), topEsp: espLabel(top), share: Math.round((100 * best) / n) }
        : null;
    })
    .filter((x): x is NonNullable<typeof x> => x !== null);

  const leaders = [...counts.entries()]
    .sort((a, b) => b[1] - a[1])
    .slice(0, 2)
    .map(([esp]) => esp);
  const examples: ExampleBrand[] = [];
  for (const esp of leaders) {
    const ranked = [...brandEsp.entries()]
      .filter(([id, e]) => e === esp && (agg.get(id)?.n ?? 0) >= EXAMPLE_MIN_SENDS)
      .sort((a, b) => (agg.get(b[0])?.n ?? 0) - (agg.get(a[0])?.n ?? 0))
      .map(([id]) => ({ id, value: agg.get(id)?.n ?? 0, label: espLabel(esp) }));
    examples.push(...(await toExamples(ranked, EXAMPLE_COUNT / 2)));
  }

  return {
    brandCount: sample.brandCount,
    espBrandCount: total,
    top: ranking[0],
    second: ranking[1] ?? null,
    ranking,
    byIndustry,
    examples
  };
  },
  ["docs-insights:esp:v3"],
  { revalidate: INSIGHT_TTL }
);

/* ------------------------------- Send time -------------------------------- */

/** A country or industry needs this many brands before we quote its timing. */
const MIN_BRANDS_PER_TIMING_ROW = 20;
/** ...and this many sends, so one busy week can't pick the "busiest day". */
const MIN_SENDS_PER_TIMING_ROW = 1000;

/** One brand's campaign totals, with timing in its primary market's zone. */
type CampaignBrand = {
  id: string;
  country: string | null;
  markets: string[];
  sends: number;
  spanDays: number;
  /** Addresses we follow the brand with; above 1 its volume is inflated. */
  inboxes: number;
  /** Sends that name a percentage off. */
  discountSends: number;
  /** Every distinct percentage the brand has named. */
  discountDepths: number[];
  /** False when the market has no mapped zone (bucketed in UTC). */
  hasLocalTime: boolean;
  /** Hour of day (0 to 23) → sends. */
  hourCounts: Record<string, number>;
  /** Postgres weekday (0 = Sunday, 6 = Saturday) → sends. */
  dayCounts: Record<string, number>;
};

type CampaignSnapshotRow = {
  company_id: string;
  campaigns: number;
  span_days: number;
  zone_label: string | null;
  discount_count: number;
  discount_depths: (number | string)[] | null;
  hour_counts: Record<string, number> | null;
  weekday_counts: Record<string, number> | null;
};

/** Timing of one country or industry. Days are indexes, 0 = Monday. */
export type TimingRow = {
  label: string;
  brandCount: number;
  peakHour: number;
  peakDay: number;
  peakDayShare: number;
  quietDay: number;
  quietDayShare: number;
};

export type SendTimeInsights = {
  sendCount: number;
  brandCount: number;
  /** Sends per local hour (index 0 = midnight). */
  hourly: number[];
  /** Sends per local weekday (index 0 = Monday). */
  daily: number[];
  byCountry: TimingRow[];
  byIndustry: TimingRow[];
  /** Brands whose own busiest hour is the archive's peak, most concentrated first. */
  examples: ExampleBrand[];
};

function indexOfMax(xs: number[]): number {
  return xs.indexOf(Math.max(...xs));
}

/** Sums a set of brands into one hour and one weekday distribution. */
function sumTiming(brands: CampaignBrand[]): { hourly: number[]; daily: number[] } {
  const hourly = new Array<number>(24).fill(0);
  const daily = new Array<number>(7).fill(0);
  for (const b of brands) {
    for (const [h, n] of Object.entries(b.hourCounts)) hourly[Number(h)] += n;
    for (const [d, n] of Object.entries(b.dayCounts)) daily[(Number(d) + 6) % 7] += n;
  }
  return { hourly, daily };
}

/** One row per group that clears the floors, most brands first. */
function timingRows(
  brands: CampaignBrand[],
  groupsOf: (b: CampaignBrand) => string[],
  labelOf: (key: string) => string
): TimingRow[] {
  const groups = new Map<string, CampaignBrand[]>();
  for (const b of brands) {
    for (const key of groupsOf(b)) {
      const group = groups.get(key);
      if (group) group.push(b);
      else groups.set(key, [b]);
    }
  }
  const rows: TimingRow[] = [];
  for (const [key, group] of groups) {
    const { hourly, daily } = sumTiming(group);
    const total = daily.reduce((a, b) => a + b, 0);
    if (group.length < MIN_BRANDS_PER_TIMING_ROW || total < MIN_SENDS_PER_TIMING_ROW) {
      continue;
    }
    const peakDay = indexOfMax(daily);
    const quietDay = daily.indexOf(Math.min(...daily));
    rows.push({
      label: labelOf(key),
      brandCount: group.length,
      peakHour: indexOfMax(hourly),
      peakDay,
      peakDayShare: Math.round((100 * daily[peakDay]) / total),
      quietDay,
      quietDayShare: Math.round((100 * daily[quietDay]) / total)
    });
  }
  return rows.sort((a, b) => b.brandCount - a.brandCount);
}

/**
 * Per-brand campaign totals from `brand_campaign_stats_snapshot`, the same
 * source as the brand pages. It buckets in the brand's local time and leaves
 * out welcome emails. A load failure returns an empty list.
 */
const loadCampaignBrands = cache(async (): Promise<CampaignBrand[]> => {
  const admin = getSupabaseAdmin();
  try {
    const [stats, companies, inboxes] = await Promise.all([
      fetchAllRows<CampaignSnapshotRow>((from, to) =>
        // Untyped client: the snapshot isn't in the generated types.
        (admin as unknown as SupabaseClient)
          .from("brand_campaign_stats_snapshot")
          .select(
            "company_id, campaigns, span_days, zone_label, discount_count, discount_depths, hour_counts, weekday_counts"
          )
          .order("company_id")
          .range(from, to)
      ),
      fetchAllRows((from, to) =>
        admin
          .from("companies")
          .select("id, markets, primary_market_country")
          .is("deleted_at", null)
          .order("id")
          .range(from, to)
      ),
      fetchAllRows((from, to) =>
        admin.from("company_inboxes").select("id, company_id").order("id").range(from, to)
      )
    ]);
    const byId = new Map(companies.map((c) => [c.id, c]));
    const inboxCount = new Map<string, number>();
    for (const { company_id } of inboxes) {
      inboxCount.set(company_id, (inboxCount.get(company_id) ?? 0) + 1);
    }
    const out: CampaignBrand[] = [];
    for (const row of stats) {
      const company = byId.get(row.company_id);
      if (!company || !row.campaigns) continue;
      out.push({
        id: company.id,
        country: company.primary_market_country,
        markets: (company.markets ?? []).filter(Boolean),
        sends: row.campaigns,
        spanDays: Math.max(row.span_days, 1),
        inboxes: inboxCount.get(company.id) ?? 1,
        discountSends: row.discount_count,
        discountDepths: (row.discount_depths ?? []).map(Number),
        hasLocalTime: Boolean(company.primary_market_country) && row.zone_label !== "UTC",
        hourCounts: row.hour_counts ?? {},
        dayCounts: row.weekday_counts ?? {}
      });
    }
    return out;
  } catch (error) {
    console.error("[docs/insights] campaign stats load failed", error);
    return [];
  }
});

/** Send hour and weekday, each brand counted in its own local time. */
export const getSendTimeInsights = unstable_cache(
  async (): Promise<SendTimeInsights | null> => {
    const brands = (await loadCampaignBrands()).filter((b) => b.hasLocalTime);
    if (brands.length === 0) return null;

    const { hourly, daily } = sumTiming(brands);
    const peakHour = indexOfMax(hourly);

    const atPeak = brands
      .filter((b) => {
        if (b.sends < EXAMPLE_MIN_SENDS) return false;
        return indexOfMax(sumTiming([b]).hourly) === peakHour;
      })
      .map((b) => ({
        id: b.id,
        value: Math.round((100 * b.hourCounts[peakHour]) / b.sends)
      }))
      .sort((a, b) => b.value - a.value);

    return {
      sendCount: hourly.reduce((a, b) => a + b, 0),
      brandCount: brands.length,
      hourly,
      daily,
      byCountry: timingRows(brands, (b) => (b.country ? [b.country] : []), countryName),
      byIndustry: timingRows(
        brands,
        (b) => b.markets,
        prettyIndustry
      ),
      examples: await toExamples(atPeak)
    };
  },
  ["docs-insights:send-time:v4"],
  { revalidate: INSIGHT_TTL }
);

/* ------------------------- Cadence and discounts -------------------------- */

/** A brand's rate is quoted only after this many campaigns and days. */
const MIN_CAMPAIGNS_FOR_RATE = 5;
const MIN_DAYS_FOR_RATE = 28;
/** An industry median needs this many brands. */
const MIN_BRANDS_PER_MEDIAN = 15;

function settledBrands(brands: CampaignBrand[]): CampaignBrand[] {
  return brands.filter(
    (b) => b.sends >= MIN_CAMPAIGNS_FOR_RATE && b.spanDays >= MIN_DAYS_FOR_RATE
  );
}

/** Linear-interpolated quantile, matching Postgres `percentile_cont`. */
function quantile(values: number[], q: number): number {
  const xs = [...values].sort((a, b) => a - b);
  const at = (xs.length - 1) * q;
  const lo = Math.floor(at);
  return xs[lo] + (xs[Math.ceil(at)] - xs[lo]) * (at - lo);
}

/** Median of `valueOf` per industry, highest first. */
function industryMedians(
  brands: CampaignBrand[],
  valueOf: (b: CampaignBrand) => number
): { industry: string; brandCount: number; median: number }[] {
  const groups = new Map<string, number[]>();
  for (const b of brands) {
    for (const tag of b.markets) {
      const values = groups.get(tag);
      if (values) values.push(valueOf(b));
      else groups.set(tag, [valueOf(b)]);
    }
  }
  return [...groups.entries()]
    .filter(([, values]) => values.length >= MIN_BRANDS_PER_MEDIAN)
    .map(([key, values]) => ({
      industry: prettyIndustry(key),
      brandCount: values.length,
      median: quantile(values, 0.5)
    }))
    .sort((a, b) => b.median - a.median);
}

const perWeekOf = (b: CampaignBrand) => (7 * b.sends) / b.spanDays;
const discountShareOf = (b: CampaignBrand) => b.discountSends / b.sends;

export type CadenceInsights = {
  brandCount: number;
  median: number;
  /** The middle half of brands sits between these two. */
  p25: number;
  p75: number;
  /** Share of brands (0 to 100) by emails per week. */
  buckets: { label: string; share: number }[];
  byIndustry: { industry: string; brandCount: number; median: number }[];
  /** The busiest senders, by emails per week. */
  examples: ExampleBrand[];
};

export const getCadenceInsights = unstable_cache(
  async (): Promise<CadenceInsights | null> => {
    // One inbox only: following a brand's men's and women's lists would count
    // more email than any one subscriber gets.
    const brands = settledBrands(await loadCampaignBrands()).filter(
      (b) => b.inboxes === 1
    );
    if (brands.length === 0) return null;

    const rates = brands.map(perWeekOf);
    const shareBetween = (lo: number, hi: number) =>
      Math.round((100 * rates.filter((r) => r >= lo && r < hi).length) / rates.length);

    return {
      brandCount: brands.length,
      median: quantile(rates, 0.5),
      p25: quantile(rates, 0.25),
      p75: quantile(rates, 0.75),
      buckets: [
        { label: "Less than 1", share: shareBetween(0, 1) },
        { label: "1 to 2", share: shareBetween(1, 2) },
        { label: "2 to 4", share: shareBetween(2, 4) },
        { label: "4 to 7", share: shareBetween(4, 7) },
        { label: "7 or more", share: shareBetween(7, Infinity) }
      ],
      byIndustry: industryMedians(brands, perWeekOf),
      examples: await toExamples(
        brands
          .filter((b) => b.sends >= EXAMPLE_MIN_SENDS)
          .map((b) => ({ id: b.id, value: perWeekOf(b) }))
          .sort((a, b) => b.value - a.value)
      )
    };
  },
  ["docs-insights:cadence:v4"],
  { revalidate: INSIGHT_TTL }
);

export type DiscountInsights = {
  brandCount: number;
  /** Median share (0 to 100) of a brand's emails that name a percentage off. */
  medianShare: number;
  /** Share of brands that never named one, and that did in over half. */
  neverShare: number;
  overHalfShare: number;
  /** Most widely used percentages, by share of discounting brands. */
  depths: { depth: number; share: number }[];
  byIndustry: { industry: string; brandCount: number; median: number }[];
  /** Brands with the largest share of emails carrying an offer. */
  examples: ExampleBrand[];
};

export const getDiscountInsights = unstable_cache(
  async (): Promise<DiscountInsights | null> => {
    const brands = settledBrands(await loadCampaignBrands());
    if (brands.length === 0) return null;

    const shareOfBrands = (test: (b: CampaignBrand) => boolean) =>
      Math.round((100 * brands.filter(test).length) / brands.length);

    const discounters = brands.filter((b) => b.discountSends > 0);
    const depthBrands = new Map<number, number>();
    for (const b of discounters) {
      for (const depth of new Set(b.discountDepths)) {
        depthBrands.set(depth, (depthBrands.get(depth) ?? 0) + 1);
      }
    }

    return {
      brandCount: brands.length,
      medianShare: Math.round(100 * quantile(brands.map(discountShareOf), 0.5)),
      neverShare: shareOfBrands((b) => b.discountSends === 0),
      overHalfShare: shareOfBrands((b) => discountShareOf(b) > 0.5),
      depths: [...depthBrands.entries()]
        .sort((a, b) => b[1] - a[1])
        .slice(0, 8)
        .map(([depth, n]) => ({
          depth,
          share: Math.round((100 * n) / discounters.length)
        })),
      byIndustry: industryMedians(brands, discountShareOf),
      examples: await toExamples(
        discounters
          .filter((b) => b.sends >= EXAMPLE_MIN_SENDS)
          .map((b) => ({ id: b.id, value: Math.round(100 * discountShareOf(b)) }))
          .sort((a, b) => b.value - a.value)
      )
    };
  },
  ["docs-insights:discount:v4"],
  { revalidate: INSIGHT_TTL }
);

/* ------------------------------ Content mix ------------------------------- */

export type ContentMixInsights = {
  /** Campaign emails counted (excludes welcome). */
  sampleSize: number;
  top: { label: string; share: number };
  second: { label: string; share: number } | null;
  /** Share of campaigns that are outright sales. */
  saleShare: number;
  /** Top campaign types by share of all campaign sends. */
  ranking: { label: string; share: number }[];
  byIndustry: { industry: string; topType: string; share: number }[];
  /** The highest-volume brands and the campaign type each leads with. */
  examples: ExampleBrand[];
};

export const getContentMixInsights = unstable_cache(
  async (): Promise<ContentMixInsights | null> => {
    const sample = await loadArchiveSample();
    if (!sample) return null;

    const counts = new Map<string, number>();
    const brandCounts = new Map<string, Map<string, number>>();
    let total = 0;
    for (const [id, a] of sample.stats) {
      for (const [cat, c] of a.categories) {
        if (!cat || NON_CAMPAIGN_CATEGORIES.has(cat as EmailCategory)) continue;
        counts.set(cat, (counts.get(cat) ?? 0) + c);
        total += c;
        let own = brandCounts.get(id);
        if (!own) {
          own = new Map();
          brandCounts.set(id, own);
        }
        own.set(cat, (own.get(cat) ?? 0) + c);
      }
    }
    if (total === 0) return null;

    const ranking = [...counts.entries()]
      .map(([id, c]) => ({ id, label: categoryLabel(id), share: Math.round((100 * c) / total) }))
      .sort((a, b) => b.share - a.share);

    const indMap = industryBrandMap(sample);

    // Per-industry leading campaign type, computed over campaign sends only.
    const byIndustry = topIndustries(indMap, MIN_BRANDS_PER_INDUSTRY, 4)
      .map(({ key, brandIds }) => {
        // brandCounts already holds campaign sends only.
        const local = new Map<string, number>();
        let n = 0;
        for (const id of brandIds) {
          const own = brandCounts.get(id);
          if (!own) continue;
          for (const [cat, c] of own) {
            local.set(cat, (local.get(cat) ?? 0) + c);
            n += c;
          }
        }
        let top: string | null = null;
        let best = -1;
        for (const [cat, c] of local) {
          if (c > best) {
            best = c;
            top = cat;
          }
        }
        return top && n > 0
          ? { industry: prettyIndustry(key), topType: categoryLabel(top), share: Math.round((100 * best) / n) }
          : null;
      })
      .filter((x): x is NonNullable<typeof x> => x !== null);

    const saleEntry = ranking.find((r) => r.label === categoryLabel("sale"));

    const leading = [...brandCounts.entries()]
      .map(([id, own]) => {
        let n = 0;
        let top = "";
        let best = 0;
        for (const [cat, c] of own) {
          n += c;
          if (c > best) {
            best = c;
            top = cat;
          }
        }
        return { id, n, top, share: n > 0 ? Math.round((100 * best) / n) : 0 };
      })
      .filter((b) => b.n >= EXAMPLE_MIN_SENDS && b.top)
      .sort((a, b) => b.n - a.n)
      .map((b) => ({ id: b.id, value: b.share, label: categoryLabel(b.top) }));

    return {
      sampleSize: total,
      top: { label: ranking[0].label, share: ranking[0].share },
      second: ranking[1] ? { label: ranking[1].label, share: ranking[1].share } : null,
      saleShare: saleEntry?.share ?? 0,
      ranking: ranking.slice(0, 6).map(({ label, share }) => ({ label, share })),
      byIndustry,
      examples: await toExamples(leading)
    };
  },
  ["docs-insights:content-mix:v3"],
  { revalidate: INSIGHT_TTL }
);
