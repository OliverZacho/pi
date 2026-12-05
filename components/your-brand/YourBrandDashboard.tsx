"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useMemo, useState, useTransition } from "react";
import {
  YOUR_BRAND_CHECK_AREAS,
  type YourBrandCheck,
  type YourBrandInsight,
  type YourBrandInsightId
} from "@/lib/your-brand-insights";
import styles from "./your-brand.module.css";

/**
 * Client half of the "Your brand" tab: a summary of every check, the
 * cards for the checks that need attention, and the inventory of
 * everything else (passed, not checked yet, hidden by the user), plus the
 * comparison-group picker that powers the peer checks.
 *
 * All rule evaluation happens server-side; this component only decides
 * how already-evaluated checks render. Hiding is optimistic: the card
 * moves into the inventory immediately and the pref write happens in the
 * background — a failed write costs the user one re-hide, never a
 * blocked UI.
 */

export type ComparisonOption = {
  id: string;
  name: string;
  brandCount: number;
};

type Props = {
  checks: YourBrandCheck[];
  initialDismissed: YourBrandInsightId[];
  /** The viewer's saved comparisons, for the peer-set picker. */
  comparisonOptions: ComparisonOption[];
  selectedSetId: string | null;
  /** How many peer brands actually loaded from the selected set. */
  peerCount: number;
};

/** One check as the page shows it, after applying the user's dismissals. */
type Display = "fix" | "consider" | "hidden" | "skipped" | "passed";

/** Strip order: problems first, then the user's own calls, then the rest. */
const DISPLAY_ORDER: Record<Display, number> = {
  fix: 0,
  consider: 1,
  hidden: 2,
  skipped: 3,
  passed: 4
};

/** Inventory order inside an area: what ran first, then what didn't. */
const ROW_ORDER: Record<Display, number> = {
  passed: 0,
  hidden: 1,
  skipped: 2,
  fix: 3,
  consider: 3
};

async function putPrefs(prefs: {
  dismissed: YourBrandInsightId[];
  competitorSetId: string | null;
}) {
  try {
    await fetch("/api/your-brand/prefs", {
      method: "PUT",
      credentials: "include",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(prefs)
    });
  } catch {
    // Optimistic UI: a dropped write is re-creatable with one click and
    // not worth an error banner on an insights page.
  }
}

function plural(count: number, word: string): string {
  return `${count} ${word}${count === 1 ? "" : "s"}`;
}

