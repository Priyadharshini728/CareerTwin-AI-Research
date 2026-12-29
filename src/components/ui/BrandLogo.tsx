import React from 'react';
import Link from 'next/link';
import styles from './ui.module.css';

interface BrandLogoProps {
  href?: string;
  size?: 'sm' | 'md';
  showWordmark?: boolean;
  className?: string;
}

export function BrandLogo({
  href = '/',
  size = 'md',
  showWordmark = true,
  className,
}: BrandLogoProps) {
  const iconSize = size === 'sm' ? 28 : 34;

  const content = (
    <>
      <span
        className={styles.brandMark}
        style={{ width: iconSize, height: iconSize }}
        aria-hidden="true"
      >
        <svg
          width={Math.round(iconSize * 0.62)}
          height={Math.round(iconSize * 0.62)}
          viewBox="0 0 24 24"
          fill="none"
          xmlns="http://www.w3.org/2000/svg"
        >
          <circle cx="8" cy="8" r="3.2" fill="#ffffff" />
          <circle cx="16.5" cy="16" r="3.2" fill="#5eead4" />
          <circle cx="16.5" cy="7.5" r="2.2" fill="rgba(255,255,255,0.75)" />
          <path
            d="M10.4 10.2L14.2 13.8M10.9 7.8H14.2M16.5 9.8V12.8"
            stroke="#ffffff"
            strokeWidth="1.8"
            strokeLinecap="round"
          />
        </svg>
      </span>
      {showWordmark && (
        <span className={styles.brandText}>
          <span>CareerTwin</span>
          <span className={styles.brandSuffix}>AI</span>
        </span>
      )}
    </>
  );

  const classes = [styles.brandLink, className].filter(Boolean).join(' ');

  if (!href) {
    return <span className={classes}>{content}</span>;
  }

  return (
    <Link href={href} className={classes} aria-label="CareerTwin AI Home">
      {content}
    </Link>
  );
}
