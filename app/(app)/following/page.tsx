import { createClient } from "@/lib/supabase/server";
import {
  listCollectionSummaries,
  type CollectionSummary
} from "@/lib/collections-db";
import {
  listCompetitorSetSummaries,
  type CompetitorSetSummary
} from "@/lib/competitor-db";
import {
  listFollowedBrandCards,
  type FollowedBrandCard
} from "@/lib/follows-db";
import {
  listPendingBrandRequestsForUser,
  type PendingBrandRequestCard
} from "@/lib/brand-requests-db";
import {
  EXPLORE_PAGE_SIZE,
  getExploreFacets,
  searchExploreEmails,
  type ExploreFacets,
  type ExploreSearchResult
} from "@/lib/explore-db";
import { listSavedEmailIds } from "@/lib/saved-emails-db";
import { FREE_FOLLOW_LIMIT, getViewer } from "@/lib/access";
import { getSupabaseAdmin } from "@/lib/supabase-admin";
import LockedFeature from "@/components/access/LockedFeature";
import FollowingClient, {
  type FollowingEmailTab
} from "@/components/following/FollowingClient";
import TrackedUpgradeLink from "@/components/common/TrackedUpgradeLink";
import styles from "@/components/brand/brands-explore.module.css";
import quotaStyles from "@/components/explore/explore.module.css";

export const metadata = {
  title: "Following — Pirol"
};

export const dynamic = "force-dynamic";

const EMPTY_FACETS: ExploreFacets = {
  brands: [],
  markets: [],
  categories: [],
  countries: []
};

const EMPTY_EMAILS: ExploreSearchResult = {
  items: [],
  page: 1,
  pageSize: EXPLORE_PAGE_SIZE,
  hasMore: false
};

/**
 * `/following` — everything from the brands the current user follows.
 *
 * Two views share the page via a toggle: a brand-card grid (companion to
 * `/brands`, scoped to follows) and a follow-scoped email flow (companion
 * to `/explore`, restricted server-side to the followed brands). Both
 * support search + filters. The brand grid is what the page opens on, so
 * it renders as soon as the followed brands are read; the first page of
 * the email flow is started in the same request and streams in behind it
 * (usually before anyone reaches for the toggle), after which the flow
 * takes over client-side via `/api/following/emails`.
 */
export default async function FollowingPage() {
  const viewer = await getViewer();

  // Open to every signed-in user (free accounts follow up to
  // FREE_FOLLOW_LIMIT brands); only logged-out visitors see the teaser.
  if (!viewer) {
    return (
      <main className={styles.main}>
        <LockedFeature variant="following" />
      </main>
    );
  }

  // Free session tokens have no RLS grants on brand_follows or the
  // archive tables, so their reads run on the service-role client —
  // every helper here filters by user id explicitly. Paid/admin users
  // stay on their own session client (RLS scopes the rows).
  const supabase = viewer.hasAccess ? await createClient() : getSupabaseAdmin();

  const userId = viewer.userId;

  // The page opens on the brand grid, so that is all it waits for: the
  // followed brands, the "Requested" cards under them and the comparisons
  // for the batch bar. Everything the Emails tab needs is started here too
  // but streams in behind the grid (see `emailTab` below).
  const followedPromise = listFollowedBrandCards(supabase, userId).catch(
    (err) => {
      console.error("Failed to load followed brands", err);
      return [] as FollowedBrandCard[];
    }
  );

  // The Emails tab: first page of the follow-scoped flow, its filter
  // options, the saved-id set and the collections for "Add to collection".
  // Not awaited. The promise is handed to the client, which shows the tab
  // as soon as it resolves, so a slow email read never holds the brand
  // grid back. It never rejects: each read falls back to empty.
  const emailTab: Promise<FollowingEmailTab> = (async () => {
    const [followedIds, collections, savedIds] = await Promise.all([
      followedPromise.then((brands) => brands.map((brand) => brand.id)),
      listCollectionSummaries(supabase, userId).catch((err) => {
        console.error("Failed to load collections", err);
        return [] as CollectionSummary[];
      }),
      listSavedEmailIds(supabase, userId)
        .then((set) => Array.from(set))
        .catch((err) => {
          console.error("Failed to load saved email IDs", err);
          return [] as string[];
        })
    ]);

    // Nothing to scope to when the user follows nothing.
    const [emailResult, facets] =
      followedIds.length > 0
        ? await Promise.all([
            searchExploreEmails(supabase, {
              page: 1,
              pageSize: EXPLORE_PAGE_SIZE,
              sort: "newest",
              restrictBrandIds: followedIds
            }).catch((err) => {
              console.error("Failed to load followed-brand emails", err);
              return EMPTY_EMAILS;
            }),
            getExploreFacets(supabase, { restrictBrandIds: followedIds }).catch(
              (err) => {
                console.error("Failed to load followed-brand facets", err);
                return EMPTY_FACETS;
              }
            )
          ])
        : [EMPTY_EMAILS, EMPTY_FACETS];

    return {
      emails: emailResult.items,
      hasMore: emailResult.hasMore,
      facets,
      savedIds,
      collections
    };
  })();

  const [followed, comparisons, pendingRequests] = await Promise.all([
    followedPromise,
    listCompetitorSetSummaries(supabase, userId).catch((err) => {
      console.error("Failed to load competitor sets", err);
      return [] as CompetitorSetSummary[];
    }),
    // "Requested" cards for brands the user asked us to track (onboarding
    // picks we don't have yet). Always the service-role client — RLS on
    // brand_requests grants nothing to non-admin session tokens, paid
    // included.
    listPendingBrandRequestsForUser(getSupabaseAdmin(), userId).catch((err) => {
      console.error("Failed to load pending brand requests", err);
      return [] as PendingBrandRequestCard[];
    })
  ]);

  return (
    <main className={styles.main}>
      <header className={styles.heading}>
        <h1>Following</h1>
        <p>
          {followed.length === 0
            ? "Brands you follow will show up here."
            : viewer.hasAccess
              ? `${followed.length} ${
                  followed.length === 1 ? "brand" : "brands"
                } you follow.`
              : `${followed.length} of ${FREE_FOLLOW_LIMIT} free follows used.`}
        </p>
      </header>

      {!viewer.hasAccess && followed.length >= FREE_FOLLOW_LIMIT ? (
        <div className={quotaStyles.saveQuota}>
          <span className={quotaStyles.saveQuotaText}>
            You follow all {FREE_FOLLOW_LIMIT} free brands. Upgrade for
            unlimited follows, collections, and the full archive.
          </span>
          <TrackedUpgradeLink
            source="follow_quota"
            className={quotaStyles.saveQuotaCta}
          >
            View plans
          </TrackedUpgradeLink>
        </div>
      ) : null}

      <FollowingClient
        brands={followed}
        pendingRequests={pendingRequests}
        emailTab={emailTab}
        emailPageSize={EXPLORE_PAGE_SIZE}
        comparisons={comparisons}
      />
    </main>
  );
}
