'use client';

import React, { useMemo } from 'react';
import { Badge, Card, StatCard } from '@/components/ui';
import { useCandidate } from '@/components/portal/CandidateContext';
import {
  ReadinessGauge,
  SkillLevelBar,
  TechnicalDetails,
} from '@/components/portal/PortalVisuals';
import {
  getReadinessMeta,
  getSkillLevelMeta,
  getTrendMeta,
  toPercent,
  toSignedPoints,
} from '@/components/portal/guidance';
import {
  LONGITUDINAL_SNAPSHOT_1,
  LONGITUDINAL_SNAPSHOT_2,
} from '@/lib/researchData';
import { compareLongitudinalSnapshots } from '@/lib/twin/longitudinal';
import { toTargetOpportunity } from '@/types/research';
import { formatDate, formatScore, formatSignedScore } from '@/lib/dashboardUtils';
import styles from '@/components/portal/portal.module.css';

export default function CandidateHistoryPage() {
  const { selectedOpportunity, opportunities, setSelectedOpportunityId } = useCandidate();

  const comparison = useMemo(
    () =>
      compareLongitudinalSnapshots(
        LONGITUDINAL_SNAPSHOT_1,
        LONGITUDINAL_SNAPSHOT_2,
        toTargetOpportunity(selectedOpportunity)
      ),
    [selectedOpportunity]
  );

  const oppComp = comparison.opportunityComparison;
  const beforeMeta = getReadinessMeta(oppComp?.readinessBefore ?? 0);
  const afterMeta = getReadinessMeta(oppComp?.readinessAfter ?? 0);

  return (
    <>
      <div className={styles.pageHeader}>
        <div>
          <div style={{ display: 'flex', gap: '0.5rem', flexWrap: 'wrap', marginBottom: '0.4rem' }}>
            <Badge tone="brand">My Progress Over Time</Badge>
            <Badge tone="neutral">Sample 12-Month Journey</Badge>
          </div>
          <h1 className={styles.pageTitle}>How Your Readiness Has Grown</h1>
          <p className={styles.pageSubtitle}>
            See how stronger, recent project work moved readiness for{' '}
            <strong>{selectedOpportunity.title}</strong> over a 12-month period.
          </p>
        </div>

        <label className={styles.selectWrap}>
          <span className={styles.selectLabel}>Target Role</span>
          <select
            className={styles.selectInput}
            value={selectedOpportunity.id}
            onChange={(e) => setSelectedOpportunityId(e.target.value)}
          >
            {opportunities.map((opp) => (
              <option key={opp.id} value={opp.id}>
                {opp.title}
              </option>
            ))}
          </select>
        </label>
      </div>

      <div className={styles.disclosureNote} role="note">
        <span className={styles.disclosureStrong}>Sample Journey:</span>
        <span>
          This timeline shows a verified example progression from early capstone work (June 2025)
          to production-quality projects (June 2026) — not a personal user history.
        </span>
      </div>

      {/* Before → After Visual Story */}
      <div className={styles.grid2}>
        <Card padding="md" className={styles.heroCoachingCard}>
          <ReadinessGauge score={oppComp?.readinessBefore ?? 0} size={96} label="Then" />
          <div className={styles.heroCoachingCopy}>
            <div className={styles.rowBetween}>
              <Badge tone="neutral">1 Year Ago</Badge>
              <span style={{ fontSize: '0.76rem', color: 'var(--text-muted)' }}>
                {formatDate(LONGITUDINAL_SNAPSHOT_1.snapshotTimestamp)}
              </span>
            </div>
            <h2 style={{ fontSize: '1.05rem', fontWeight: 700, color: 'var(--text-primary)' }}>
              Starting Point — Capstone Stage
            </h2>
            <p style={{ fontSize: '0.82rem', color: 'var(--text-secondary)' }}>
              Overall fit: <strong>{beforeMeta.label}</strong>. Early projects were a good start,
              but more depth was needed for senior roles.
            </p>
          </div>
        </Card>

        <Card padding="md" variant="elevated" className={styles.heroCoachingCard}>
          <ReadinessGauge score={oppComp?.readinessAfter ?? 0} size={96} label="Latest" />
          <div className={styles.heroCoachingCopy}>
            <div className={styles.rowBetween}>
              <Badge tone="teal">Latest Snapshot</Badge>
              <span style={{ fontSize: '0.76rem', color: 'var(--text-muted)' }}>
                {formatDate(LONGITUDINAL_SNAPSHOT_2.snapshotTimestamp)}
              </span>
            </div>
            <h2 style={{ fontSize: '1.05rem', fontWeight: 700, color: 'var(--text-primary)' }}>
              12 Months Later — Stronger Proof
            </h2>
            <p style={{ fontSize: '0.82rem', color: 'var(--text-secondary)' }}>
              Overall fit: <strong>{afterMeta.label}</strong> ({toSignedPoints(oppComp?.readinessDelta)} change
              in role readiness).
            </p>
          </div>
        </Card>
      </div>

      <div className={styles.kpiGrid4}>
        <StatCard
          label="Readiness Change"
          value={toSignedPoints(oppComp?.readinessDelta)}
          detail={`${toPercent(oppComp?.readinessBefore)} → ${toPercent(oppComp?.readinessAfter)}`}
          tone="teal"
        />
        <StatCard
          label="Skills That Grew"
          value={comparison.improvedCapabilitiesCount}
          detail={`${comparison.newCapabilitiesCount} newly added`}
          tone="success"
        />
        <StatCard
          label="Role Gaps Closed"
          value={oppComp?.resolvedGaps.length ?? 0}
          detail="Now meet this role’s bar"
          tone="purple"
        />
        <StatCard
          label="Still to Build"
          value={oppComp?.persistentGaps.length ?? 0}
          detail="Good targets for the next step"
        />
      </div>

      {oppComp && (
        <Card padding="md" className={styles.grid2}>
          <div className={styles.stack}>
            <h2 className={styles.cardTitle}>Skills Now Ready for This Role</h2>
            <div className={styles.chipList}>
              {oppComp.resolvedGaps.length === 0 ? (
                <span style={{ fontSize: '0.82rem', color: 'var(--text-muted)' }}>
                  No additional gaps closed for this specific role yet.
                </span>
              ) : (
                oppComp.resolvedGaps.map((id) => (
                  <Badge key={id} tone="success">
                    ✓ {id.replace('skill-', '').replace(/-/g, ' ')}
                  </Badge>
                ))
              )}
            </div>
          </div>
          <div className={styles.stack}>
            <h2 className={styles.cardTitle}>Skills Still Worth Building</h2>
            <div className={styles.chipList}>
              {oppComp.persistentGaps.length === 0 ? (
                <span style={{ fontSize: '0.82rem', color: 'var(--text-muted)' }}>
                  Every listed gap has been closed!
                </span>
              ) : (
                oppComp.persistentGaps.map((id) => (
                  <Badge key={id} tone="warning">
                    • {id.replace('skill-', '').replace(/-/g, ' ')}
                  </Badge>
                ))
              )}
            </div>
          </div>
        </Card>
      )}

      {/* Friendly Skill-by-Skill Growth Table */}
      <Card padding="md" className={styles.stack}>
        <div>
          <h2 className={styles.cardTitle}>Skill-by-Skill Progress</h2>
          <p className={styles.cardSubtitle}>Comparing how strongly projects demonstrated each skill over time</p>
        </div>

        <div className={styles.tableWrap}>
          <div className={styles.tableScroll}>
            <table className={styles.table}>
              <thead>
                <tr>
                  <th>Skill</th>
                  <th>1 Year Ago</th>
                  <th>Latest Level</th>
                  <th>Progress</th>
                  <th>Change</th>
                </tr>
              </thead>
              <tbody>
                {comparison.capabilityTrajectories.map((traj) => {
                  const before = getSkillLevelMeta(traj.confidenceBefore, traj.confidenceBefore > 0);
                  const after = getSkillLevelMeta(traj.confidenceAfter, traj.confidenceAfter > 0);
                  const trend = getTrendMeta(traj.trend);
                  return (
                    <tr key={traj.skillId}>
                      <td style={{ fontWeight: 600, color: 'var(--text-primary)' }}>{traj.skillName}</td>
                      <td><Badge tone={before.tone}>{before.label}</Badge></td>
                      <td><Badge tone={after.tone}>{after.label}</Badge></td>
                      <td style={{ minWidth: '150px' }}>
                        <SkillLevelBar score={traj.confidenceAfter} hasEvidence={traj.confidenceAfter > 0} />
                      </td>
                      <td>
                        <Badge tone={trend.tone}>
                          {trend.label} ({toSignedPoints(traj.confidenceDelta)})
                        </Badge>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>
      </Card>

      <TechnicalDetails>
        <div className={styles.formulaBox}>
          Twin: {comparison.twinId} | Snap 1: {comparison.baselineSnapshotId} ({LONGITUDINAL_SNAPSHOT_1.snapshotTimestamp}) | Snap 2: {comparison.targetSnapshotId} ({LONGITUDINAL_SNAPSHOT_2.snapshotTimestamp}) | span={comparison.timeSpanDays}d
        </div>
        <div className={styles.formulaBox}>
          meanCCS: {formatScore(comparison.averageConfidenceBefore, 4)} → {formatScore(comparison.averageConfidenceAfter, 4)} (Δ={formatSignedScore(comparison.averageConfidenceDelta, 4)}) | readiness: {formatScore(oppComp?.readinessBefore, 4)} → {formatScore(oppComp?.readinessAfter, 4)} (Δ={formatSignedScore(oppComp?.readinessDelta, 4)})
        </div>
      </TechnicalDetails>
    </>
  );
}
