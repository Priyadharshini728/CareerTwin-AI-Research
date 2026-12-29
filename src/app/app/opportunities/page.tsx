'use client';

import React, { useMemo, useState } from 'react';
import { Badge, Button, Card } from '@/components/ui';
import { useCandidate } from '@/components/portal/CandidateContext';
import {
  ReadinessGauge,
  TechnicalDetails,
} from '@/components/portal/PortalVisuals';
import {
  getReadinessMeta,
  getRequirementStatusMeta,
  toPercent,
} from '@/components/portal/guidance';
import { EXPERIMENT_REFERENCE_TIMESTAMP } from '@/lib/researchData';
import {
  calculateCareerReadiness,
  DEFAULT_MATCHING_WEIGHTS,
} from '@/lib/twin/matching';
import { calculateBaselineMatch } from '@/research/baseline';
import { toTargetOpportunity } from '@/types/research';
import { formatScore, formatSignedScore } from '@/lib/dashboardUtils';
import styles from '@/components/portal/portal.module.css';

export default function CandidateOpportunitiesPage() {
  const { selectedCandidate, opportunities, setSelectedOpportunityId } = useCandidate();
  const { candidate, twin } = selectedCandidate;

  const [alpha, setAlpha] = useState<number>(DEFAULT_MATCHING_WEIGHTS.alpha);
  const [beta, setBeta] = useState<number>(DEFAULT_MATCHING_WEIGHTS.beta);
  const [gamma, setGamma] = useState<number>(DEFAULT_MATCHING_WEIGHTS.gamma);

  const handleReset = () => {
    setAlpha(DEFAULT_MATCHING_WEIGHTS.alpha);
    setBeta(DEFAULT_MATCHING_WEIGHTS.beta);
    setGamma(DEFAULT_MATCHING_WEIGHTS.gamma);
  };

  const rankedOpportunities = useMemo(() => {
    return opportunities
      .map((opp) => {
        const target = toTargetOpportunity(opp);
        const match = calculateCareerReadiness(twin, target, {
          weights: { alpha, beta, gamma },
          evaluatedAt: EXPERIMENT_REFERENCE_TIMESTAMP,
        });
        const baseline = calculateBaselineMatch(candidate, target);
        return { opp, match, baseline };
      })
      .sort((a, b) => b.match.overallMatchScore - a.match.overallMatchScore);
  }, [opportunities, twin, candidate, alpha, beta, gamma]);

  const isDefaultWeights =
    alpha === DEFAULT_MATCHING_WEIGHTS.alpha &&
    beta === DEFAULT_MATCHING_WEIGHTS.beta &&
    gamma === DEFAULT_MATCHING_WEIGHTS.gamma;

  return (
    <>
      <div className={styles.pageHeader}>
        <div>
          <div style={{ display: 'flex', gap: '0.5rem', flexWrap: 'wrap', marginBottom: '0.4rem' }}>
            <Badge tone="teal">Career Role Matches</Badge>
            <Badge tone="neutral">{selectedCandidate.label}</Badge>
          </div>
          <h1 className={styles.pageTitle}>Which Roles Suit You Best</h1>
          <p className={styles.pageSubtitle}>
            See how your proven, recent skills line up with 3 sample career roles — and learn
            clearly why each role is a strong fit or what would make it stronger.
          </p>
        </div>
      </div>

      {/* Role Cards with Plain-English Explanations */}
      <div className={styles.stack}>
        {rankedOpportunities.map(({ opp, match, baseline }, idx) => {
          const meta = getReadinessMeta(match.overallMatchScore);
          const provenSkills = match.requirementDetails.filter((r) => r.status === 'fulfilled');
          const needsWorkSkills = match.requirementDetails.filter((r) => r.status !== 'fulfilled');

          return (
            <Card
              key={opp.id}
              padding="lg"
              variant={idx === 0 ? 'elevated' : 'default'}
              className={styles.stack}
            >
              <div className={styles.heroCoachingCard}>
                <ReadinessGauge score={match.overallMatchScore} size={96} label="Match" />

                <div className={styles.heroCoachingCopy}>
                  <div className={styles.rowBetween}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', flexWrap: 'wrap' }}>
                      <Badge tone={idx === 0 ? 'brand' : 'neutral'}>
                        {idx === 0 ? 'Top Match' : `Option #${idx + 1}`}
                      </Badge>
                      <Badge tone={meta.tone}>{meta.label}</Badge>
                    </div>
                    <Button
                      href="/app/gaps"
                      variant="outline"
                      size="sm"
                      onClick={() => setSelectedOpportunityId(opp.id)}
                    >
                      See Improvement Plan →
                    </Button>
                  </div>

                  <h2 style={{ fontSize: '1.2rem', fontWeight: 700, color: 'var(--text-primary)' }}>
                    {opp.title}
                  </h2>
                  <p style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>
                    {opp.domain} • {opp.seniorityLevel}
                  </p>
                  <p style={{ fontSize: '0.88rem', color: 'var(--text-secondary)', lineHeight: 1.55 }}>
                    {meta.summary}
                  </p>
                </div>
              </div>

              {/* Simple Visual Comparison: Proven Readiness vs Keyword-Only Check */}
              <div className={styles.grid2}>
                <div className={styles.factorCell} style={{ padding: '0.7rem 0.85rem', gap: '0.35rem' }}>
                  <div className={styles.rowBetween}>
                    <span className={styles.factorLabel}>Your Proven Role Readiness</span>
                    <strong style={{ fontSize: '0.82rem', color: 'var(--brand-teal)' }}>
                      {toPercent(match.overallMatchScore)}
                    </strong>
                  </div>
                  <div className={styles.meterTrack}>
                    <div className={styles.meterClip}>
                      <div
                        className={styles.meterFillTeal}
                        style={{ width: `${Math.max(match.overallMatchScore > 0 ? 4 : 0, match.overallMatchScore * 100)}%` }}
                      />
                    </div>
                  </div>
                  <span style={{ fontSize: '0.72rem', color: 'var(--text-muted)' }}>
                    Counts recent, project-backed evidence
                  </span>
                </div>

                <div className={styles.factorCell} style={{ padding: '0.7rem 0.85rem', gap: '0.35rem' }}>
                  <div className={styles.rowBetween}>
                    <span className={styles.factorLabel}>Keyword-Only Resume Check</span>
                    <strong style={{ fontSize: '0.82rem', color: 'var(--error)' }}>
                      {toPercent(baseline.baselineMatchScore)}
                    </strong>
                  </div>
                  <div className={styles.meterTrack}>
                    <div className={styles.meterClip}>
                      <div
                        className={styles.meterFillError}
                        style={{ width: `${Math.max(baseline.baselineMatchScore > 0 ? 4 : 0, baseline.baselineMatchScore * 100)}%` }}
                      />
                    </div>
                  </div>
                  <span style={{ fontSize: '0.72rem', color: 'var(--text-muted)' }}>
                    Only checks if skill words appear on your profile
                  </span>
                </div>
              </div>

              {/* What You Already Show vs What Needs Improvement */}
              <div className={styles.grid2}>
                <div className={styles.adviceBox}>
                  <strong>Skills you already demonstrate ({provenSkills.length}):</strong>
                  <div className={styles.chipList} style={{ marginTop: '0.45rem' }}>
                    {provenSkills.length === 0 ? (
                      <span style={{ fontSize: '0.78rem', color: 'var(--text-muted)' }}>
                        None yet — start by adding proof for one core skill.
                      </span>
                    ) : (
                      provenSkills.map((req) => (
                        <Badge key={req.requirementId} tone="success">
                          ✓ {req.skillName}
                        </Badge>
                      ))
                    )}
                  </div>
                </div>

                <div className={styles.adviceBox}>
                  <strong>Skills to strengthen next ({needsWorkSkills.length}):</strong>
                  <div className={styles.chipList} style={{ marginTop: '0.45rem' }}>
                    {needsWorkSkills.length === 0 ? (
                      <span style={{ fontSize: '0.78rem', color: 'var(--text-muted)' }}>
                        You meet every expected skill for this role!
                      </span>
                    ) : (
                      needsWorkSkills.map((req) => {
                        const statusMeta = getRequirementStatusMeta(req.status);
                        return (
                          <Badge key={req.requirementId} tone={statusMeta.tone}>
                            {req.skillName} • {statusMeta.label}
                          </Badge>
                        );
                      })
                    )}
                  </div>
                </div>
              </div>
            </Card>
          );
        })}
      </div>

      {/* Advanced Scoring & Weight Tuning neatly collapsed */}
      <TechnicalDetails title="Technical Details (matching formula & custom α / β / γ weights)">
        <div className={styles.rowBetween}>
          <span>Adjust how strongly verified proof, partial potential, and unproven claims affect role matching:</span>
          <Button variant="secondary" size="sm" onClick={handleReset} disabled={isDefaultWeights}>
            Reset Defaults ({DEFAULT_MATCHING_WEIGHTS.alpha.toFixed(2)} / {DEFAULT_MATCHING_WEIGHTS.beta.toFixed(2)} / {DEFAULT_MATCHING_WEIGHTS.gamma.toFixed(2)})
          </Button>
        </div>

        <div className={styles.controlGrid}>
          <div className={styles.controlField}>
            <div className={styles.controlLabelRow}>
              <span>Verified Weight (α)</span>
              <span className={styles.controlValue}>{formatScore(alpha, 2)}</span>
            </div>
            <input type="range" min="0" max="1" step="0.05" className={styles.slider} value={alpha} onChange={(e) => setAlpha(parseFloat(e.target.value))} />
          </div>
          <div className={styles.controlField}>
            <div className={styles.controlLabelRow}>
              <span>Potential Weight (β)</span>
              <span className={styles.controlValue}>{formatScore(beta, 2)}</span>
            </div>
            <input type="range" min="0" max="1" step="0.05" className={styles.slider} value={beta} onChange={(e) => setBeta(parseFloat(e.target.value))} />
          </div>
          <div className={styles.controlField}>
            <div className={styles.controlLabelRow}>
              <span>Unverified Risk Penalty (γ)</span>
              <span className={styles.controlValue}>{formatScore(gamma, 2)}</span>
            </div>
            <input type="range" min="0" max="1" step="0.05" className={styles.slider} value={gamma} onChange={(e) => setGamma(parseFloat(e.target.value))} />
          </div>
        </div>

        {rankedOpportunities.map(({ opp, match, baseline }) => (
          <div key={opp.id} className={styles.formulaBox}>
            {opp.title}: {match.formula} | ATS={formatScore(baseline.baselineMatchScore, 3)} | Δ={formatSignedScore(match.overallMatchScore - baseline.baselineMatchScore, 3)}
          </div>
        ))}
      </TechnicalDetails>
    </>
  );
}
