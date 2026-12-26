"use client";

import { useEffect, useId, useRef, useState } from "react";
import { createPortal } from "react-dom";
import Link from "next/link";
import styles from "./signup-prompt.module.css";

/**
 * "Create a free account to …" dialog for actions a logged-out visitor can
 * see but not complete (saving an email, following a brand). Signing up from
 * here returns them to the page they were on. Mount it only while open.
 */
export default function SignupPromptModal({
  title,
  text,
  onClose
}: {
  title: string;
  text: string;
  onClose: () => void;
}) {
  const titleId = useId();
  const ctaRef = useRef<HTMLAnchorElement>(null);
  // Only ever mounted from a click, so the location is always available.
  const [next] = useState(() =>
    typeof window === "undefined"
      ? "/explore"
      : window.location.pathname + window.location.search
  );

  useEffect(() => {
    ctaRef.current?.focus();
  }, []);

  useEffect(() => {
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") onClose();
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [onClose]);

  if (typeof document === "undefined") return null;

  return createPortal(
    <div
      className={styles.backdrop}
      role="dialog"
      aria-modal="true"
      aria-labelledby={titleId}
      onClick={onClose}
    >
      <div className={styles.dialog} onClick={(event) => event.stopPropagation()}>
        <button
          type="button"
          className={styles.close}
          onClick={onClose}
          aria-label="Close"
        >
          ×
        </button>
        <h2 id={titleId} className={styles.title}>
          {title}
        </h2>
        <p className={styles.text}>{text}</p>
        <Link
          href={`/signup?next=${encodeURIComponent(next)}`}
          className={styles.cta}
          ref={ctaRef}
        >
          Sign up
        </Link>
      </div>
    </div>,
    document.body
  );
}