export default function YourBrandDashboard({
  checks,
  initialDismissed,
  comparisonOptions,
  selectedSetId,
  peerCount
}: Props) {
  const router = useRouter();
  const [dismissed, setDismissed] =
    useState<YourBrandInsightId[]>(initialDismissed);
  const [setId, setSetId] = useState<string | null>(selectedSetId);
  // Covers the server re-render after a group change, so the picker can
  // say "updating" instead of silently showing stale results.
  const [isRefreshing, startRefresh] = useTransition();

  const rows = useMemo(
    () =>
      checks.map((check) => {
        let display: Display;
        if (check.status === "attention") {
          display = dismissed.includes(check.insight.id)
            ? "hidden"
            : check.insight.kind === "fix"
              ? "fix"
              : "consider";
        } else {
          display = check.status;
        }
        return { check, display };
      }),
    [checks, dismissed]
  );

  const cards = rows.filter(
    (row) => row.display === "fix" || row.display === "consider"
  );
  // Fixes before considerations; otherwise the server's card order.
  const sortedCards = [...cards].sort(
    (a, b) => DISPLAY_ORDER[a.display] - DISPLAY_ORDER[b.display]
  );
  const counts = {
    attention: cards.length,
    passed: rows.filter((row) => row.display === "passed").length,
    skipped: rows.filter((row) => row.display === "skipped").length,
    hidden: rows.filter((row) => row.display === "hidden").length
  };
  const ran = checks.length - counts.skipped;

  function setDismissedAndSave(next: YourBrandInsightId[]) {
    setDismissed(next);
    void putPrefs({ dismissed: next, competitorSetId: setId });
  }

  function hide(id: YourBrandInsightId) {
    if (!dismissed.includes(id)) setDismissedAndSave([...dismissed, id]);
  }

  function restore(id: YourBrandInsightId) {
    setDismissedAndSave(dismissed.filter((entry) => entry !== id));
  }

  function selectSet(value: string) {
    const next = value === "" ? null : value;
    setSetId(next);
    void putPrefs({ dismissed, competitorSetId: next }).then(() => {
      // Peer rules are evaluated server-side, so re-render the page with
      // the new comparison group.
      startRefresh(() => {
        router.refresh();
      });
    });
  }

  const hasPeers = setId !== null && peerCount >= 2;

  const pickerHint = isRefreshing ? (
    <span className={styles.peerHint}>Updating checks…</span>
  ) : setId !== null && !hasPeers ? (
    <span className={styles.peerHint}>
      That group needs at least 2 other brands for a fair comparison.
    </span>
  ) : setId !== null ? (
    <span className={styles.peerHint}>Comparing against {peerCount} brands.</span>
  ) : null;

  const needsGroupText =
    setId === null
      ? "Needs a comparison group. Pick one at the top of the page."
      : "Your comparison group needs at least 2 brands besides yours.";

  const summaryTitle =
    counts.attention > 0
      ? `${plural(counts.attention, "check")} need${counts.attention === 1 ? "s" : ""} your attention`
      : counts.hidden > 0
        ? "Nothing new needs your attention"
        : ran > 0
          ? `All ${ran} checks that could run passed`
          : "None of the checks could run yet";

  const summarySub =
    ran === 0
      ? "We need more of your emails before these checks can say anything. Each one below says what it is waiting for."
      : `${ran} of ${checks.length} checks ran on the emails we captured from you${hasPeers ? " and on your comparison group" : ""}. ${
          counts.skipped > 0
            ? "The rest are listed below with what they need."
            : "We rerun them as new emails arrive."
        }`;

  return (
    <>
      <div className={styles.peerBar}>
        <span className={styles.peerBarLabel}>Comparing against</span>
        {comparisonOptions.length > 0 ? (
          <select
            className={styles.peerSelect}
            value={setId ?? ""}
            onChange={(event) => selectSet(event.target.value)}
            disabled={isRefreshing}
            aria-label="Comparison group for competitive checks"
          >
            <option value="">No comparison selected</option>
            {comparisonOptions.map((option) => (
              <option key={option.id} value={option.id}>
                {option.name} ({plural(option.brandCount, "brand")})
              </option>
            ))}
          </select>
        ) : (
          <span className={styles.peerHint}>
            You have no saved comparisons yet.
          </span>
        )}
        {pickerHint}
        <Link href="/compare#build" className={styles.peerCreateLink}>
          {comparisonOptions.length > 0
            ? "Edit comparisons on the Comparisons page"
            : "Build a comparison on the Comparisons page"}
        </Link>
      </div>

      <section className={styles.section} aria-labelledby="yb-summary-title">
        <div className={styles.summary}>
          <div>
            <h2 id="yb-summary-title" className={styles.summaryTitle}>
              {counts.attention === 0 && counts.hidden === 0 && ran > 0 ? (
                <StatusIcon display="passed" />
              ) : null}
              {summaryTitle}
            </h2>
            <p className={styles.sectionSub}>{summarySub}</p>
            <div className={styles.strip} aria-hidden="true">
              {[...rows]
                .sort(
                  (a, b) => DISPLAY_ORDER[a.display] - DISPLAY_ORDER[b.display]
                )
                .map((row) => (
                  <span
                    key={row.check.id}
                    className={`${styles.stripCell} ${swatchClass(row.display)}`}
                  />
                ))}
            </div>
          </div>
          <div className={styles.figures}>
            <Figure value={counts.attention} label="Need attention" display={counts.attention > 0 ? "fix" : "passed"} />
            <Figure value={counts.passed} label="Passed" display="passed" />
            <Figure value={counts.skipped} label="Not checked yet" display="skipped" />
            <Figure value={counts.hidden} label="Hidden by you" display="hidden" />
          </div>
        </div>
      </section>

      {sortedCards.length > 0 ? (
        <section className={styles.section} aria-labelledby="yb-attention-title">
          <h2 id="yb-attention-title" className={styles.sectionTitle}>
            Needs attention
          </h2>
          <p className={styles.sectionSub}>
            Fixes first, then things worth a decision. Hide the ones you have
            made a call on. They move to the list below and you can show
            them again any time.
          </p>
          <div className={`${styles.sectionBody} ${styles.cardGrid}`}>
            {sortedCards.map(({ check }) =>
              check.status === "attention" ? (
                <InsightCard
                  key={check.id}
                  insight={check.insight}
                  onHide={() => hide(check.insight.id)}
                />
              ) : null
            )}
          </div>
        </section>
      ) : null}

      <section className={styles.section} aria-labelledby="yb-inventory-title">
        <h2 id="yb-inventory-title" className={styles.sectionTitle}>
          {sortedCards.length > 0 ? "Everything else we checked" : "What we checked"}
        </h2>
        <p className={styles.sectionSub}>
          {plural(counts.passed, "check")} passed
          {counts.skipped > 0 ? `, ${counts.skipped} waiting on data` : ""}
          {counts.hidden > 0 ? `, ${counts.hidden} hidden by you` : ""}.
        </p>
        <div className={`${styles.sectionBody} ${styles.areaGrid}`}>
          {YOUR_BRAND_CHECK_AREAS.map((area) => {
            const inArea = rows.filter((row) => row.check.area === area.id);
            if (inArea.length === 0) return null;
            const listed = inArea
              .filter(
                (row) => row.display !== "fix" && row.display !== "consider"
              )
              .sort((a, b) => ROW_ORDER[a.display] - ROW_ORDER[b.display]);
            const passedHere = inArea.filter(
              (row) => row.display === "passed"
            ).length;
            return (
              <div key={area.id} className={styles.area}>
                <h3 className={styles.areaHead}>
                  {area.label}
                  <span>
                    {passedHere} of {inArea.length} passed
                  </span>
                </h3>
                {listed.length === 0 ? (
                  <p className={styles.areaEmpty}>
                    Every check here is in the cards above.
                  </p>
                ) : (
                  <ul className={styles.checkList}>
                    {listed.map(({ check, display }) => (
                      <li key={check.id} className={styles.checkRow}>
                        <StatusIcon display={display} />
                        <div>
                          <div className={styles.checkName}>
                            {check.name}
                            {display === "skipped" ? (
                              <span className={styles.checkState}>
                                Not checked yet
                              </span>
                            ) : display === "hidden" ? (
                              <span className={styles.checkState}>
                                Hidden by you
                              </span>
                            ) : null}
                          </div>
                          <div className={styles.checkDetail}>
                            {check.status === "passed"
                              ? check.detail
                              : check.status === "skipped"
                                ? check.needsGroup
                                  ? needsGroupText
                                  : check.detail
                                : `Still flagged: ${check.insight.title}.`}
                            {check.status === "attention" ? (
                              <>
                                {" "}
                                <button
                                  type="button"
                                  className={styles.restoreBtn}
                                  onClick={() => restore(check.insight.id)}
                                >
                                  Show again
                                </button>
                              </>
                            ) : null}
                          </div>
                        </div>
                      </li>
                    ))}
                  </ul>
                )}
              </div>
            );
          })}
        </div>
      </section>
    </>
  );
}

