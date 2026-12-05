import { describe, expect, it } from "vitest";
import type { BrandPageData } from "@/lib/brand-db";
import {
  YOUR_BRAND_CHECK_AREAS,
  buildYourBrandChecks,
  buildYourBrandInsights,
  type YourBrandCheck
} from "@/lib/your-brand-insights";

/**
 * The Your brand page lists every check with one of three results. The
 * load-bearing promise is honesty: a check with too little data must say
 * "not checked yet", never "passed", and peer checks without a group
 * must point at the picker. These tests pin that contract.
 */

type Email = BrandPageData["seasonalSample"][number];

function email(i: number, overrides: Partial<Email> = {}): Email {
  const day = String(1 + (i % 28)).padStart(2, "0");
  const month = String(1 + Math.floor(i / 28)).padStart(2, "0");
  return {
    // Distinct words per email: the repetition rule treats subjects that
    // differ only in numbers as one template.
    subject: `${["New", "Fresh", "Quiet", "Bold", "Soft", "Warm"][i % 6]} ${["oak", "linen", "glass", "wool", "clay"][i % 5]} for the ${["living room", "kitchen", "garden", "bedroom", "hallway", "studio", "terrace"][i % 7]}`,
    preheader: "Hand-picked pieces for the season",
    receivedAt: `2026-${month}-${day}T09:00:00Z`,
    category: "newsletter",
    discountPercent: null,
    promoCode: null,
    ...overrides
  } as Email;
}

/**
 * Only the fields the rules read are filled in; the cast keeps the
 * fixture readable instead of restating the whole dashboard payload.
 */
function makeBrand(emails: Email[], opts: { darkModeShare?: number } = {}): BrandPageData {
  const count = emails.length;
  return {
    brand: { subscribedSince: "2026-01-01T00:00:00Z" },
    totals: {
      emailCount: count,
      sampleSize: count,
      firstEmailAt: count ? "2026-01-01T09:00:00Z" : null,
      lastEmailAt: count ? "2026-06-01T09:00:00Z" : null
    },
    cadence: {
      dailyTimeline: Array.from({ length: count ? 150 : 0 }, (_, i) => ({
        date: `2026-d${String(i).padStart(3, "0")}`,
        count: i % 3 === 0 ? 1 : 0
      }))
    },
    categories: [{ id: "newsletter", label: "Newsletter", count }],
    subjects: { avgLength: count ? 42 : null },
    promo: {
      discountShare: 0,
      avgDiscount: null,
      offersWithDeadline: 0,
      offersExtended: 0
    },
    design: {
      darkModeShare: opts.darkModeShare ?? 0,
      gifShare: 0,
      preheaderPadding: { measured: count, padded: count, share: 1 },
      images: { emailsMeasured: count, avgBytesPerEmail: count ? 1.5 * 1024 * 1024 : null },
      openTracking: { measured: count, share: 0, provider: null }
    },
    seasonalSample: emails
  } as unknown as BrandPageData;
}

function byId(checks: YourBrandCheck[], id: string): YourBrandCheck {
  const found = checks.find((check) => check.id === id);
  if (!found) throw new Error(`missing check ${id}`);
  return found;
}

describe("buildYourBrandChecks", () => {
  it("reports all 20 checks with unique ids and known areas", () => {
    const checks = buildYourBrandChecks({
      own: makeBrand([]),
      peers: [],
      deliverability: []
    });
    expect(checks).toHaveLength(20);
    expect(new Set(checks.map((check) => check.id)).size).toBe(20);
    const areas = new Set<string>(YOUR_BRAND_CHECK_AREAS.map((area) => area.id));
    for (const check of checks) expect(areas.has(check.area)).toBe(true);
  });

  it("never claims a pass without data", () => {
    const checks = buildYourBrandChecks({
      own: makeBrand([]),
      peers: [],
      deliverability: []
    });
    for (const check of checks) expect(check.status).toBe("skipped");
  });

  it("passes a healthy brand with evidence and waits on a group for peer checks", () => {
    const emails = Array.from({ length: 30 }, (_, i) => email(i));
    const checks = buildYourBrandChecks({
      own: makeBrand(emails, { darkModeShare: 0.5 }),
      peers: [],
      deliverability: [],
      welcome: { welcomeCount: 1 }
    });

    const preview = byId(checks, "preview-text");
    expect(preview.status).toBe("passed");
    if (preview.status === "passed") {
      expect(preview.detail).toContain("30 of your last 30 emails set preview text");
    }
    expect(byId(checks, "welcome-email").status).toBe("passed");
    expect(byId(checks, "subject-length").status).toBe("passed");
    // Dark mode the brand already handles needs no peers to pass.
    expect(byId(checks, "dark-mode").status).toBe("passed");

    for (const id of ["send-volume", "send-time", "seasonal-timing"]) {
      const check = byId(checks, id);
      expect(check.status).toBe("skipped");
      if (check.status === "skipped") expect(check.needsGroup).toBe(true);
    }
    // Header checks with no headers are skipped, not passed.
    expect(byId(checks, "sender-auth").status).toBe("skipped");
    expect(checks.some((check) => check.status === "attention")).toBe(false);
  });

  it("feeds only attention results into the cards", () => {
    const emails = Array.from({ length: 30 }, (_, i) => email(i, { preheader: null }));
    const input = { own: makeBrand(emails), peers: [], deliverability: [] };
    const preview = byId(buildYourBrandChecks(input), "preview-text");
    expect(preview.status).toBe("attention");
    const insights = buildYourBrandInsights(input);
    expect(insights.map((insight) => insight.id)).toEqual(["preview-text-missing"]);
  });
});
