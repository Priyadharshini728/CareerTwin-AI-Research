import React from 'react';
import { getReadinessMeta, getSkillLevelMeta, toPercent } from './guidance';
import styles from './portal.module.css';

interface ReadinessGaugeProps {
  score: number;
  size?: number;
  label?: string;
}

export function ReadinessGauge({ score, size = 104, label }: ReadinessGaugeProps) {
  const clamped = Math.max(0, Math.min(1, score));
  const stroke = 9;
  const radius = (size - stroke) / 2;
  const circumference = 2 * Math.PI * radius;
  const offset = circumference * (1 - clamped);
  const meta = getReadinessMeta(clamped);

  const strokeColor =
    clamped >= 0.45
      ? 'url(#portalGaugeTeal)'
      : clamped > 0
        ? 'var(--warning)'
        : 'var(--error)';

  return (
    <div className={styles.gaugeWrap} aria-label={`${label ?? 'Role readiness'}: ${toPercent(clamped)} (${meta.label})`}>
      <div className={styles.gaugeSvgBox} style={{ width: size, height: size }}>
        <svg width={size} height={size} viewBox={`0 0 ${size} ${size}`} aria-hidden="true">
          <defs>
            <linearGradient id="portalGaugeTeal" x1="0" y1="0" x2="1" y2="1">
              <stop offset="0%" stopColor="var(--brand-primary)" />
              <stop offset="100%" stopColor="var(--brand-teal)" />
            </linearGradient>
          </defs>
          <circle
            cx={size / 2}
            cy={size / 2}
            r={radius}
            fill="none"
            stroke="var(--bg-tertiary)"
            strokeWidth={stroke}
          />
          <circle
            cx={size / 2}
            cy={size / 2}
            r={radius}
            fill="none"
            stroke={strokeColor}
            strokeWidth={stroke}
            strokeLinecap="round"
            strokeDasharray={circumference}
            strokeDashoffset={offset}
            transform={`rotate(-90 ${size / 2} ${size / 2})`}
          />
        </svg>
        <span className={styles.gaugeCenter}>
          <strong>{toPercent(clamped)}</strong>
          <span>{label ?? 'Ready'}</span>
        </span>
      </div>
    </div>
  );
}

interface SkillLevelBarProps {
  score: number;
  hasEvidence?: boolean;
  threshold?: number;
  showPercent?: boolean;
}

export function SkillLevelBar({
  score,
  hasEvidence = score > 0,
  threshold,
  showPercent = true,
}: SkillLevelBarProps) {
  const meta = getSkillLevelMeta(score, hasEvidence);
  const fillClass =
    meta.barVariant === 'teal'
      ? styles.meterFillTeal
      : meta.barVariant === 'brand'
        ? styles.meterFillBrand
        : meta.barVariant === 'warn'
          ? styles.meterFillWarn
          : styles.meterFillError;

  return (
    <div className={styles.levelBarWrap}>
      <div className={styles.meterTrack} style={{ flex: 1 }}>
        <div className={styles.meterClip}>
          <div
            className={fillClass}
            style={{ width: `${Math.max(score > 0 ? 4 : 0, Math.min(100, score * 100))}%` }}
          />
        </div>
        {threshold !== undefined && (
          <span
            className={styles.thresholdTick}
            style={{ left: `${Math.min(100, Math.max(0, threshold * 100))}%` }}
            title={`Role target: ${toPercent(threshold)}`}
            aria-hidden="true"
          />
        )}
      </div>
      {showPercent && (
        <span className={styles.levelBarPct}>{toPercent(score)}</span>
      )}
    </div>
  );
}

interface TechnicalDetailsProps {
  title?: string;
  children: React.ReactNode;
}

export function TechnicalDetails({
  title = 'Technical Details (scores, weights & formulas)',
  children,
}: TechnicalDetailsProps) {
  return (
    <details className={styles.techDetails}>
      <summary className={styles.techSummary}>
        <span>{title}</span>
        <span className={styles.techChevron} aria-hidden="true">▾</span>
      </summary>
      <div className={styles.techBody}>{children}</div>
    </details>
  );
}
