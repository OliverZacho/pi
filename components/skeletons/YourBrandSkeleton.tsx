import styles from "@/components/your-brand/your-brand.module.css";
import bars from "./detail-skeleton.module.css";

/**
 * Instant loading state for `/your-brand`. Every shell reuses the page's
 * own CSS module classes (comparison bar, summary panel with its strip
 * and four figures, the card grid, the two-column check inventory) so the
 * real content streams in on top of it. The number of cards depends on
 * the data, so two placeholder cards are an honest approximation.
 */

const flat = { marginTop: 0 } as const;

export default function YourBrandSkeleton() {
  return (
    <main className={styles.main} aria-hidden>
      <header className={styles.heading}>
        <div>
          <div className={bars.cmpTitleBar} />
          <div className={bars.cmpSubBar} />
          <div className={styles.brandLine}>
            <div className={bars.stripPill} style={{ width: "9rem" }} />
            <div className={bars.stripPill} style={{ width: "13rem" }} />
          </div>
        </div>
      </header>

      <div className={styles.peerBar}>
        <div className={bars.sectionSubBar} style={{ ...flat, width: "8rem" }} />
        <div className={bars.sectionSubBar} style={{ ...flat, width: "15rem", height: 34 }} />
      </div>

      <section className={styles.section}>
        <div className={styles.summary}>
          <div>
            <div className={bars.sectionTitleBar} style={{ ...flat, width: "18rem" }} />
            <div className={bars.sectionSubBar} style={{ width: "100%", maxWidth: "30rem" }} />
            <div className={styles.strip}>
              {Array.from({ length: 20 }, (_, i) => (
                <div key={i} className={`${styles.stripCell} ${bars.sectionSubBar}`} style={flat} />
              ))}
            </div>
          </div>
          <div className={styles.figures}>
            {[0, 1, 2, 3].map((i) => (
              <div key={i} className={styles.figure}>
                <div className={bars.sectionTitleBar} style={{ ...flat, width: "2.2rem", height: 26 }} />
                <div className={bars.sectionSubBar} style={{ ...flat, width: "6.5rem", height: 13 }} />
              </div>
            ))}
          </div>
        </div>
      </section>

      <section className={styles.section}>
        <div className={bars.sectionTitleBar} style={{ ...flat, width: "9rem" }} />
        <div className={bars.sectionSubBar} />
        <div className={`${styles.sectionBody} ${styles.cardGrid}`}>
          {[0, 1].map((i) => (
            <div key={i} className={styles.card}>
              <div className={bars.sectionSubBar} style={{ ...flat, width: "7rem" }} />
              <div className={bars.sectionTitleBar} style={flat} />
              <div className={bars.sectionSubBar} style={{ width: "100%" }} />
              <div className={bars.sectionSubBar} style={{ width: "60%" }} />
            </div>
          ))}
        </div>
      </section>

      <section className={styles.section}>
        <div className={bars.sectionTitleBar} style={{ ...flat, width: "13rem" }} />
        <div className={bars.sectionSubBar} style={{ width: "12rem" }} />
        <div className={`${styles.sectionBody} ${styles.areaGrid}`}>
          {[3, 4, 3, 5].map((rowCount, i) => (
            <div key={i} className={styles.area}>
              <div className={styles.areaHead}>
                <div className={bars.sectionSubBar} style={{ ...flat, width: "10rem" }} />
              </div>
              <ul className={styles.checkList}>
                {Array.from({ length: rowCount }, (_, j) => (
                  <li key={j} className={styles.checkRow}>
                    <div className={bars.sectionSubBar} style={{ ...flat, width: 18, height: 18, borderRadius: 999 }} />
                    <div>
                      <div className={bars.sectionSubBar} style={{ ...flat, width: "9rem", height: 14 }} />
                      <div className={bars.sectionSubBar} style={{ width: "85%", height: 13, marginTop: 6 }} />
                    </div>
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>
      </section>
    </main>
  );
}