function swatchClass(display: Display): string {
  switch (display) {
    case "fix":
      return styles.swatchFix;
    case "consider":
      return styles.swatchConsider;
    case "hidden":
      return styles.swatchHidden;
    case "skipped":
      return styles.swatchSkipped;
    default:
      return styles.swatchPassed;
  }
}

function Figure({
  value,
  label,
  display
}: {
  value: number;
  label: string;
  display: Display;
}) {
  return (
    <div className={styles.figure}>
      <span className={styles.figureValue}>{value}</span>
      <span className={styles.figureLabel}>
        <span className={`${styles.swatch} ${swatchClass(display)}`} />
        {label}
      </span>
    </div>
  );
}

function InsightCard({
  insight,
  onHide
}: {
  insight: YourBrandInsight;
  onHide: () => void;
}) {
  const isFix = insight.kind === "fix";
  return (
    <article className={styles.card}>
      <div
        className={`${styles.kindLabel} ${isFix ? styles.kindFix : styles.kindConsider}`}
      >
        <StatusIcon display={isFix ? "fix" : "consider"} />
        {isFix ? "Worth fixing" : "Worth considering"}
        {insight.usesPeers ? (
          <span className={styles.kindPeers}>, against your competitors</span>
        ) : null}
      </div>
      <h3 className={styles.cardTitle}>{insight.title}</h3>
      <p className={styles.cardBody}>{insight.body}</p>
      <div className={styles.cardFoot}>
        {insight.learnHref ? (
          <Link href={insight.learnHref} className={styles.learnLink}>
            {insight.learnLabel ?? "Read more on the Learn page"}
          </Link>
        ) : (
          <span />
        )}
        <button
          type="button"
          className={styles.hideBtn}
          onClick={onHide}
          title="Hide this insight. It moves to the list below, where you can show it again."
        >
          <EyeOffIcon />
          Hide
        </button>
      </div>
    </article>
  );
}

