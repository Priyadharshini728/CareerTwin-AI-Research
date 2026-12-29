'use client';

import React, { useState, useMemo } from 'react';
import styles from './dashboard.module.css';
import {
  CANDIDATE_WRAPPERS,
  RESEARCH_OPPORTUNITIES,
  SKILL_DECAY_LAMBDAS,
  EXPERIMENT_REFERENCE_TIMESTAMP,
  evaluationTablesData,
  experimentResultsJson,
} from '@/lib/researchData';
import {
  calculateTemporalDecay,
  projectCapabilityConfidenceDecay,
} from '@/lib/twin/confidence';
import { rankSkillImpacts } from '@/lib/twin/impact';
import { toTargetOpportunity } from '@/types/research';
import { formatScore, formatSignedScore, formatPercentage } from '@/lib/dashboardUtils';

export function ExperimentalResultsTab() {
  const tableB = evaluationTablesData.tables.tableB_evidenceQuality;
  const tableC = evaluationTablesData.tables.tableC_temporalDecay;
  const tableE = evaluationTablesData.tables.tableE_skillImpactRanking;

  const exp2 = experimentResultsJson.experiments.experiment2.outputs;
  const exp3 = experimentResultsJson.experiments.experiment3;
  const exp3Out = exp3.outputs;
  const exp3RecentAge =
    (exp3.inputs as { recentElapsedYears?: number }).recentElapsedYears ?? 0.0849;
  const exp3LambdaValues = Object.values(exp3Out.lambdaValuesApplied);
  const exp3MeanLambda =
    exp3LambdaValues.length > 0
      ? exp3LambdaValues.reduce((sum, v) => sum + v, 0) / exp3LambdaValues.length
      : 0.175;
  const exp3EffectiveHalfLife = Math.LN2 / exp3MeanLambda;
  const exp3CcsDropPct =
    exp3Out.candidateCRecent.averageConfidence > 0
      ? ((exp3Out.averageConfidenceDepreciation / exp3Out.candidateCRecent.averageConfidence) * 100)
      : 0;
  const exp3ReadinessDropPct =
    exp3Out.candidateCRecent.readinessScore > 0
      ? ((exp3Out.readinessDepreciation / exp3Out.candidateCRecent.readinessScore) * 100)
      : 0;
  const exp5 = experimentResultsJson.experiments.experiment5.outputs;
  const exp5Top = exp5.rankedInterventions[0];
  const exp5Second = exp5.rankedInterventions[1];
  const exp5Leverage =
    exp5Top && exp5Second && exp5Second.marginalReadinessGain > 0
      ? exp5Top.marginalReadinessGain / exp5Second.marginalReadinessGain
      : 0;

  // Interactive Temporal Decay State
  const [decayYears, setDecayYears] = useState<number>(2.5);
  const [decayLambda, setDecayLambda] = useState<number>(0.20);
  const [useSkillSpecificLambda, setUseSkillSpecificLambda] = useState<boolean>(true);

  // Base capabilities for Candidate C to show dynamic pre-calibration decay
  const candC = CANDIDATE_WRAPPERS[2];

  // Computed per-skill projections using the shared pre-calibration decay engine
  const decayProjections = useMemo(() => {
    return candC.twin.demonstratedCapabilities.map((cap) => {
      const effectiveLambda = useSkillSpecificLambda
        ? SKILL_DECAY_LAMBDAS[cap.skillId] ?? cap.decayLambda
        : decayLambda;
      const projection = projectCapabilityConfidenceDecay(cap, decayYears, {
        lambdaDecay: effectiveLambda,
      });
      return { cap, projection };
    });
  }, [candC.twin.demonstratedCapabilities, decayYears, decayLambda, useSkillSpecificLambda]);

  const meanDecayMultiplier = useMemo(() => {
    if (decayProjections.length === 0) return calculateTemporalDecay(decayYears, decayLambda);
    return (
      decayProjections.reduce((sum, item) => sum + item.projection.decayMultiplier, 0) /
      decayProjections.length
    );
  }, [decayProjections, decayYears, decayLambda]);

  const meanEffectiveLambda = useMemo(() => {
    if (decayProjections.length === 0) return decayLambda;
    return (
      decayProjections.reduce((sum, item) => sum + item.projection.lambdaUsed, 0) /
      decayProjections.length
    );
  }, [decayProjections, decayLambda]);

  const halfLifeYears = meanEffectiveLambda > 0 ? Math.LN2 / meanEffectiveLambda : Infinity;

  // Interactive SIS Ranker State
  const [sisCandidateId, setSisCandidateId] = useState<string>(CANDIDATE_WRAPPERS[2].id); // Candidate C
  const [sisOpportunityId, setSisOpportunityId] = useState<string>(RESEARCH_OPPORTUNITIES[1].id); // Cloud Platform

  const selectedSisCandidate =
    CANDIDATE_WRAPPERS.find((w) => w.id === sisCandidateId) ?? CANDIDATE_WRAPPERS[2];
  const selectedSisOpp =
    RESEARCH_OPPORTUNITIES.find((o) => o.id === sisOpportunityId) ?? RESEARCH_OPPORTUNITIES[1];

  const liveRankedImpacts = useMemo(() => {
    return rankSkillImpacts(selectedSisCandidate.twin, toTargetOpportunity(selectedSisOpp), {
      evaluatedAt: EXPERIMENT_REFERENCE_TIMESTAMP,
    });
  }, [selectedSisCandidate.twin, selectedSisOpp]);

  return (
    <div className={styles.section} role="tabpanel" id="panel-experiments" aria-labelledby="tab-experiments">
      {/* Header */}
      <div className={styles.sectionHeader}>
        <h2 className={styles.sectionTitle}>
          <span>📈</span> Empirical Evidence Quality, Temporal Decay & Skill Impact Leverage
        </h2>
        <p className={styles.sectionDescription}>
          Visualizing mathematical sensitivity analysis across three foundational axes: artifact verifiability quality (EXP-02),
          exponential temporal decay dynamics (EXP-03), and marginal readiness leverage under the Skill Impact Score (EXP-05).
        </p>
      </div>

      {/* Part 1: Evidence Verifiability Quality (Figure 1 & Table B) */}
      <div className={styles.figureCard}>
        <div className={styles.figureHeader}>
          <div>
            <span className={styles.figureTag}>Figure 1 • Experiment 2 (Quality Sensitivity)</span>
            <h3 className={styles.figureTitle}>Evidence Verifiability V(e) vs. Capability Confidence Score (CCS)</h3>
          </div>
          <span className={styles.statusPill}>Verified Sensitivity</span>
        </div>
        <div className={styles.figureImageContainer}>
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src="/figures/fig1_evidence_quality_vs_ccs.png"
            alt="Figure 1: Mean Evidence Verifiability vs Capability Confidence Score"
            className={styles.figureImage}
          />
        </div>
        <div className={styles.figureFooter}>
          <div className={styles.figureCaption}>
            <strong>Figure 1 Description:</strong> Plots Candidate A (zero evidence, V=0.000, CCS=0.000), Candidate B (student capstone,
            unweighted mean V={formatScore(exp2.candidateBModerate.averageVerifiability, 3)}, CCS={formatScore(exp2.candidateBModerate.averageConfidence, 3)}),
            and Candidate C (hardened production, unweighted mean V={formatScore(exp2.candidateCStrong.averageVerifiability, 3)}, CCS={formatScore(exp2.candidateCStrong.averageConfidence, 3)}).
          </div>
          <div className={styles.figureTakeaway}>
            <strong>Key Scientific Takeaway:</strong> Asymptotic calibration Ψ(x) compounds multi-source evidence verifiability non-linearly.
            Moderate capstone evidence falls short of Senior Backend role thresholds (θ ≥ 0.60 across requirements; up to 0.75 for Distributed Systems),
            yielding M={formatScore(exp2.candidateBModerate.readinessScore, 3)}, while production-grade artifacts drive CCS to{' '}
            {formatScore(exp2.candidateCStrong.averageConfidence, 3)} (+{formatScore(exp2.confidenceGainFromStrongEvidence * 100, 1)} percentage points)
            and achieve role readiness M={formatScore(exp2.candidateCStrong.readinessScore, 3)}.
          </div>
        </div>
      </div>

      {/* Table B Data Card */}
      <div className={styles.tableCard}>
        <div className={styles.tableHeaderBar}>
          <div>
            <h3 className={styles.tableTitle}>Table B: Evidence Quality Sensitivity Benchmark</h3>
            <span className={styles.tableSubtitle}>
              Quantitative comparison of introductory capstone evidence versus production-grade artifacts. Mean verifiability and mean relevance are unweighted arithmetic means across evidence artifacts.
            </span>
          </div>
        </div>
        <div className={styles.tableResponsive}>
          <table className={styles.dataTable}>
            <thead>
              <tr>
                <th>Candidate Profile</th>
                <th>Evidence Tier</th>
                <th>Mean Verifiability V(e)</th>
                <th>Mean Relevance R(e)</th>
                <th>Mean CCS σ</th>
                <th>Career Readiness M</th>
                <th>Quality Gain CCS (Δσ)</th>
                <th>Quality Gain Readiness (ΔM)</th>
              </tr>
            </thead>
            <tbody>
              {tableB.map((row) => (
                <tr key={row.candidate}>
                  <td style={{ fontWeight: 600, color: 'var(--text-primary)' }}>{row.candidate}</td>
                  <td>{row.evidenceTier}</td>
                  <td className={styles.monoVal}>{formatScore(row.meanVerifiability, 3)}</td>
                  <td className={styles.monoVal}>{formatScore(row.meanRelevance, 3)}</td>
                  <td className={styles.monoVal} style={{ color: 'var(--accent-cyan)' }}>
                    {formatScore(row.meanCCS, 3)}
                  </td>
                  <td className={styles.monoVal} style={{ color: '#34d399', fontWeight: 700 }}>
                    {formatScore(row.readinessScore, 3)}
                  </td>
                  <td className={styles.monoVal}>{formatSignedScore(row.qualityGainCCS, 3)}</td>
                  <td className={styles.monoVal}>{formatSignedScore(row.qualityGainReadiness, 3)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* =========================================================================
          INTERACTIVE TEMPORAL DECAY SIMULATOR
         ========================================================================= */}
      <div className={styles.interactivePanel} style={{ marginTop: '1rem' }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '0.5rem' }}>
          <div>
            <span className={styles.mathCardTag}>Interactive Sandbox</span>
            <h3 style={{ fontSize: '1.15rem', fontWeight: 700, color: 'var(--text-primary)', marginTop: '0.2rem' }}>
              Real-Time Temporal Decay Explorer: D(Δt) = exp(-λ · Δt)
            </h3>
          </div>
          <span className={styles.statusPill}>
            <span className={styles.statusPulse} />
            Live Mathematical Operator
          </span>
        </div>

        <div className={styles.controlsGrid}>
          <div className={styles.controlField}>
            <label className={styles.controlLabel}>
              <span>Elapsed Time (Δt)</span>
              <span className={styles.controlValueBadge}>{formatScore(decayYears, 1)} Years</span>
            </label>
            <input
              type="range"
              min="0.0"
              max="8.0"
              step="0.5"
              className={styles.sliderControl}
              value={decayYears}
              onChange={(e) => setDecayYears(parseFloat(e.target.value))}
            />
            <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.7rem', color: 'var(--text-muted)' }}>
              <span>0 yr (Fresh)</span>
              <span>
                {formatScore(halfLifeYears, 2)} yr ({useSkillSpecificLambda ? 'ln(2)/mean λ' : 'uniform t½'})
              </span>
              <span>8 yr (Decayed)</span>
            </div>
          </div>

          <div className={styles.controlField}>
            <label className={styles.controlLabel}>
              <span>{useSkillSpecificLambda ? 'Taxonomy λ (Per-Skill)' : 'Uniform Override λ'}</span>
              <span className={styles.controlValueBadge}>
                {useSkillSpecificLambda
                  ? `Mean ${formatScore(meanEffectiveLambda, 2)} / yr`
                  : `${formatScore(decayLambda, 2)} / yr`}
              </span>
            </label>
            <input
              type="range"
              min="0.05"
              max="0.40"
              step="0.05"
              className={styles.sliderControl}
              value={decayLambda}
              disabled={useSkillSpecificLambda}
              onChange={(e) => setDecayLambda(parseFloat(e.target.value))}
            />
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', fontSize: '0.7rem', color: 'var(--text-muted)' }}>
              <label style={{ display: 'inline-flex', alignItems: 'center', gap: '0.35rem', cursor: 'pointer' }}>
                <input
                  type="checkbox"
                  checked={useSkillSpecificLambda}
                  onChange={(e) => setUseSkillSpecificLambda(e.target.checked)}
                />
                Use skill-specific λ (taxonomy)
              </label>
              <span>{useSkillSpecificLambda ? 'SQL 0.10 • Python 0.15 • Dist. Sys 0.20 • Docker 0.25' : '0.05–0.40 uniform override'}</span>
            </div>
          </div>
        </div>

        {/* Dynamic Multiplier & Half-Life Output */}
        <div className={styles.simResultsGrid}>
          <div className={styles.simResultCard}>
            <span className={styles.miniMetricLabel}>
              {useSkillSpecificLambda ? 'Mean Decay Multiplier D(Δt)' : 'Decay Multiplier D(Δt)'}
            </span>
            <span className={styles.monoVal} style={{ fontSize: '1.4rem', color: '#f59e0b' }}>
              {formatScore(meanDecayMultiplier, 4)}
            </span>
            <span style={{ fontSize: '0.75rem', color: 'var(--text-secondary)' }}>
              Remaining Raw Weight: {formatPercentage(meanDecayMultiplier, 1)}
            </span>
          </div>

          <div className={styles.simResultCard}>
            <span className={styles.miniMetricLabel}>
              {useSkillSpecificLambda ? 'Effective Half-Life (ln(2) / mean λ)' : 'Obsolescence Half-Life (t½)'}
            </span>
            <span className={styles.monoVal} style={{ fontSize: '1.4rem', color: 'var(--accent-cyan)' }}>
              {formatScore(halfLifeYears, 2)} Years
            </span>
            <span style={{ fontSize: '0.75rem', color: 'var(--text-secondary)' }}>
              {useSkillSpecificLambda
                ? `ln(2) / ${formatScore(meanEffectiveLambda, 3)} (distinct from mean of per-skill t½)`
                : `ln(2) / ${formatScore(meanEffectiveLambda, 2)} = ${formatScore(halfLifeYears, 2)}`}
            </span>
          </div>

          <div className={styles.simResultCard}>
            <span className={styles.miniMetricLabel}>Raw Support Depreciation</span>
            <span className={styles.monoVal} style={{ fontSize: '1.4rem', color: '#fb7185' }}>
              -{formatPercentage(1 - meanDecayMultiplier, 1)}
            </span>
            <span style={{ fontSize: '0.75rem', color: 'var(--text-secondary)' }}>
              Applied Before Ψ(x) Calibration
            </span>
          </div>
        </div>

        {/* Dynamic Skill Depreciation Table */}
        <div style={{ marginTop: '0.5rem' }}>
          <span style={{ fontSize: '0.8rem', fontWeight: 700, textTransform: 'uppercase', color: 'var(--text-muted)' }}>
            Pre-Calibration Decay Projection on Candidate C: CCS&apos; = Ψ(x · exp(-λ · Δt))
          </span>
          <div className={styles.tableResponsive} style={{ marginTop: '0.4rem' }}>
            <table className={styles.dataTable}>
              <thead>
                <tr>
                  <th>Competency</th>
                  <th>Baseline CCS (t_ref)</th>
                  <th>Skill λ</th>
                  <th>Applied D(Δt)</th>
                  <th>Raw x → x&apos;</th>
                  <th>Projected CCS Ψ(x&apos;)</th>
                  <th>Senior Role Threshold (θ=0.70)</th>
                </tr>
              </thead>
              <tbody>
                {decayProjections.map(({ cap, projection }) => {
                  const isAboveThreshold = projection.confidenceAfter >= 0.70;

                  return (
                    <tr key={cap.id}>
                      <td style={{ fontWeight: 600, color: 'var(--text-primary)' }}>{cap.skillName}</td>
                      <td className={styles.monoVal}>{formatScore(projection.confidenceBefore, 3)}</td>
                      <td className={styles.monoVal}>{formatScore(projection.lambdaUsed, 2)}</td>
                      <td className={styles.monoVal} style={{ color: '#f59e0b' }}>
                        {formatScore(projection.decayMultiplier, 3)}
                      </td>
                      <td className={styles.monoVal} style={{ fontSize: '0.78rem', color: 'var(--text-secondary)' }}>
                        {formatScore(projection.rawSupportBefore, 3)} → {formatScore(projection.rawSupportAfter, 3)}
                      </td>
                      <td className={styles.monoVal} style={{ color: isAboveThreshold ? '#34d399' : '#fb7185', fontWeight: 700 }}>
                        {formatScore(projection.confidenceAfter, 3)}
                      </td>
                      <td>
                        {isAboveThreshold ? (
                          <span className={`${styles.statusBadge} ${styles.badgeFulfilled}`}>
                            Above Threshold
                          </span>
                        ) : (
                          <span className={`${styles.statusBadge} ${styles.badgeUnverified}`}>
                            Fell Below Senior Criteria
                          </span>
                        )}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>
      </div>

      {/* Part 2: Temporal Decay Trajectory (Figure 2 & Table C) */}
      <div className={styles.figureCard} style={{ marginTop: '1rem' }}>
        <div className={styles.figureHeader}>
          <div>
            <span className={styles.figureTag}>Figure 2 • Experiment 3 (Per-Skill Temporal Decay)</span>
            <h3 className={styles.figureTitle}>Exponential Capability Depreciation over 5-Year Horizon</h3>
          </div>
          <span className={styles.statusPill}>
            Effective t½ (mean λ={formatScore(exp3MeanLambda, 3)}) = {formatScore(exp3EffectiveHalfLife, 2)} yr
          </span>
        </div>
        <div className={styles.figureImageContainer}>
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src="/figures/fig2_temporal_decay_trajectory.png"
            alt="Figure 2: Temporal Decay Trajectory D(Δt) over 5 years"
            className={styles.figureImage}
          />
        </div>
        <div className={styles.figureFooter}>
          <div className={styles.figureCaption}>
            <strong>Figure 2 Description:</strong> Compares Candidate C (fresh evidence, age Δt ≈ {formatScore(exp3RecentAge, 3)} years / 31 days)
            against Candidate D (identical artifact quality and weights, recorded {formatScore(exp3Out.elapsedYears, 2)} years prior) under{' '}
            <strong>per-skill taxonomy decay velocities λ_k</strong> (SQL: 0.10, Python: 0.15, Distributed Systems: 0.20, Docker: 0.25; four-skill mean λ = {formatScore(exp3MeanLambda, 3)}/yr).
            The effective half-life computed as ln(2) / mean λ is {formatScore(exp3EffectiveHalfLife, 2)} years (not the arithmetic mean of individual skill half-lives).
            For comparison, a uniform reference λ = 0.20/yr yields half-life 3.47 years.
          </div>
          <div className={styles.figureTakeaway}>
            <strong>Key Scientific Takeaway:</strong> Over {formatScore(exp3Out.elapsedYears, 2)} years without updates under per-skill λ_k,
            mean decay reduces raw support from D = {formatScore(exp3Out.candidateCRecent.averageDecayMultiplier, 4)} to{' '}
            {formatScore(exp3Out.candidateDStale.averageDecayMultiplier, 4)} (-{formatScore((1 - exp3Out.candidateDStale.averageDecayMultiplier) * 100, 1)}% raw weight).
            This lowers mean CCS from {formatScore(exp3Out.candidateCRecent.averageConfidence, 3)} to{' '}
            {formatScore(exp3Out.candidateDStale.averageConfidence, 3)} (-{formatScore(exp3CcsDropPct, 1)}%), reducing role readiness from{' '}
            {formatScore(exp3Out.candidateCRecent.readinessScore, 3)} to {formatScore(exp3Out.candidateDStale.readinessScore, 3)} (-{formatScore(exp3ReadinessDropPct, 1)}% loss).
            Conventional keyword matching misses this depreciation entirely.
          </div>
        </div>
      </div>

      {/* Table C Data Card */}
      <div className={styles.tableCard}>
        <div className={styles.tableHeaderBar}>
          <div>
            <h3 className={styles.tableTitle}>
              Table C: Temporal Decay Benchmark (Per-Skill λ_k; mean λ = {formatScore(exp3MeanLambda, 3)}/yr)
            </h3>
            <span className={styles.tableSubtitle}>
              Isolating temporal depreciation using per-skill taxonomy velocities (SQL 0.10, Python 0.15, Distributed Systems 0.20, Docker 0.25; ln(2)/mean λ = {formatScore(exp3EffectiveHalfLife, 2)} yr vs. uniform reference λ = 0.20/yr → 3.47 yr).
            </span>
          </div>
        </div>
        <div className={styles.tableResponsive}>
          <table className={styles.dataTable}>
            <thead>
              <tr>
                <th>Candidate Condition</th>
                <th>Evidence Age (Years)</th>
                <th>Mean Skill λ (/yr)</th>
                <th>Mean Decay D(Δt)</th>
                <th>Mean CCS σ</th>
                <th>Readiness Score M</th>
                <th>Confidence Loss (Δσ)</th>
                <th>Readiness Loss (ΔM)</th>
              </tr>
            </thead>
            <tbody>
              {tableC.map((row) => (
                <tr key={row.candidate}>
                  <td style={{ fontWeight: 600, color: 'var(--text-primary)' }}>{row.candidate}</td>
                  <td className={styles.monoVal}>{formatScore(row.evidenceAgeYears, 3)}</td>
                  <td className={styles.monoVal}>{formatScore(row.decayLambda, 3)}</td>
                  <td className={styles.monoVal}>{formatScore(row.theoreticalDecayMultiplier, 4)}</td>
                  <td className={styles.monoVal} style={{ color: 'var(--accent-cyan)' }}>
                    {formatScore(row.meanCCS, 3)}
                  </td>
                  <td className={styles.monoVal} style={{ color: '#34d399', fontWeight: 700 }}>
                    {formatScore(row.readinessScore, 3)}
                  </td>
                  <td className={styles.monoVal} style={{ color: '#fb7185' }}>
                    {formatSignedScore(-row.confidenceDepreciation, 3)}
                  </td>
                  <td className={styles.monoVal} style={{ color: '#fb7185' }}>
                    {formatSignedScore(-row.readinessDepreciation, 3)}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* =========================================================================
          INTERACTIVE LIVE SIS RANKER
         ========================================================================= */}
      <div className={styles.interactivePanel} style={{ marginTop: '1rem' }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '0.5rem' }}>
          <div>
            <span className={styles.mathCardTag}>Interactive Sandbox</span>
            <h3 style={{ fontSize: '1.15rem', fontWeight: 700, color: 'var(--text-primary)', marginTop: '0.2rem' }}>
              Live Skill Impact Score (SIS) Calculator: SIS = M(T ∪ &#123;k*&#125;, O) - M(T, O)
            </h3>
          </div>
          <span className={styles.statusPill}>
            <span className={styles.statusPulse} />
            Marginal Derivative Engine
          </span>
        </div>

        <div className={styles.controlsGrid}>
          <div className={styles.controlField}>
            <label className={styles.controlLabel}>Select Candidate</label>
            <select
              className={styles.selectControl}
              value={sisCandidateId}
              onChange={(e) => setSisCandidateId(e.target.value)}
            >
              {CANDIDATE_WRAPPERS.map((w) => (
                <option key={w.id} value={w.id}>
                  {w.label}
                </option>
              ))}
            </select>
          </div>

          <div className={styles.controlField}>
            <label className={styles.controlLabel}>Select Target Opportunity Role</label>
            <select
              className={styles.selectControl}
              value={sisOpportunityId}
              onChange={(e) => setSisOpportunityId(e.target.value)}
            >
              {RESEARCH_OPPORTUNITIES.map((o) => (
                <option key={o.id} value={o.id}>
                  {o.title}
                </option>
              ))}
            </select>
          </div>
        </div>

        {/* Live Ranked Interventions */}
        <div className={styles.tableResponsive} style={{ marginTop: '0.5rem' }}>
          <table className={styles.dataTable}>
            <thead>
              <tr>
                <th>Priority Rank</th>
                <th>Target Competency</th>
                <th>Baseline Readiness</th>
                <th>Projected Readiness M&apos;</th>
                <th>Marginal Gain SIS (ΔM)</th>
                <th>Verified Delta</th>
                <th>Risk Extinction</th>
                <th>Formula Breakdown</th>
              </tr>
            </thead>
            <tbody>
              {liveRankedImpacts.length === 0 ? (
                <tr>
                  <td colSpan={8} style={{ textAlign: 'center', padding: '1.5rem', color: 'var(--text-muted)' }}>
                    All requirements in this role are already fulfilled by the selected candidate!
                  </td>
                </tr>
              ) : (
                liveRankedImpacts.map((impact, idx) => (
                  <tr key={impact.skillId}>
                    <td className={styles.monoVal}>
                      <span
                        style={{
                          padding: '0.2rem 0.55rem',
                          borderRadius: 'var(--radius-sm)',
                          background: idx === 0 ? 'rgba(0, 210, 255, 0.2)' : 'rgba(255, 255, 255, 0.05)',
                          color: idx === 0 ? 'var(--accent-cyan)' : 'inherit',
                          fontWeight: 800,
                        }}
                      >
                        #{idx + 1}
                      </span>
                    </td>
                    <td style={{ fontWeight: 600, color: 'var(--text-primary)' }}>{impact.skillName}</td>
                    <td className={styles.monoVal}>{formatScore(impact.baselineReadinessScore, 3)}</td>
                    <td className={styles.monoVal} style={{ color: '#34d399', fontWeight: 700 }}>
                      {formatScore(impact.projectedReadinessScore, 3)}
                    </td>
                    <td className={styles.monoVal} style={{ color: 'var(--accent-cyan)', fontWeight: 800 }}>
                      {formatSignedScore(impact.marginalReadinessGain, 3)}
                    </td>
                    <td className={styles.monoVal}>{formatSignedScore(impact.verifiedScoreDelta, 3)}</td>
                    <td className={styles.monoVal} style={{ color: '#86efac' }}>
                      {formatSignedScore(-impact.riskScoreReduction, 3)}
                    </td>
                    <td style={{ fontSize: '0.75rem', fontFamily: 'var(--font-mono)', color: 'var(--text-secondary)' }}>
                      {impact.calculationBreakdown.marginalDeltaFormula}
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Part 3: Skill Impact Score (SIS) Leverage (Figure 4 & Table E) */}
      <div className={styles.figureCard} style={{ marginTop: '1rem' }}>
        <div className={styles.figureHeader}>
          <div>
            <span className={styles.figureTag}>Figure 4 • Experiment 5 (Marginal Leverage)</span>
            <h3 className={styles.figureTitle}>Skill Impact Score (SIS) Ranking for Cloud Platform Engineer</h3>
          </div>
          <span className={styles.statusPill}>Marginal Derivative</span>
        </div>
        <div className={styles.figureImageContainer}>
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src="/figures/fig4_skill_impact_leverage.png"
            alt="Figure 4: Skill Impact Score Ranking and Marginal Readiness Gains"
            className={styles.figureImage}
          />
        </div>
        <div className={styles.figureFooter}>
          <div className={styles.figureCaption}>
            <strong>Figure 4 Description:</strong> Evaluates Candidate C against the Cloud Platform Engineer role (baseline readiness M = {formatScore(exp5.baselineReadinessScore, 3)}).
            Ranks candidate intervention options: Acquiring advanced Kubernetes (threshold 0.75, weight 2.5) vs. Reinforcing Docker (threshold 0.70, weight 1.5).
          </div>
          <div className={styles.figureTakeaway}>
            <strong>Key Scientific Takeaway:</strong> Acquiring {exp5Top?.skillName} achieves SIS = {formatSignedScore(exp5Top?.marginalReadinessGain, 3)} (raising readiness to M&apos; = {formatScore(exp5Top?.projectedReadinessScore, 3)}), providing
            <strong> {formatScore(exp5Leverage, 2)}× greater leverage</strong> than reinforcing {exp5Second?.skillName} (SIS = {formatSignedScore(exp5Second?.marginalReadinessGain, 3)}). This superior leverage arises because Kubernetes satisfies
            a dominant unfulfilled requirement while simultaneously extinguishing an unverified risk penalty.
          </div>
        </div>
      </div>

      {/* Table E Data Card */}
      <div className={styles.tableCard}>
        <div className={styles.tableHeaderBar}>
          <div>
            <h3 className={styles.tableTitle}>Table E: Skill Impact Score (SIS) Intervention Ranking</h3>
            <span className={styles.tableSubtitle}>
              Quantitative prioritization of candidate learning milestones based on marginal readiness gain ΔM.
            </span>
          </div>
        </div>
        <div className={styles.tableResponsive}>
          <table className={styles.dataTable}>
            <thead>
              <tr>
                <th>Priority Rank</th>
                <th>Target Skill Intervention</th>
                <th>Baseline Readiness</th>
                <th>Projected Readiness M&apos;</th>
                <th>Marginal Gain SIS (ΔM)</th>
                <th>Verified Delta</th>
                <th>Risk Penalty Reduction</th>
                <th>Recommended Artifact Provenance</th>
              </tr>
            </thead>
            <tbody>
              {tableE.map((row) => (
                <tr key={row.skillId}>
                  <td className={styles.monoVal}>
                    <span
                      style={{
                        padding: '0.2rem 0.6rem',
                        borderRadius: 'var(--radius-sm)',
                        background: row.rank === 1 ? 'rgba(0, 210, 255, 0.2)' : 'rgba(255, 255, 255, 0.05)',
                        color: row.rank === 1 ? 'var(--accent-cyan)' : 'inherit',
                        fontWeight: 800,
                      }}
                    >
                      #{row.rank}
                    </span>
                  </td>
                  <td style={{ fontWeight: 600, color: 'var(--text-primary)' }}>{row.skillName}</td>
                  <td className={styles.monoVal}>{formatScore(row.baselineReadiness, 3)}</td>
                  <td className={styles.monoVal} style={{ color: '#34d399', fontWeight: 700 }}>
                    {formatScore(row.projectedReadiness, 3)}
                  </td>
                  <td className={styles.monoVal} style={{ color: 'var(--accent-cyan)', fontWeight: 800 }}>
                    {formatSignedScore(row.marginalReadinessGain_SIS, 3)}
                  </td>
                  <td className={styles.monoVal}>{formatSignedScore(row.verifiedScoreDelta, 3)}</td>
                  <td className={styles.monoVal} style={{ color: '#86efac' }}>
                    {formatSignedScore(-row.riskScoreReduction, 3)}
                  </td>
                  <td style={{ textTransform: 'capitalize' }}>
                    {row.recommendedEvidenceType.replace(/_/g, ' ')}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
