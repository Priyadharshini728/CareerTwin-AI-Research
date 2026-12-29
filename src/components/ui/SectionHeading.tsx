import React from 'react';
import { Badge, type BadgeTone } from './Badge';
import styles from './ui.module.css';

interface SectionHeadingProps {
  eyebrow?: string;
  eyebrowTone?: BadgeTone;
  title: string;
  subtitle?: string;
  align?: 'left' | 'center';
  as?: 'h1' | 'h2' | 'h3';
  className?: string;
}

export function SectionHeading({
  eyebrow,
  eyebrowTone = 'brand',
  title,
  subtitle,
  align = 'left',
  as = 'h2',
  className,
}: SectionHeadingProps) {
  const HeadingTag = as;
  const classes = [
    styles.sectionHeading,
    align === 'center' ? styles.sectionHeadingCenter : '',
    className,
  ]
    .filter(Boolean)
    .join(' ');

  return (
    <div className={classes}>
      {eyebrow && <Badge tone={eyebrowTone}>{eyebrow}</Badge>}
      <HeadingTag className={styles.headingTitle}>{title}</HeadingTag>
      {subtitle && <p className={styles.headingSubtitle}>{subtitle}</p>}
    </div>
  );
}
