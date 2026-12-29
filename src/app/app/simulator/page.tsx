'use client';

import React, { useMemo, useState } from 'react';
import { Badge, Card } from '@/components/ui';
import { useCandidate } from '@/components/portal/CandidateContext';
import {
  SkillLevelBar,
  TechnicalDetails,
} from '@/components/portal/PortalVisuals';
import {
  getReadinessMeta,
  getRecencyMeta,
  getSkillLevelMeta,
  toPercent,
  toSignedPoints,
} from '@/components/portal/guidance';
import {
  EXPERIMENT_REFERENCE_TIMESTAMP,
  SKILL_DECAY_LAMBDAS,
  SKILL_METADATA,
  TAXONOMY_SKILLS,
} from '@/lib/researchData';
import {
  confidenceToProficiencyLevel,
  projectCapabilityConfidenceDecay,
} from '@/lib/twin/confidence';
import { simulateCounterfactualReadiness } from '@/lib/twin/simulation';
import { toTargetOpportunity } from '@/types/research';
import { formatScore, formatSignedScore } from '@/lib/dashboardUtils';
import styles from '@/components/portal/portal.module.css';

function getFriendlyGoalLabel(score: number): string {
  if (score >= 0.85) return 'Expert level';
  if (score >= 0.70) return 'Strong level';
  if (score >= 0.50) return 'Good level';
  return 'Basic foundation';
}

