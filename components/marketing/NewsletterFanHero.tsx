import Link from "next/link";
import NewsletterFan from "./NewsletterFan";
import HeroTrialLink from "./HeroTrialLink";
import styles from "./newsletter-hero.module.css";

/**
 * Front-page hero: marketing copy + CTAs on the left, the animated 3D fan of
 * real captured newsletters on the right (the same component the login page
 * renders statically).
 */
export default function NewsletterFanHero() {
  return (
    <section className={styles.hero} aria-label="Brand intelligence preview">
      <div className={styles.heroCopy}>
        <h1 className={styles.headline}>
          See how the best brands do email
        </h1>
        <p className={styles.subhead}>
          Browse real newsletters from brands you admire. See how often they
          send, what time of day, and how deep they discount.
        </p>
        <div className={styles.ctaRow}>
          <Link href="/explore" className={styles.primaryBtn}>
            Browse the archive
          </Link>
          <HeroTrialLink />
        </div>
      </div>

      <div className={styles.visual} aria-hidden="true">
        <NewsletterFan animate interactive />
      </div>
    </section>
  );
}
