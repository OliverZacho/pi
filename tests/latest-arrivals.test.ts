import { describe, expect, it, vi } from "vitest";

vi.mock("server-only", () => ({}));

import { pickArrivals } from "@/lib/latest-arrivals";

const brands = [
  { id: "a", slug: "arket", name: "ARKET", domain: "arket.com" },
  { id: "b", slug: "tekla", name: "Tekla", domain: "teklafabrics.com" }
];

const row = (id: string, company_id: string | null, subject: string | null) => ({
  id,
  company_id,
  subject,
  received_at: "2026-12-27T17:03:00Z"
});

describe("pickArrivals", () => {
  it("keeps only the newest email per brand, in order", () => {
    const picks = pickArrivals(
      [row("1", "a", "New arrivals"), row("2", "a", "Older"), row("3", "b", " Bathrobes ")],
      brands
    );
    expect(picks.map((p) => [p.id, p.brand, p.subject])).toEqual([
      ["1", "ARKET", "New arrivals"],
      ["3", "Tekla", "Bathrobes"]
    ]);
  });

  it("falls back to the brand's next email when the newest is unusable", () => {
    const picks = pickArrivals(
      [
        row("1", "a", "Bird, happy birthday!"),
        row("2", "a", "  "),
        row("3", "a", null),
        row("4", "a", "The power of a good coat"),
        row("5", "x", "Unknown brand"),
        row("6", null, "No brand")
      ],
      brands
    );
    expect(picks.map((p) => p.id)).toEqual(["4"]);
  });

  it("stops at the requested count", () => {
    expect(
      pickArrivals([row("1", "a", "One"), row("2", "b", "Two")], brands, 1)
    ).toHaveLength(1);
  });
});
