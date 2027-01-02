import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import { getViewer } from "@/lib/access";
import {
  listNotifiableSmartCollections,
  type NotifiableSmartCollection
} from "@/lib/collections-db";
import { isConsumerEmailDomain } from "@/lib/email-domains";
import { getProfile, userHasPassword } from "@/lib/profile-db";
import { getNotificationPrefs } from "@/lib/notification-prefs-db";
import { defaultNotificationPrefs } from "@/lib/notification-prefs";
import { getSupabaseAdmin } from "@/lib/supabase-admin";
import {
  getTeamContext,
  getTeamForUser,
  hasActiveTeamPlan,
  TEAM_SEAT_LIMIT,
  type TeamView
} from "@/lib/teams-db";
import SettingsClient, {
  type BillingInfo,
  type TabId,
  type TeamMembershipInfo
} from "@/components/settings/SettingsClient";
import styles from "@/components/explore/explore.module.css";

export const metadata = {
  title: "Settings — Pirol"
};

// Tabs reachable as /settings?tab=…; anything else opens the User tab.
const LINKABLE_TABS: readonly TabId[] = ["user", "notifications", "team", "billing"];

type PageProps = {
  searchParams: Promise<{ tab?: string | string[] }>;
};

export default async function SettingsPage({ searchParams }: PageProps) {
  const { tab } = await searchParams;
  const initialTab = LINKABLE_TABS.find((id) => id === tab) ?? "user";

  // Settings stays open to any signed-in user so an unpaid visitor can
  // manage their account and reach billing to subscribe — only logged-out
  // visitors are bounced.
  const supabase = await createClient();
  const viewer = await getViewer();

  if (!viewer) {
    // Keep the tab through login, so an email's "Unsubscribe" link still
    // lands on the notification controls.
    const next = initialTab === "user" ? "/settings" : `/settings?tab=${initialTab}`;
    redirect(`/login?next=${encodeURIComponent(next)}`);
  }

  const { userId, hasAccess } = viewer;

  // The Team tab restricts invites to the same email domain, so surface
  // the signed-in user's email/domain to the client.
  const email = viewer.email ?? "";
  const emailDomain = email.includes("@") ? email.split("@")[1] : "";

  // Each section degrades independently — a failed query logs and falls
  // back rather than failing the whole page.
  const logged = <T,>(label: string, fallbackValue: T) => (err: unknown): T => {
    console.error(label, err);
    return fallbackValue;
  };

  // None of these queries depend on each other (they all key off userId),
  // so run them in parallel — sequential awaits here were the reason the
  // page took seconds to respond.
  const [
    // User tab (session client — RLS scopes to the viewer).
    initialFullName,
    hasPassword,
    // Notifications tab: the viewer's saved cadences (defaults if unset).
    initialNotificationPrefs,
    // Notifications tab: the viewer's smart collections, for per-collection alerts.
    smartCollections,
    // Team tab (admin client — team tables are RLS'd to service_role
    // only; ownership is scoped by userId here).
    initialTeam,
    hasTeamPlan,
    // Team-plan membership context — drives the "managed by …" billing
    // copy and the profile badge. Session client: the RPC keys off auth.uid().
    teamContext,
    // Billing tab: the viewer's own subscription row (RLS self-select).
    subscriptionRow
  ] = await Promise.all([
    getProfile(supabase, userId)
      .then((profile) => profile?.fullName ?? null)
      .catch(logged("Failed to load profile", null)),
    userHasPassword(supabase).catch(
      logged("Failed to check password state", false)
    ),
    getNotificationPrefs(supabase, userId).catch(
      logged("Failed to load notification prefs", defaultNotificationPrefs())
    ),
    listNotifiableSmartCollections(supabase, userId).catch(
      logged("Failed to load smart collections", [] as NotifiableSmartCollection[])
    ),
    getTeamForUser(getSupabaseAdmin(), userId).catch(
      logged("Failed to load team", null as TeamView | null)
    ),
    hasActiveTeamPlan(supabase, userId).catch(
      logged("Failed to check team plan", false)
    ),
    getTeamContext(supabase).catch(
      logged("Failed to load team context", null)
    ),
    supabase
      .from("subscriptions")
      .select("status, plan, current_period_end, stripe_customer_id")
      .eq("user_id", userId)
      .maybeSingle()
      // The query builder is a PromiseLike without .catch — reject via
      // then's second argument instead.
      .then(({ data }) => data, logged("Failed to load subscription", null))
  ]);

  // Sending invites requires the Team plan (admins bypass); the tab
  // surfaces an upgrade notice instead of the invite form otherwise.
  const canInviteTeam = viewer.isAdmin || hasTeamPlan;

  // The same-domain invite rule only means something on a company
  // domain; consumer providers (gmail etc.) invite freely.
  const inviteDomainRestricted =
    Boolean(emailDomain) && !isConsumerEmailDomain(emailDomain);

  const teamMembership: TeamMembershipInfo = teamContext
    ? {
        role: teamContext.role,
        teamName: teamContext.teamName,
        ownerName: teamContext.ownerName,
        ownerActive: teamContext.ownerActive
      }
    : null;

  const billing: BillingInfo = subscriptionRow
    ? {
        status: subscriptionRow.status,
        plan: subscriptionRow.plan,
        currentPeriodEnd: subscriptionRow.current_period_end,
        hasBillingAccount: Boolean(subscriptionRow.stripe_customer_id)
      }
    : {
        status: "inactive",
        plan: null,
        currentPeriodEnd: null,
        hasBillingAccount: false
      };

  return (
    <main className={styles.main}>
      <header className={styles.heading}>
        <h1>Settings</h1>
        <p>Manage your account, notifications, team, and billing.</p>
      </header>

      <SettingsClient
        initialTab={initialTab}
        email={email}
        emailDomain={emailDomain}
        viewerId={userId}
        initialFullName={initialFullName}
        hasPassword={hasPassword}
        initialTeam={initialTeam}
        canInviteTeam={canInviteTeam}
        inviteDomainRestricted={inviteDomainRestricted}
        seatLimit={TEAM_SEAT_LIMIT}
        teamMembership={teamMembership}
        billing={billing}
        initialNotificationPrefs={initialNotificationPrefs}
        notificationsEnabled={hasAccess}
        smartCollections={smartCollections}
      />
    </main>
  );
}
