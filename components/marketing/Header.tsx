"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import Logo from "@/components/Logo";
import SearchOverlay from "./SearchOverlay";
import { useViewerDisplay } from "./useViewerDisplay";
import { clearSessionHint } from "@/lib/session-hint";
import styles from "./landing.module.css";

/** Signed-in viewer for the header — display-only, resolved in the browser. */
export type HeaderUser = {
  name: string | null;
  email: string;
};

/**
 * Initials for the avatar circle: first letters of the first and last
 * name words, falling back to the first letter of the email. No photo
 * uploads — the circle is always initials.
 */
function initials(user: HeaderUser): string {
  const name = user.name?.trim();
  if (name) {
    const words = name.split(/\s+/);
    const first = words[0]?.[0] ?? "";
    const last = words.length > 1 ? (words[words.length - 1][0] ?? "") : "";
    return (first + last).toUpperCase();
  }
  return user.email[0]?.toUpperCase() ?? "?";
}

export function UserMenu({ user }: { user: HeaderUser }) {
  const [open, setOpen] = useState(false);
  const wrapRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!open) return;

    const onPointerDown = (e: PointerEvent) => {
      if (!wrapRef.current?.contains(e.target as Node)) setOpen(false);
    };
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") setOpen(false);
    };
    document.addEventListener("pointerdown", onPointerDown);
    document.addEventListener("keydown", onKeyDown);
    return () => {
      document.removeEventListener("pointerdown", onPointerDown);
      document.removeEventListener("keydown", onKeyDown);
    };
  }, [open]);

  return (
    <div className={styles.userMenuWrap} ref={wrapRef}>
      <button
        type="button"
        className={styles.avatarBtn}
        onClick={() => setOpen((v) => !v)}
        aria-haspopup="menu"
        aria-expanded={open}
        aria-label="Account menu"
      >
        {initials(user)}
      </button>

      {open && (
        <div className={styles.userMenu} role="menu">
          <div className={styles.userMenuIdentity}>
            {user.name && <span className={styles.userMenuName}>{user.name}</span>}
            <span className={styles.userMenuEmail}>{user.email}</span>
          </div>
          <Link href="/saved" className={styles.userMenuItem} role="menuitem">
            Saved
          </Link>
          <Link href="/following" className={styles.userMenuItem} role="menuitem">
            Following
          </Link>
          <Link href="/settings" className={styles.userMenuItem} role="menuitem">
            Settings
          </Link>
          <form action="/auth/signout" method="post" className={styles.userMenuSignout}>
            <button type="submit" className={styles.userMenuItem} role="menuitem">
              Log out
            </button>
          </form>
        </div>
      )}
    </div>
  );
}

const NAV_LINKS = [
  { href: "/explore", label: "Explore" },
  // The brand directory is the public, indexable hub (/explore is disallowed
  // in robots.txt), so it gets its own link from every marketing page's header.
  { href: "/brands", label: "Brands" },
  { href: "/learn", label: "Learn" },
  { href: "/pricing", label: "Pricing" },
];

/**
 * Phone-width replacement for the nav pill: a menu button with the same links
 * in a dropdown. Hidden by CSS above the breakpoint.
 */
function MobileNav() {
  const [open, setOpen] = useState(false);
  const wrapRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!open) return;

    const onPointerDown = (e: PointerEvent) => {
      if (!wrapRef.current?.contains(e.target as Node)) setOpen(false);
    };
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") setOpen(false);
    };
    document.addEventListener("pointerdown", onPointerDown);
    document.addEventListener("keydown", onKeyDown);
    return () => {
      document.removeEventListener("pointerdown", onPointerDown);
      document.removeEventListener("keydown", onKeyDown);
    };
  }, [open]);

  return (
    <div className={styles.mobileNav} ref={wrapRef}>
      <button
        type="button"
        className={styles.mobileNavBtn}
        onClick={() => setOpen((v) => !v)}
        aria-expanded={open}
        aria-label={open ? "Close menu" : "Open menu"}
      >
        <svg viewBox="0 0 24 24" width="20" height="20" fill="none" aria-hidden="true">
          <path
            d={open ? "M6 6l12 12M18 6 6 18" : "M4 7h16M4 12h16M4 17h16"}
            stroke="currentColor"
            strokeWidth="2"
            strokeLinecap="round"
          />
        </svg>
      </button>

      {open && (
        <nav className={styles.mobileNavMenu} aria-label="Primary">
          {NAV_LINKS.map((link) => (
            <Link
              key={link.href}
              href={link.href}
              className={styles.mobileNavLink}
              onClick={() => setOpen(false)}
            >
              {link.label}
            </Link>
          ))}
        </nav>
      )}
    </div>
  );
}

