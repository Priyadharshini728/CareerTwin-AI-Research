'use client';

import React from 'react';
import { useTheme } from '@/lib/theme/ThemeProvider';
import styles from './ui.module.css';

interface ThemeToggleProps {
  compact?: boolean;
  className?: string;
}

export function ThemeToggle({ compact = false, className }: ThemeToggleProps) {
  const { theme, mounted, toggleTheme } = useTheme();
  const isLight = mounted && theme === 'light';
  const label = isLight ? 'Switch to dark mode' : 'Switch to light mode';

  const classes = [
    styles.themeToggle,
    compact ? styles.themeToggleCompact : '',
    className,
  ]
    .filter(Boolean)
    .join(' ');

  return (
    <button
      type="button"
      className={classes}
      onClick={toggleTheme}
      aria-label={label}
      aria-pressed={isLight}
      title={label}
    >
      {isLight ? (
        <svg
          width="15"
          height="15"
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="2"
          strokeLinecap="round"
          strokeLinejoin="round"
          aria-hidden="true"
        >
          <path d="M21 12.79A9 9 0 1 1 11.21 3 7 7 0 0 0 21 12.79z" />
        </svg>
      ) : (
        <svg
          width="15"
          height="15"
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="2"
          strokeLinecap="round"
          strokeLinejoin="round"
          aria-hidden="true"
        >
          <circle cx="12" cy="12" r="4" />
          <path d="M12 2v2M12 20v2M4.93 4.93l1.41 1.41M17.66 17.66l1.41 1.41M2 12h2M20 12h2M6.34 17.66l-1.41 1.41M19.07 4.93l-1.41 1.41" />
        </svg>
      )}
      {!compact && <span>{mounted ? (isLight ? 'Dark' : 'Light') : 'Theme'}</span>}
    </button>
  );
}
