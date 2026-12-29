import React from 'react';
import { Card } from './Card';
import styles from './ui.module.css';

export type StatTone = 'default' | 'brand' | 'purple' | 'teal' | 'success';

interface StatCardProps {
  label: string;
  value: string | number;
  detail?: string;
  tone?: StatTone;
  className?: string;
}

const TONE_MAP: Record<StatTone, string> = {
  default: '',
  brand: styles.statToneBrand,
  purple: styles.statTonePurple,
  teal: styles.statToneTeal,
  success: styles.statToneSuccess,
};

export function StatCard({
  label,
  value,
  detail,
  tone = 'default',
  className,
}: StatCardProps) {
  return (
    <Card padding="md" className={[styles.statCard, className].filter(Boolean).join(' ')}>
      <span className={styles.statLabel}>{label}</span>
      <span className={[styles.statValue, TONE_MAP[tone]].filter(Boolean).join(' ')}>
        {value}
      </span>
      {detail && <span className={styles.statDetail}>{detail}</span>}
    </Card>
  );
}