/**
 * Status by shape as well as colour (WCAG 1.4.1): triangle for a fix,
 * filled circle with a bar for a consideration, check for a pass, dashed
 * ring for not checked, struck eye for hidden. Always paired with a word
 * on screen, so the icon itself is decorative.
 */
function StatusIcon({ display }: { display: Display }) {
  const common = {
    className: styles.statusIcon,
    viewBox: "0 0 20 20",
    "aria-hidden": true
  } as const;
  switch (display) {
    case "fix":
      return (
        <svg {...common}>
          <path d="M10 2.5 18 17H2z" fill="#b42318" />
          <path d="M10 8v4" stroke="#fff" strokeWidth="1.8" strokeLinecap="round" />
          <circle cx="10" cy="14.3" r="1" fill="#fff" />
        </svg>
      );
    case "consider":
      return (
        <svg {...common}>
          <circle cx="10" cy="10" r="8" fill="#d48a1c" />
          <path d="M10 6v5" stroke="#fff" strokeWidth="1.8" strokeLinecap="round" />
          <circle cx="10" cy="13.6" r="1" fill="#fff" />
        </svg>
      );
    case "passed":
      return (
        <svg {...common}>
          <circle cx="10" cy="10" r="8" fill="#086e4b" />
          <path
            d="m6.6 10.3 2.3 2.3 4.6-5"
            fill="none"
            stroke="#fff"
            strokeWidth="1.9"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        </svg>
      );
    case "skipped":
      return (
        <svg {...common}>
          <circle
            cx="10"
            cy="10"
            r="7.2"
            fill="none"
            stroke="#94a3b8"
            strokeWidth="1.6"
            strokeDasharray="3 2.4"
          />
        </svg>
      );
    default:
      return (
        <svg {...common}>
          <path
            d="M2 10c1.6-3.2 4.6-5 8-5s6.4 1.8 8 5c-1.6 3.2-4.6 5-8 5s-6.4-1.8-8-5z"
            fill="none"
            stroke="#94a3b8"
            strokeWidth="1.6"
          />
          <circle cx="10" cy="10" r="2.3" fill="#94a3b8" />
          <path d="M3 17 17 3" stroke="#94a3b8" strokeWidth="1.6" strokeLinecap="round" />
        </svg>
      );
  }
}

function EyeOffIcon() {
  return (
    <svg
      viewBox="0 0 24 24"
      width="13"
      height="13"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.8"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      <path d="M3 3l18 18" />
      <path d="M10.6 5.1A9.8 9.8 0 0 1 12 5c5 0 9 4.5 10 7-.3.8-1 2-2.2 3.2M6.2 6.2C4 7.7 2.5 10 2 12c1 2.5 5 7 10 7 1.5 0 2.9-.4 4.1-1" />
      <path d="M9.9 9.9a3 3 0 0 0 4.2 4.2" />
    </svg>
  );
}