const SEARCH_HINTS = [
  "summer sale",
  "sustainability",
  "confirm your subscription",
  "midsummer",
  "activewear",
  "back in stock",
  "welcome series",
];

/**
 * The header is rendered into static pages, so the signed-in state is
 * resolved in the browser (useViewerDisplay). While a session cookie exists
 * but the session is unread, the guest buttons keep their space but stay
 * hidden, so signed-in visitors never see a "Login" flash.
 */
export default function Header() {
  const user = useViewerDisplay();
  const [hint, setHint] = useState("");

  useEffect(() => {
    // The pre-hydration hint has served its purpose once the session is read.
    if (user !== undefined) clearSessionHint();
  }, [user]);
  const [searchOpen, setSearchOpen] = useState(false);

  useEffect(() => {
    // Pause the typewriter while the search overlay is open — a blurred,
    // constantly-changing hint in the background is distracting.
    if (searchOpen) return;

    let wordIndex = 0;
    let charCount = 0;
    let deleting = false;
    let timeout: number;

    const tick = () => {
      const word = SEARCH_HINTS[wordIndex];
      charCount += deleting ? -1 : 1;
      setHint(word.slice(0, charCount));

      let delay: number;
      if (!deleting && charCount === word.length) {
        // finished typing — hold, then start the "held backspace" delete
        deleting = true;
        delay = 1500;
      } else if (deleting && charCount === 0) {
        // fully deleted — move to the next word and type it out
        deleting = false;
        wordIndex = (wordIndex + 1) % SEARCH_HINTS.length;
        delay = 300;
      } else {
        // fast, even cadence while deleting = looks like a held backspace
        delay = deleting ? 35 : 95;
      }

      timeout = window.setTimeout(tick, delay);
    };

    timeout = window.setTimeout(tick, 600);
    return () => window.clearTimeout(timeout);
  }, [searchOpen]);

  return (
    <header className={styles.header}>
      <div className={styles.headerLeft}>
        <MobileNav />
        <Link href="/" className={styles.logo} aria-label="Pirol home">
          <Logo className={styles.logoMark} />
        </Link>

        <nav className={styles.navPill} aria-label="Primary">
          {NAV_LINKS.map((link) => (
            <Link key={link.href} href={link.href} className={styles.navLink}>
              {link.label}
            </Link>
          ))}
        </nav>
      </div>

      <div className={styles.searchWrap}>
        <button
          type="button"
          className={styles.search}
          onClick={() => setSearchOpen(true)}
          aria-label="Open search"
        >
          <svg
            className={styles.searchIcon}
            viewBox="0 0 24 24"
            fill="none"
            aria-hidden="true"
          >
            <circle cx="11" cy="11" r="7" stroke="currentColor" strokeWidth="1.8" />
            <path
              d="m20 20-3.5-3.5"
              stroke="currentColor"
              strokeWidth="1.8"
              strokeLinecap="round"
            />
          </svg>
          <span className={styles.searchTrigger}>
            Try: {hint}
            <span className={styles.searchCaret}>|</span>
          </span>
          <span className={styles.searchPill}>Search</span>
        </button>
      </div>

      <div
        className={styles.headerRight}
        data-pending={user === undefined ? "" : undefined}
      >
        {user ? (
          <>
            <Link href="/explore" className={styles.primaryBtn}>
              Open app
            </Link>
            <UserMenu user={user} />
          </>
        ) : (
          <>
            <Link href="/login" className={styles.linkBtn}>
              Login
            </Link>
            <Link href="/signup" className={styles.primaryBtn}>
              Sign up
            </Link>
          </>
        )}
      </div>

      <SearchOverlay open={searchOpen} onClose={() => setSearchOpen(false)} />
    </header>
  );
}
