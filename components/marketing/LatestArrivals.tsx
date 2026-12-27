import Link from "next/link";
import { formatShortDate, formatTime } from "@/lib/datetime";
import type { LatestArrival } from "@/lib/latest-arrivals";
import styles from "./latest-arrivals.module.css";

/**
 * "Just in": the newest emails from well-known brands, with the time each one
 * landed. Server-rendered plain links, refreshed with the homepage every hour.
 */
export default function LatestArrivals({
  arrivals
}: {
  arrivals: LatestArrival[];
}) {
  if (arrivals.length === 0) return null;

  return (
    <section className={styles.section} aria-labelledby="latest-title">
      <div className={styles.head}>
        <h2 id="latest-title" className={styles.title}>
          Just in
        </h2>
        <p className={styles.note}>Updated every hour. Copenhagen time.</p>
      </div>

      <ul className={styles.list}>
        {arrivals.map((a) => (
          <li key={a.id}>
            <Link
              href={`/brands/${a.slug}`}
              prefetch={false}
              className={styles.row}
            >
              <span className={styles.logo}>
                {a.logoUrl ? (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img src={a.logoUrl} alt="" loading="lazy" />
                ) : (
                  a.brand.charAt(0)
                )}
              </span>
              <span className={styles.text}>
                <span className={styles.meta}>
                  <span className={styles.brand}>{a.brand}</span>
                  <time dateTime={a.receivedAt} className={styles.time}>
                    {formatShortDate(a.receivedAt)}, {formatTime(a.receivedAt)}
                  </time>
                </span>
                <span className={styles.subject}>{a.subject}</span>
              </span>
            </Link>
          </li>
        ))}
      </ul>
    </section>
  );
}
