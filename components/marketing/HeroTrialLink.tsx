"use client";

import { SOLO_TRIAL_CHECKOUT_HREF, TRIAL_PERIOD_DAYS } from "@/lib/trial";
import { useHasSessionCookie } from "@/lib/use-has-session-cookie";
import styles from "./newsletter-hero.module.css";

/**
 * The hero's free-trial CTA, hidden for signed-in visitors. The page is
 * static, so `html[data-session]` hides it before hydration and the cookie
 * check after. Logging in lives in the header.
 */
export default function HeroTrialLink() {
  const hasSession = useHasSessionCookie();
  if (hasSession) return null;

  return (
    // Plain anchor on purpose: see SOLO_TRIAL_CHECKOUT_HREF.
    <a
      href={SOLO_TRIAL_CHECKOUT_HREF}
      className={`${styles.secondaryBtn} ${styles.guestOnly}`}
    >
      Start {TRIAL_PERIOD_DAYS}-day free trial
    </a>
  );
}