export default function CandidateSimulatorPage() {
  const { selectedCandidate, opportunities } = useCandidate();
  const { twin } = selectedCandidate;

  const [skillId, setSkillId] = useState<string>('skill-kubernetes');
  const [targetConfidence, setTargetConfidence] = useState<number>(0.80);
  const [horizonMonths, setHorizonMonths] = useState<number>(6);
  const [useTaxonomyLambda, setUseTaxonomyLambda] = useState<boolean>(true);
  const [overrideLambda, setOverrideLambda] = useState<number>(0.20);

  const selectedSkill =
    TAXONOMY_SKILLS.find((s) => s.id === skillId) ?? TAXONOMY_SKILLS[0];
  const allTargetOpps = useMemo(
    () => opportunities.map(toTargetOpportunity),
    [opportunities]
  );

  const simulation = useMemo(() => {
    return simulateCounterfactualReadiness(
      twin,
      {
        skillId: selectedSkill.id,
        skillName: selectedSkill.name,
        projectedProficiency: confidenceToProficiencyLevel(targetConfidence),
        simulatedEvidenceType: 'code_repository',
        timeHorizonMonths: horizonMonths,
      },
      allTargetOpps,
      {
        lambdaDecay: useTaxonomyLambda ? undefined : overrideLambda,
        skillDecayLambdas: SKILL_DECAY_LAMBDAS,
        skillMetadata: SKILL_METADATA,
        simulatedAt: EXPERIMENT_REFERENCE_TIMESTAMP,
        overrideProjectedConfidence: targetConfidence,
      }
    );
  }, [
    twin,
    selectedSkill,
    targetConfidence,
    horizonMonths,
    allTargetOpps,
    useTaxonomyLambda,
    overrideLambda,
  ]);

  const horizonYears = horizonMonths / 12;

  const decayBySkill = useMemo(() => {
    const map = new Map<string, ReturnType<typeof projectCapabilityConfidenceDecay>>();
    for (const cap of twin.demonstratedCapabilities) {
      map.set(
        cap.skillId,
        projectCapabilityConfidenceDecay(cap, horizonYears, {
          lambdaDecay: useTaxonomyLambda
            ? SKILL_DECAY_LAMBDAS[cap.skillId] ?? cap.decayLambda
            : overrideLambda,
        })
      );
    }
    return map;
  }, [twin.demonstratedCapabilities, horizonYears, useTaxonomyLambda, overrideLambda]);

  const averageShift = simulation.projectedReadinessShift;

  return (
    <>
      <div className={styles.pageHeader}>
        <div>
          <div style={{ display: 'flex', gap: '0.5rem', flexWrap: 'wrap', marginBottom: '0.4rem' }}>
            <Badge tone="purple">What-If Career Planner</Badge>
            <Badge tone="neutral">{selectedCandidate.label}</Badge>
          </div>
          <h1 className={styles.pageTitle}>Plan Your Next Move Before You Invest Time</h1>
          <p className={styles.pageSubtitle}>
            Explore how learning a new skill could change your readiness across roles. We also
            account for older skills slowly losing freshness if you don’t keep practicing them.
          </p>
        </div>
      </div>

      {/* Friendly Controls */}
      <Card padding="md" variant="elevated" className={styles.stack}>
        <div>
          <h2 className={styles.cardTitle}>Set Up Your Goal</h2>
          <p className={styles.cardSubtitle}>All changes are temporary previews — nothing is saved</p>
        </div>

        <div className={styles.controlGrid}>
          <div className={styles.controlField}>
            <label className={styles.controlLabelRow} htmlFor="sim-skill-select">
              <span>Which skill do you want to build?</span>
            </label>
            <select
              id="sim-skill-select"
              className={styles.fullSelect}
              value={skillId}
              onChange={(e) => setSkillId(e.target.value)}
            >
              {TAXONOMY_SKILLS.map((skill) => (
                <option key={skill.id} value={skill.id}>
                  {skill.name}
                </option>
              ))}
            </select>
          </div>

          <div className={styles.controlField}>
            <div className={styles.controlLabelRow}>
              <span>How strongly will you prove it?</span>
              <span className={styles.controlValue}>{getFriendlyGoalLabel(targetConfidence)}</span>
            </div>
            <input
              type="range"
              min="0.25"
              max="0.95"
              step="0.05"
              className={styles.slider}
              value={targetConfidence}
              onChange={(e) => setTargetConfidence(parseFloat(e.target.value))}
            />
          </div>

          <div className={styles.controlField}>
            <div className={styles.controlLabelRow}>
              <span>Over how many months?</span>
              <span className={styles.controlValue}>
                {horizonMonths === 0 ? 'Right away' : `${horizonMonths} months`}
              </span>
            </div>
            <input
              type="range"
              min="0"
              max="36"
              step="3"
              className={styles.slider}
              value={horizonMonths}
              onChange={(e) => setHorizonMonths(parseInt(e.target.value, 10))}
            />
          </div>
        </div>

        <div className={styles.adviceBox}>
          <strong>What this scenario tests:</strong> Building{' '}
          <strong>{selectedSkill.name}</strong> to <strong>{getFriendlyGoalLabel(targetConfidence)}</strong>{' '}
          over <strong>{horizonMonths} months</strong>. Across all 3 sample roles, your average readiness
          shifts by <strong>{toSignedPoints(averageShift)}</strong>.
        </div>
      </Card>

      {/* Before → After Role Cards */}
      <div className={styles.kpiGrid3}>
        {simulation.targetOpportunitiesEvaluated.map((item) => {
          const opp = opportunities.find((o) => o.id === item.opportunityId);
          const isPositive = item.difference > 0.005;
          const isNegative = item.difference < -0.005;
          const afterMeta = getReadinessMeta(item.projectedScore);

          return (
            <Card key={item.opportunityId} padding="md" className={styles.stack}>
              <div className={styles.rowBetween}>
                <Badge tone={isPositive ? 'success' : isNegative ? 'warning' : 'neutral'}>
                  {toSignedPoints(item.difference)}
                </Badge>
                <Badge tone={afterMeta.tone}>{afterMeta.label}</Badge>
              </div>
              <h2 style={{ fontSize: '0.98rem', fontWeight: 700, color: 'var(--text-primary)' }}>
                {opp?.title ?? item.opportunityId}
              </h2>

              <div style={{ display: 'flex', flexDirection: 'column', gap: '0.5rem' }}>
                <div>
                  <div className={styles.rowBetween} style={{ fontSize: '0.74rem', color: 'var(--text-muted)', marginBottom: '0.2rem' }}>
                    <span>Before</span>
                    <span>{toPercent(item.baselineScore)}</span>
                  </div>
                  <SkillLevelBar score={item.baselineScore} hasEvidence={item.baselineScore > 0} showPercent={false} />
                </div>
                <div>
                  <div className={styles.rowBetween} style={{ fontSize: '0.74rem', color: 'var(--text-primary)', fontWeight: 600, marginBottom: '0.2rem' }}>
                    <span>Projected After</span>
                    <span>{toPercent(item.projectedScore)}</span>
                  </div>
                  <SkillLevelBar score={item.projectedScore} hasEvidence={item.projectedScore > 0} showPercent={false} />
                </div>
              </div>

              <p style={{ fontSize: '0.76rem', color: 'var(--text-secondary)', lineHeight: 1.45 }}>
                {isPositive
                  ? `Adding ${selectedSkill.name} meaningfully improves your fit for this role.`
                  : isNegative
                    ? 'A small dip appears because other skills age slightly without fresh practice.'
                    : 'Your fit stays about the same because this role relies more on other skills.'}
              </p>
            </Card>
          );
        })}
      </div>

      {/* Projected Skill Snapshot */}
      <Card padding="md" className={styles.stack}>
        <div>
          <h2 className={styles.cardTitle}>How Your Skills Would Look After {horizonMonths} Months</h2>
          <p className={styles.cardSubtitle}>
            Skills you actively build grow stronger; older unpracticed skills gradually lose freshness
          </p>
        </div>

        <div className={styles.tableWrap}>
          <div className={styles.tableScroll}>
            <table className={styles.table}>
              <thead>
                <tr>
                  <th>Skill</th>
                  <th>Now</th>
                  <th>Projected</th>
                  <th>Freshness</th>
                  <th>What Happens</th>
                </tr>
              </thead>
              <tbody>
                {simulation.simulatedCapabilities.map((cap) => {
                  const initialCap = twin.demonstratedCapabilities.find(
                    (c) => c.skillId === cap.skillId
                  );
                  const decayInfo = decayBySkill.get(cap.skillId);
                  const isTarget =
                    cap.skillId === selectedSkill.id &&
                    (!initialCap || cap.evidenceCount > initialCap.evidenceCount);

                  const beforeMeta = getSkillLevelMeta(initialCap?.confidenceScore ?? 0, Boolean(initialCap));
                  const afterMeta = getSkillLevelMeta(cap.confidenceScore, true);
                  const recency = isTarget
                    ? { label: 'Fresh Target', tone: 'success' as const }
                    : getRecencyMeta(decayInfo?.decayMultiplier ?? 1);

                  return (
                    <tr key={cap.id}>
                      <td style={{ fontWeight: 600, color: 'var(--text-primary)' }}>{cap.skillName}</td>
                      <td>
                        <Badge tone={beforeMeta.tone}>{beforeMeta.label}</Badge>
                      </td>
                      <td>
                        <Badge tone={afterMeta.tone}>{afterMeta.label}</Badge>
                      </td>
                      <td>
                        <Badge tone={recency.tone}>{recency.label}</Badge>
                      </td>
                      <td style={{ fontSize: '0.78rem' }}>
                        {isTarget
                          ? 'New project proof added in this scenario'
                          : cap.isDrifting
                            ? 'Consider a refresher project to keep it current'
                            : 'Gradual aging without new practice'}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>
      </Card>

      <TechnicalDetails title="Technical Details (decay velocity λ_k & raw simulation values)">
        <div className={styles.controlGrid}>
          <div className={styles.controlField}>
            <div className={styles.controlLabelRow}>
              <span>{useTaxonomyLambda ? 'Using taxonomy λ_k per skill' : 'Uniform λ override'}</span>
              <span className={styles.controlValue}>
                {useTaxonomyLambda ? 'Per-skill' : formatScore(overrideLambda, 2)}
              </span>
            </div>
            <input
              type="range"
              min="0"
              max="0.5"
              step="0.05"
              className={styles.slider}
              disabled={useTaxonomyLambda}
              value={overrideLambda}
              onChange={(e) => setOverrideLambda(parseFloat(e.target.value))}
            />
            <label className={styles.checkboxLabel}>
              <input
                type="checkbox"
                checked={useTaxonomyLambda}
                onChange={(e) => setUseTaxonomyLambda(e.target.checked)}
              />
              Use skill-specific taxonomy λ_k values
            </label>
          </div>
        </div>
        <div className={styles.formulaBox}>
          targetConfidence={formatScore(targetConfidence, 2)} | horizon={horizonMonths}mo ({formatScore(horizonYears, 2)}yr) | meanShift={formatSignedScore(averageShift, 4)}
        </div>
        {simulation.simulatedCapabilities.map((cap) => {
          const initial = twin.demonstratedCapabilities.find((c) => c.skillId === cap.skillId);
          return (
            <div key={cap.id} className={styles.formulaBox}>
              {cap.skillName}: λ={formatScore(cap.decayLambda, 2)}, before={formatScore(initial?.confidenceScore ?? 0, 4)}, after={formatScore(cap.confidenceScore, 4)}, rawSupport={formatScore(cap.rawSupportSum, 4)}
            </div>
          );
        })}
      </TechnicalDetails>
    </>
  );
}
