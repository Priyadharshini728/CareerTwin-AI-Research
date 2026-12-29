'use client';

import React, { useMemo } from 'react';
import { Badge, Button, Card, StatCard } from '@/components/ui';
import { useCandidate } from '@/components/portal/CandidateContext';
import {
  ReadinessGauge,
  SkillLevelBar,
  TechnicalDetails,
} from '@/components/portal/PortalVisuals';
import {
  getPriorityMeta,
  getReadinessMeta,
  getRecencyMeta,
  getRequirementStatusMeta,
  getSkillLevelMeta,
  getSkillRecommendation,
  toPercent,
  toSignedPoints,
} from '@/components/portal/guidance';
import {
  EXPERIMENT_REFERENCE_TIMESTAMP,
  SKILL_DECAY_LAMBDAS,
} from '@/lib/researchData';
import { calculateCareerReadiness } from '@/lib/twin/matching';
import { analyzeSkillGaps } from '@/lib/twin/gaps';
import { rankSkillImpacts } from '@/lib/twin/impact';
import { calculateElapsedYears, calculateTemporalDecay } from '@/lib/twin/confidence';
import { toTargetOpportunity } from '@/types/research';
import { formatScore, formatSignedScore } from '@/lib/dashboardUtils';
import styles from '@/components/portal/portal.module.css';

