import React from 'react';
import styles from './ui.module.css';

export type BadgeTone =
  | 'brand'
  | 'purple'
  | 'teal'
  | 'success'
  | 'warning'
  | 'error'
  | 'neutral';

export interface BadgeProps extends React.HTMLAttributes<HTMLSpanElement> {
  tone?: BadgeTone;
}

const TONE_MAP: Record<BadgeTone, string> = {
  brand: styles.badgeBrand,
  purple: styles.badgePurple,
  teal: styles.badgeTeal,
  success: styles.badgeSuccess,
  warning: styles.badgeWarning,
  error: styles.badgeError,
  neutral: styles.badgeNeutral,
};

export function Badge({ tone = 'brand', className, children, ...rest }: BadgeProps) {
  const classes = [styles.badge, TONE_MAP[tone], className].filter(Boolean).join(' ');
  return (
    <span className={classes} {...rest}>
      {children}
    </span>
  );
}
