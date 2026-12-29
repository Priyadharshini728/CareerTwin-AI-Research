'use client';

import React, { useMemo } from 'react';
import { Badge, Card, StatCard } from '@/components/ui';
import { useCandidate } from '@/components/portal/CandidateContext';
import {
  SkillLevelBar,
  TechnicalDetails,
} from '@/components/portal/PortalVisuals';
import {
  getPriorityMeta,
  getRequirementStatusMeta,
  getSkillRecommendation,
  toPercent,
  toSignedPoints,
} from '@/components/portal/guidance';
import { EXPERIMENT_REFERENCE_TIMESTAMP } from '@/lib/researchData';
import { analyzeSkillGaps } from '@/lib/twin/gaps';
import { rankSkillImpacts } from '@/lib/twin/impact';
import { toTargetOpportunity } from '@/types/research';
import { formatScore, formatSignedScore } from '@/lib/dashboardUtils';
import styles from '@/components/portal/portal.module.css';

export default function CandidateGapsPage() {
  const {
    selectedCandidate,
    selectedOpportunity,
    opportunities,
    setSelectedOpportunityId,
  } = useCandidate();
  const { twin } = selectedCandidate;

  const targetOpp = useMemo(
    () => toTargetOpportunity(selectedOpportunity),
    [selectedOpportunity]
  );

  const gaps = useMemo(() => analyzeSkillGaps(twin, targetOpp), [twin, targetOpp]);

  const rankedImpacts = useMemo(
    () =>
      rankSkillImpacts(twin, targetOpp, {
        evaluatedAt: EXPERIMENT_REFERENCE_TIMESTAMP,
      }),
    [twin, targetOpp]
  );

  return (
    <>
      <div className={styles.pageHeader}>
        <div>
          <div style={{ display: 'flex', gap: '0.5rem', flexWrap: 'wrap', marginBottom: '0.4rem' }}>
            <Badge tone="brand">Your Improvement Plan</Badge>
            <Badge tone="neutral">{selectedCandidate.label}</Badge>
          </div>
          <h1 className={styles.pageTitle}>Skill Gaps &amp; What to Work On First</h1>
          <p className={styles.pageSubtitle}>
            See which skills are already ready for <strong>{selectedOpportunity.title}</strong>,
            which ones need a little more practice, and what project will give you the biggest boost.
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

      <div className={styles.kpiGrid4}>
        <StatCard label="Ready Now" value={gaps.fulfilledCount} detail="Meets role expectations" tone="success" />
        <StatCard label="Keep Building" value={gaps.partiallyEvidencedCount} detail="Needs stronger projects" tone="brand" />
        <StatCard label="Needs Proof" value={gaps.unverifiedCount} detail="Listed, no project yet" tone="purple" />
        <StatCard label="Not Started" value={gaps.missingCount} detail="New skill to learn" />
      </div>

      {/* Actionable Skill Improvement Priority Cards */}
      <Card padding="md" className={styles.stack}>
        <div className={styles.rowBetween}>
          <div>
            <h2 className={styles.cardTitle}>Your Skill Improvement Priorities</h2>
            <p className={styles.cardSubtitle}>
              Ordered by how much each skill improves your overall suitability for this role
            </p>
          </div>
          <Badge tone="purple">{rankedImpacts.length} recommended</Badge>
        </div>

        {rankedImpacts.length === 0 ? (
          <div className={styles.emptyState}>
            <span className={styles.emptyTitle}>Nice work — no major gaps found</span>
            <span>Your current projects already meet the expectations for this role.</span>
          </div>
        ) : (
          <div className={styles.grid2}>
            {rankedImpacts.map((impact, idx) => {
              const detail = gaps.requirementDetails.find((r) => r.skillName === impact.skillName);
              const status = detail?.status ?? 'gap';
              const priority = getPriorityMeta(impact.marginalReadinessGain);
              const rec = getSkillRecommendation(
                impact.skillId,
                impact.skillName,
                status,
                selectedOpportunity.title
              );

              return (
                <Card
                  key={impact.skillId}
                  padding="md"
                  variant={idx === 0 ? 'elevated' : 'default'}
                  className={styles.stack}
                >
                  <div className={styles.rowBetween}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '0.45rem', flexWrap: 'wrap' }}>
                      <Badge tone={priority.tone}>#{idx + 1} • {priority.label}</Badge>
                    </div>
                    <Badge tone="teal">
                      {toSignedPoints(impact.marginalReadinessGain)} boost
                    </Badge>
                  </div>

                  <h3 style={{ fontSize: '1.08rem', fontWeight: 700, color: 'var(--text-primary)' }}>
                    {impact.skillName}
                  </h3>

                  <p style={{ fontSize: '0.84rem', color: 'var(--text-secondary)', lineHeight: 1.5 }}>
                    {rec.reason}
                  </p>

                  <div className={styles.adviceBox}>
                    <div><strong>What to build:</strong> {rec.nextStep}</div>
                    <div style={{ marginTop: '0.35rem', fontSize: '0.76rem', color: 'var(--text-muted)' }}>
                      Best proof to add: {rec.suggestedArtifact}
                    </div>
                  </div>

                  <div style={{ fontSize: '0.78rem', color: 'var(--text-muted)' }}>
                    Role readiness lift:{' '}
                    <strong style={{ color: 'var(--text-primary)' }}>
                      {toPercent(impact.baselineReadinessScore)} → {toPercent(impact.projectedReadinessScore)}
                    </strong>
                  </div>
                </Card>
              );
            })}
          </div>
        )}
      </Card>

      {/* Friendly Role Checklist */}
      <Card padding="md" className={styles.stack}>
        <div>
          <h2 className={styles.cardTitle}>Role Skill Checklist — {selectedOpportunity.title}</h2>
          <p className={styles.cardSubtitle}>Vertical ticks show the level typically expected for this role</p>
        </div>

        <div className={styles.tableWrap}>
          <div className={styles.tableScroll}>
            <table className={styles.table}>
              <thead>
                <tr>
                  <th>Skill</th>
                  <th>Your Progress</th>
                  <th>Status</th>
                  <th>What This Means</th>
                </tr>
              </thead>
              <tbody>
                {gaps.requirementDetails.map((detail) => {
                  const req = selectedOpportunity.requirements.find((r) => r.id === detail.requirementId);
                  const threshold = req?.requiredThreshold ?? 0;
                  const score = detail.candidateCapabilityScore ?? 0;
                  const statusMeta = getRequirementStatusMeta(detail.status);

                  return (
                    <tr key={detail.requirementId}>
                      <td style={{ fontWeight: 600, color: 'var(--text-primary)' }}>
                        {detail.skillName}
                      </td>
                      <td style={{ minWidth: '170px' }}>
                        <SkillLevelBar
                          score={score}
                          hasEvidence={score > 0}
                          threshold={threshold}
                        />
                      </td>
                      <td>
                        <Badge tone={statusMeta.tone}>{statusMeta.label}</Badge>
                      </td>
                      <td style={{ fontSize: '0.8rem', maxWidth: '330px' }}>
                        {statusMeta.explanation}
                        {detail.linkedEvidenceIds.length > 0 && (
                          <div style={{ fontSize: '0.72rem', color: 'var(--text-muted)', marginTop: '0.15rem' }}>
                            Supported by {detail.linkedEvidenceIds.length}{' '}
                            {detail.linkedEvidenceIds.length === 1 ? 'project item' : 'project items'}
                          </div>
                        )}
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
        <div className={styles.tableWrap}>
          <div className={styles.tableScroll}>
            <table className={styles.table}>
              <thead>
                <tr>
                  <th>Skill</th>
                  <th>Weight w</th>
                  <th>Threshold θ</th>
                  <th>Score σ</th>
                  <th>Gap</th>
                  <th>Linked Evidence IDs</th>
                </tr>
              </thead>
              <tbody>
                {gaps.requirementDetails.map((detail) => {
                  const req = selectedOpportunity.requirements.find((r) => r.id === detail.requirementId);
                  const threshold = req?.requiredThreshold ?? 0;
                  const score = detail.candidateCapabilityScore ?? 0;
                  return (
                    <tr key={detail.requirementId}>
                      <td>{detail.skillName}</td>
                      <td className={styles.mono}>{formatScore(req?.weight ?? 1, 1)}</td>
                      <td className={styles.mono}>{formatScore(threshold, 2)}</td>
                      <td className={styles.mono}>{formatScore(score, 4)}</td>
                      <td className={styles.mono}>{formatScore(Math.max(0, threshold - score), 4)}</td>
                      <td className={styles.mono} style={{ fontSize: '0.72rem' }}>
                        {detail.linkedEvidenceIds.length > 0 ? detail.linkedEvidenceIds.join(', ') : '[]'}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>
        {rankedImpacts.map((impact) => (
          <div key={impact.skillId} className={styles.formulaBox}>
            {impact.calculationBreakdown.marginalDeltaFormula} (ΔVer={formatSignedScore(impact.verifiedScoreDelta, 3)}, ΔPot={formatSignedScore(impact.potentialScoreDelta, 3)}, RiskRed={formatScore(impact.riskScoreReduction, 3)})
          </div>
        ))}
      </TechnicalDetails>
    </>
  );
}