export default function CandidateOverviewPage() {
  const { selectedCandidate, selectedOpportunity, opportunities } = useCandidate();
  const { candidate, twin } = selectedCandidate;

  const targetOpp = useMemo(
    () => toTargetOpportunity(selectedOpportunity),
    [selectedOpportunity]
  );

  const readiness = useMemo(
    () =>
      calculateCareerReadiness(twin, targetOpp, {
        evaluatedAt: EXPERIMENT_REFERENCE_TIMESTAMP,
      }),
    [twin, targetOpp]
  );

  const gaps = useMemo(() => analyzeSkillGaps(twin, targetOpp), [twin, targetOpp]);

  const rankedImpacts = useMemo(
    () =>
      rankSkillImpacts(twin, targetOpp, {
        evaluatedAt: EXPERIMENT_REFERENCE_TIMESTAMP,
      }),
    [twin, targetOpp]
  );

  const oppSummaries = useMemo(() => {
    return opportunities
      .map((opp) => {
        const match = calculateCareerReadiness(twin, toTargetOpportunity(opp), {
          evaluatedAt: EXPERIMENT_REFERENCE_TIMESTAMP,
        });
        return { opp, match };
      })
      .sort((a, b) => b.match.overallMatchScore - a.match.overallMatchScore);
  }, [opportunities, twin]);

  const readinessMeta = getReadinessMeta(readiness.overallMatchScore);

  const strongestSkills = useMemo(() => {
    return [...twin.demonstratedCapabilities]
      .sort((a, b) => b.confidenceScore - a.confidenceScore)
      .slice(0, 3);
  }, [twin.demonstratedCapabilities]);

  const agingCount = useMemo(() => {
    return twin.demonstratedCapabilities.filter((cap) => {
      if (!cap.lastEvidenceTimestamp) return false;
      const age = calculateElapsedYears(cap.lastEvidenceTimestamp, EXPERIMENT_REFERENCE_TIMESTAMP);
      const mult = calculateTemporalDecay(age, SKILL_DECAY_LAMBDAS[cap.skillId] ?? cap.decayLambda);
      return mult < 0.75;
    }).length;
  }, [twin.demonstratedCapabilities]);

  const topAction = rankedImpacts[0];
  const topActionDetail = topAction
    ? gaps.requirementDetails.find((r) => r.skillName === topAction.skillName)
    : undefined;
  const topRec = topAction
    ? getSkillRecommendation(
        topAction.skillId,
        topAction.skillName,
        topActionDetail?.status ?? 'gap',
        selectedOpportunity.title
      )
    : null;

  const meanCCS =
    twin.demonstratedCapabilities.length > 0
      ? twin.demonstratedCapabilities.reduce((s, c) => s + c.confidenceScore, 0) /
        twin.demonstratedCapabilities.length
      : 0;

  return (
    <>
      <div className={styles.pageHeader}>
        <div>
          <div style={{ display: 'flex', gap: '0.5rem', flexWrap: 'wrap', marginBottom: '0.4rem' }}>
            <Badge tone="brand">Your Career Overview</Badge>
            <Badge tone="neutral">{selectedCandidate.label}</Badge>
          </div>
          <h1 className={styles.pageTitle}>Where You Stand Right Now</h1>
          <p className={styles.pageSubtitle}>
            A clear snapshot of your readiness for <strong>{selectedOpportunity.title}</strong>,
            your strongest proven skills, and the single best step to take next.
          </p>
        </div>
        <div style={{ display: 'flex', gap: '0.5rem', flexWrap: 'wrap' }}>
          <Button href="/app/simulator" variant="primary" size="sm">
            Try What-If Planner →
          </Button>
          <Button href="/app/capabilities" variant="secondary" size="sm">
            View My Skills
          </Button>
        </div>
      </div>

      {/* 1. Where do I stand right now? */}
      <Card padding="lg" variant="elevated" className={styles.heroCoachingCard}>
        <ReadinessGauge score={readiness.overallMatchScore} size={116} label="Readiness" />
        <div className={styles.heroCoachingCopy}>
          <div style={{ display: 'flex', gap: '0.5rem', alignItems: 'center', flexWrap: 'wrap' }}>
            <Badge tone={readinessMeta.tone}>{readinessMeta.label}</Badge>
            <span style={{ fontSize: '0.82rem', color: 'var(--text-muted)' }}>
              for {selectedOpportunity.title}
            </span>
          </div>
          <h2 style={{ fontSize: '1.25rem', fontWeight: 700, color: 'var(--text-primary)' }}>
            {readinessMeta.summary}
          </h2>
          <p style={{ fontSize: '0.86rem', color: 'var(--text-secondary)', lineHeight: 1.55 }}>
            Out of <strong>{selectedOpportunity.requirements.length} key skills</strong> this role
            looks for, you’re currently <strong>ready in {gaps.fulfilledCount}</strong>,{' '}
            {gaps.partiallyEvidencedCount > 0 && (
              <>still building <strong>{gaps.partiallyEvidencedCount}</strong>, </>
            )}
            and need project proof for <strong>{gaps.unverifiedCount + gaps.missingCount}</strong>.
          </p>
        </div>
      </Card>

      <div className={styles.kpiGrid4}>
        <StatCard
          label="Role Readiness"
          value={toPercent(readiness.overallMatchScore)}
          detail={readinessMeta.label}
          tone="teal"
        />
        <StatCard
          label="Proven Skills"
          value={`${twin.demonstratedCapabilities.length} of ${candidate.declaredSkills.length}`}
          detail="Backed by real project proof"
          tone="brand"
        />
        <StatCard
          label="Projects & Proof"
          value={candidate.evidenceList.length}
          detail={`${candidate.projects.length} projects • ${candidate.certifications.length} certificates`}
          tone="purple"
        />
        <StatCard
          label="Skills to Refresh"
          value={agingCount}
          detail={agingCount > 0 ? 'Older evidence losing strength' : 'Your proof is up to date'}
          tone={agingCount > 0 ? 'default' : 'success'}
        />
      </div>

      {/* 2. Recommended next action (Question 5) */}
      {topAction && topRec && (
        <Card padding="md" className={`${styles.stack} ${styles.actionCallout}`}>
          <div className={styles.rowBetween}>
            <div style={{ display: 'flex', gap: '0.5rem', alignItems: 'center', flexWrap: 'wrap' }}>
              <Badge tone={getPriorityMeta(topAction.marginalReadinessGain).tone}>
                Recommended Next Action
              </Badge>
              <span style={{ fontSize: '0.8rem', color: 'var(--text-secondary)' }}>
                Estimated boost: <strong>{toSignedPoints(topAction.marginalReadinessGain)}</strong> toward this role
              </span>
            </div>
            <Button href="/app/gaps" variant="outline" size="sm">
              See Full Plan →
            </Button>
          </div>
          <h2 style={{ fontSize: '1.15rem', fontWeight: 700, color: 'var(--text-primary)' }}>
            Focus next on {topAction.skillName}
          </h2>
          <p style={{ fontSize: '0.88rem', color: 'var(--text-secondary)', lineHeight: 1.55 }}>
            {topRec.reason}
          </p>
          <div className={styles.adviceBox}>
            <strong>Suggested project:</strong> {topRec.nextStep}
          </div>
        </Card>
      )}

      <div className={styles.grid2}>
        {/* 3. What are my strongest skills? */}
        <Card padding="md" className={styles.stack}>
          <div className={styles.rowBetween}>
            <div>
              <h2 className={styles.cardTitle}>What Are My Strongest Skills?</h2>
              <p className={styles.cardSubtitle}>Based on how strongly your projects prove them</p>
            </div>
            <Button href="/app/capabilities" variant="ghost" size="sm">
              All Skills →
            </Button>
          </div>

          {strongestSkills.length === 0 ? (
            <div className={styles.emptyState}>
              <span className={styles.emptyTitle}>No proven skills yet</span>
              <span>Add a project or assessment to show what you can do.</span>
            </div>
          ) : (
            <div className={styles.stack}>
              {strongestSkills.map((cap) => {
                const meta = getSkillLevelMeta(cap.confidenceScore, true);
                const age = cap.lastEvidenceTimestamp
                  ? calculateElapsedYears(cap.lastEvidenceTimestamp, EXPERIMENT_REFERENCE_TIMESTAMP)
                  : 0;
                const recency = getRecencyMeta(
                  calculateTemporalDecay(age, SKILL_DECAY_LAMBDAS[cap.skillId] ?? cap.decayLambda)
                );
                return (
                  <div key={cap.id} style={{ display: 'flex', flexDirection: 'column', gap: '0.3rem' }}>
                    <div className={styles.rowBetween}>
                      <strong style={{ fontSize: '0.9rem', color: 'var(--text-primary)' }}>
                        {cap.skillName}
                      </strong>
                      <div className={styles.chipList}>
                        <Badge tone={meta.tone}>{meta.label}</Badge>
                        <Badge tone={recency.tone}>{recency.label}</Badge>
                      </div>
                    </div>
                    <SkillLevelBar score={cap.confidenceScore} />
                  </div>
                );
              })}
            </div>
          )}
        </Card>

        {/* 4. What should I improve next? */}
        <Card padding="md" className={styles.stack}>
          <div className={styles.rowBetween}>
            <div>
              <h2 className={styles.cardTitle}>What Should I Improve Next?</h2>
              <p className={styles.cardSubtitle}>Skills holding back your match for this role</p>
            </div>
            <Button href="/app/gaps" variant="ghost" size="sm">
              All Gaps →
            </Button>
          </div>

          {gaps.gapItems.length === 0 ? (
            <div className={styles.emptyState}>
              <span className={styles.emptyTitle}>You’re ready for every core skill</span>
              <span>Keep building fresh projects to maintain your edge.</span>
            </div>
          ) : (
            <div className={styles.stack}>
              {gaps.gapItems.map((gap) => {
                const detail = gaps.requirementDetails.find((r) => r.skillName === gap.skillName);
                const statusMeta = getRequirementStatusMeta(detail?.status ?? 'missing');
                return (
                  <div key={gap.skillId} style={{ display: 'flex', flexDirection: 'column', gap: '0.3rem' }}>
                    <div className={styles.rowBetween}>
                      <strong style={{ fontSize: '0.9rem', color: 'var(--text-primary)' }}>
                        {gap.skillName}
                      </strong>
                      <Badge tone={statusMeta.tone}>{statusMeta.label}</Badge>
                    </div>
                    <SkillLevelBar
                      score={gap.currentCapabilityScore}
                      hasEvidence={gap.currentCapabilityScore > 0}
                      threshold={gap.requiredCapabilityThreshold}
                    />
                    <span style={{ fontSize: '0.76rem', color: 'var(--text-muted)' }}>
                      {statusMeta.explanation}
                    </span>
                  </div>
                );
              })}
            </div>
          )}
        </Card>
      </div>

      {/* 5. Which career opportunity suits me? */}
      <Card padding="md" className={styles.stack}>
        <div className={styles.rowBetween}>
          <div>
            <h2 className={styles.cardTitle}>Which Career Opportunity Suits Me Best?</h2>
            <p className={styles.cardSubtitle}>
              Your best-matching sample roles based on demonstrated, recent skills
            </p>
          </div>
          <Button href="/app/opportunities" variant="ghost" size="sm">
            Compare Roles →
          </Button>
        </div>

        <div className={styles.kpiGrid3}>
          {oppSummaries.map(({ opp, match }, idx) => {
            const meta = getReadinessMeta(match.overallMatchScore);
            return (
              <Card
                key={opp.id}
                padding="sm"
                variant={idx === 0 ? 'elevated' : 'default'}
                className={styles.stack}
              >
                <div className={styles.rowBetween}>
                  <Badge tone={idx === 0 ? 'brand' : 'neutral'}>
                    {idx === 0 ? 'Best Fit' : `Option #${idx + 1}`}
                  </Badge>
                  <Badge tone={meta.tone}>{meta.label}</Badge>
                </div>
                <div>
                  <div style={{ fontSize: '0.95rem', fontWeight: 700, color: 'var(--text-primary)' }}>
                    {opp.title}
                  </div>
                  <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>
                    {opp.domain}
                  </div>
                </div>
                <SkillLevelBar score={match.overallMatchScore} hasEvidence={match.overallMatchScore > 0} />
              </Card>
            );
          })}
        </div>
      </Card>

      <TechnicalDetails>
        <div className={styles.kpiGrid4}>
          <div className={styles.factorCell}>
            <span className={styles.factorLabel}>Raw Readiness M(T, O)</span>
            <span className={styles.factorVal}>{formatScore(readiness.overallMatchScore, 4)}</span>
          </div>
          <div className={styles.factorCell}>
            <span className={styles.factorLabel}>Pre-Clamp Score</span>
            <span className={styles.factorVal}>{formatSignedScore(readiness.rawDecomposedScore, 4)}</span>
          </div>
          <div className={styles.factorCell}>
            <span className={styles.factorLabel}>Mean CCS σ</span>
            <span className={styles.factorVal}>{formatScore(meanCCS, 4)}</span>
          </div>
          <div className={styles.factorCell}>
            <span className={styles.factorLabel}>Unverified Risk</span>
            <span className={styles.factorVal}>{formatScore(readiness.unverifiedRiskScore, 4)}</span>
          </div>
        </div>
        <div className={styles.formulaBox}>{readiness.formula}</div>
        <span style={{ fontSize: '0.74rem', color: 'var(--text-muted)' }}>
          Reference evaluation timestamp: {EXPERIMENT_REFERENCE_TIMESTAMP}
        </span>
      </TechnicalDetails>
    </>
  );
}
