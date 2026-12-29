'use client';

import React, { useState, useMemo } from 'react';
import styles from './dashboard.module.css';
import {
  CANDIDATE_WRAPPERS,
  RESEARCH_OPPORTUNITIES,
  SKILL_DECAY_LAMBDAS,
  EXPERIMENT_REFERENCE_TIMESTAMP,
} from '@/lib/researchData';
import { calculateCareerReadiness } from '@/lib/twin/matching';
import {
  calculateElapsedYears,
  calculateTemporalDecay,
  confidenceToProficiencyLevel,
} from '@/lib/twin/confidence';
import { toTargetOpportunity } from '@/types/research';
import {
  formatScore,
  formatPercentage,
  formatDate,
  getGapStatusBadge,
} from '@/lib/dashboardUtils';

export function CapabilityAnalysisTab() {
  const [selectedCandidateId, setSelectedCandidateId] = useState<string>(
    CANDIDATE_WRAPPERS[2].id // Default to Candidate C (Strong Evidence)
  );
  const [selectedOpportunityId, setSelectedOpportunityId] = useState<string>(
    RESEARCH_OPPORTUNITIES[0].id // Senior Backend
  );

  // Interactive Matching Weights State
  const [showWeightSliders, setShowWeightSliders] = useState<boolean>(false);
  const [weightAlpha, setWeightAlpha] = useState<number>(0.70);
  const [weightBeta, setWeightBeta] = useState<number>(0.30);
  const [weightGamma, setWeightGamma] = useState<number>(0.20);

  const selectedWrapper =
    CANDIDATE_WRAPPERS.find((w) => w.id === selectedCandidateId) ??
    CANDIDATE_WRAPPERS[0];
  const selectedOpportunity =
    RESEARCH_OPPORTUNITIES.find((o) => o.id === selectedOpportunityId) ??
    RESEARCH_OPPORTUNITIES[0];

  const evalResult = selectedWrapper.evaluations[selectedOpportunity.id];
  const baseline = evalResult?.baseline;
  const gaps = evalResult?.gaps;

  // Live dynamic readiness calculation with current weights
  const dynamicReadiness = useMemo(() => {
    return calculateCareerReadiness(
      selectedWrapper.twin,
      toTargetOpportunity(selectedOpportunity),
      {
        weights: { alpha: weightAlpha, beta: weightBeta, gamma: weightGamma },
        evaluatedAt: EXPERIMENT_REFERENCE_TIMESTAMP,
      }
    );
  }, [selectedWrapper.twin, selectedOpportunity, weightAlpha, weightBeta, weightGamma]);

  const handleResetWeights = () => {
    setWeightAlpha(0.70);
    setWeightBeta(0.30);
    setWeightGamma(0.20);
  };

  // Build a mapped lookup of demonstrated capabilities by skillId
  const demonstratedMap = new Map(
    selectedWrapper.twin.demonstratedCapabilities.map((cap) => [cap.skillId, cap])
  );

  return (
    <div className={styles.section} role="tabpanel" id="panel-capabilities" aria-labelledby="tab-capabilities">
      {/* Section Header */}
      <div className={styles.sectionHeader}>
        <h2 className={styles.sectionTitle}>
          <span>👤</span> Candidate Capability & Evidence-Provenance Analysis
        </h2>
        <p className={styles.sectionDescription}>
          Inspect individual synthetic candidate career twins. Compare self-declared resume claims against
          demonstrated capability nodes grounded in empirical evidence, with granular verifiability and recency factor breakdowns.
        </p>
      </div>

      {/* Selectors Bar */}
      <div className={styles.selectorBar}>
        <div className={styles.selectorGroup}>
          <span className={styles.selectorLabel}>Select Candidate Profile:</span>
          <div className={styles.pillGroup} role="radiogroup" aria-label="Candidate profile selector">
            {CANDIDATE_WRAPPERS.map((wrapper) => {
              const isActive = wrapper.id === selectedCandidateId;
              return (
                <button
                  key={wrapper.id}
                  role="radio"
                  aria-checked={isActive}
                  className={`${styles.pillButton} ${isActive ? styles.pillButtonActive : ''}`}
                  onClick={() => setSelectedCandidateId(wrapper.id)}
                >
                  {wrapper.label}
                </button>
              );
            })}
          </div>
        </div>

        <div className={styles.selectorGroup}>
          <span className={styles.selectorLabel}>Evaluate Against Role:</span>
          <div className={styles.pillGroup} role="radiogroup" aria-label="Target opportunity role selector">
            {RESEARCH_OPPORTUNITIES.map((opp) => {
              const isActive = opp.id === selectedOpportunityId;
              return (
                <button
                  key={opp.id}
                  role="radio"
                  aria-checked={isActive}
                  className={`${styles.pillButton} ${isActive ? styles.pillButtonActive : ''}`}
                  onClick={() => setSelectedOpportunityId(opp.id)}
                >
                  {opp.title}
                </button>
              );
            })}
          </div>
        </div>
      </div>

      {/* Candidate Profile Hero Card */}
      <div className={styles.candidateHero}>
        <div className={styles.candidateInfo}>
          <span className={styles.candidateTierBadge}>{selectedWrapper.tier}</span>
          <h3 className={styles.candidateName}>{selectedWrapper.label}</h3>
          <p className={styles.candidateBio}>{selectedWrapper.description}</p>
          <div className={styles.candidateMetricsRow}>
            <div className={styles.miniMetric}>
              <span className={styles.miniMetricLabel}>Declared Skills</span>
              <span className={styles.miniMetricVal}>{selectedWrapper.candidate.declaredSkills.length}</span>
            </div>
            <div className={styles.miniMetric}>
              <span className={styles.miniMetricLabel}>Demonstrated Nodes</span>
              <span className={styles.miniMetricVal}>
                {selectedWrapper.twin.demonstratedCapabilities.length}
              </span>
            </div>
            <div className={styles.miniMetric}>
              <span className={styles.miniMetricLabel}>Evidence Artifacts</span>
              <span className={styles.miniMetricVal}>
                {selectedWrapper.candidate.evidenceList.length}
              </span>
            </div>
          </div>
        </div>

        {/* Readiness vs Baseline Comparison Box */}
        <div className={styles.comparisonBox}>
          <div className={styles.comparisonTitle}>
            <span>Role Match Evaluation against: {selectedOpportunity.title}</span>
            <button
              onClick={() => setShowWeightSliders(!showWeightSliders)}
              className={styles.pillButton}
              style={{ fontSize: '0.75rem', padding: '0.25rem 0.6rem' }}
            >
              {showWeightSliders ? 'Hide Weights ✕' : '⚙️ Tuning Weights (α, β, γ)'}
            </button>
          </div>

          <div className={styles.scoresComparisonGrid}>
            <div className={`${styles.scoreItem} ${styles.baselineScoreItem}`}>
              <div className={styles.scoreHeader}>
                <span className={styles.scoreHeaderTitle}>Keyword Baseline Match</span>
                <span style={{ fontSize: '0.7rem', color: '#f87171' }}>Reference ATS</span>
              </div>
              <div className={styles.scoreBigVal}>
                {baseline ? formatScore(baseline.baselineMatchScore, 3) : 'Unavailable'}
              </div>
              <div className={styles.scoreAnnotation}>
                {baseline?.baselineMatchScore === 1.0
                  ? 'Gives 100% full match purely based on keyword presence in declared resume.'
                  : 'Computed from keyword overlap without evidence verification.'}
              </div>
            </div>

            <div className={`${styles.scoreItem} ${styles.proposedScoreItem}`}>
              <div className={styles.scoreHeader}>
                <span className={styles.scoreHeaderTitle}>CareerTwin Readiness M(T, O)</span>
                <span style={{ fontSize: '0.7rem', color: 'var(--accent-cyan)' }}>Proposed Model</span>
              </div>
              <div className={styles.scoreBigVal}>
                {formatScore(dynamicReadiness.overallMatchScore, 3)}
              </div>
              <div className={styles.scoreAnnotation}>
                Verified ({formatScore(weightAlpha, 2)}×): {formatScore(dynamicReadiness.verifiedCapabilityScore, 2)} • Potential ({formatScore(weightBeta, 2)}×):{' '}
                {formatScore(dynamicReadiness.potentialScore, 2)} • Risk ({formatScore(weightGamma, 2)}×):{' '}
                {formatScore(dynamicReadiness.unverifiedRiskScore, 2)}
              </div>
            </div>
          </div>

          {/* Interactive Weights Sensitivity Sliders */}
          {showWeightSliders && (
            <div className={styles.weightSliderContainer}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                <span style={{ fontSize: '0.75rem', fontWeight: 700, textTransform: 'uppercase', color: 'var(--accent-cyan)' }}>
                  Interactive Matching Formula Weights: M = α·Match_ver + β·Match_pot - γ·Risk_unver
                </span>
                <button
                  onClick={handleResetWeights}
                  style={{
                    background: 'none',
                    border: 'none',
                    color: 'var(--text-muted)',
                    fontSize: '0.75rem',
                    cursor: 'pointer',
                    textDecoration: 'underline',
                  }}
                >
                  Reset Defaults (0.70 / 0.30 / 0.20)
                </button>
              </div>

              <div className={styles.weightRow}>
                <span style={{ fontSize: '0.8rem', color: 'var(--text-secondary)' }}>Verified Weight (α):</span>
                <input
                  type="range"
                  min="0.0"
                  max="1.0"
                  step="0.05"
                  className={styles.sliderControl}
                  value={weightAlpha}
                  onChange={(e) => setWeightAlpha(parseFloat(e.target.value))}
                />
                <span className={styles.monoVal} style={{ fontSize: '0.85rem' }}>{formatScore(weightAlpha, 2)}</span>
              </div>

              <div className={styles.weightRow}>
                <span style={{ fontSize: '0.8rem', color: 'var(--text-secondary)' }}>Potential Weight (β):</span>
                <input
                  type="range"
                  min="0.0"
                  max="1.0"
                  step="0.05"
                  className={styles.sliderControl}
                  value={weightBeta}
                  onChange={(e) => setWeightBeta(parseFloat(e.target.value))}
                />
                <span className={styles.monoVal} style={{ fontSize: '0.85rem' }}>{formatScore(weightBeta, 2)}</span>
              </div>

              <div className={styles.weightRow}>
                <span style={{ fontSize: '0.8rem', color: 'var(--text-secondary)' }}>Risk Penalty (γ):</span>
                <input
                  type="range"
                  min="0.0"
                  max="1.0"
                  step="0.05"
                  className={styles.sliderControl}
                  value={weightGamma}
                  onChange={(e) => setWeightGamma(parseFloat(e.target.value))}
                />
                <span className={styles.monoVal} style={{ fontSize: '0.85rem' }}>{formatScore(weightGamma, 2)}</span>
              </div>

              <div style={{ fontSize: '0.75rem', fontFamily: 'var(--font-mono)', color: '#38bdf8', background: 'rgba(0, 0, 0, 0.3)', padding: '0.5rem 0.75rem', borderRadius: 'var(--radius-sm)' }}>
                Live Formula: M = ({formatScore(weightAlpha, 2)} × {formatScore(dynamicReadiness.verifiedCapabilityScore, 3)}) + ({formatScore(weightBeta, 2)} × {formatScore(dynamicReadiness.potentialScore, 3)}) - ({formatScore(weightGamma, 2)} × {formatScore(dynamicReadiness.unverifiedRiskScore, 3)}) = {formatScore(dynamicReadiness.overallMatchScore, 3)}
              </div>
            </div>
          )}
        </div>
      </div>

      {/* Declared vs Demonstrated Capabilities Breakdown Table */}
      <div className={styles.tableCard}>
        <div className={styles.tableHeaderBar}>
          <div>
            <h3 className={styles.tableTitle}>Declared Skills vs. Demonstrated Capabilities</h3>
            <span className={styles.tableSubtitle}>
              Compares self-reported resume claims with calibrated Capability Confidence Scores σ(k) derived from verifiable artifacts.
            </span>
          </div>
        </div>
        <div className={styles.tableResponsive}>
          <table className={styles.dataTable}>
            <thead>
              <tr>
                <th>Competency</th>
                <th>Category</th>
                <th>Self-Assessed Claim</th>
                <th>Demonstrated Level</th>
                <th>Confidence Score σ(k)</th>
                <th>Evidence Count</th>
                <th>Verification Status</th>
              </tr>
            </thead>
            <tbody>
              {selectedWrapper.candidate.declaredSkills.map((decl) => {
                const demo = demonstratedMap.get(decl.id);
                const ccs = demo ? demo.confidenceScore : 0;
                const evidenceCount = demo ? demo.evidenceCount : 0;
                const level = demo ? confidenceToProficiencyLevel(ccs) : undefined;
                const status = demo
                  ? level === 'expert'
                    ? 'Verified Expert'
                    : level === 'advanced'
                      ? 'Verified Advanced'
                      : 'Partially Verified'
                  : 'Unverified Claim (0 Evidence)';

                const badgeClass = demo
                  ? level === 'expert' || level === 'advanced'
                    ? styles.badgeFulfilled
                    : styles.badgePartial
                  : styles.badgeUnverified;

                return (
                  <tr key={decl.id}>
                    <td style={{ fontWeight: 600, color: 'var(--text-primary)' }}>{decl.name}</td>
                    <td>{decl.category}</td>
                    <td>
                      <span style={{ textTransform: 'capitalize' }}>{decl.selfAssessedLevel}</span> ({decl.yearsOfExperience} yrs)
                    </td>
                    <td>
                      <span style={{ textTransform: 'capitalize' }}>
                        {demo ? demo.assessedLevel : 'None (Unproven)'}
                      </span>
                    </td>
                    <td>
                      <div className={styles.scoreBarContainer}>
                        <div className={styles.scoreBarTrack}>
                          <div
                            className={styles.scoreBarFill}
                            style={{
                              width: `${Math.min(100, Math.max(0, ccs * 100))}%`,
                              background: demo
                                ? undefined
                                : 'rgba(244, 63, 94, 0.4)',
                            }}
                          />
                        </div>
                        <span className={styles.monoVal}>{formatScore(ccs, 3)}</span>
                      </div>
                    </td>
                    <td className={styles.monoVal}>{evidenceCount}</td>
                    <td>
                      <span className={`${styles.statusBadge} ${badgeClass}`}>{status}</span>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>

      {/* Evidence Artifacts Provenance Breakdown */}
      <div className={styles.tableCard}>
        <div className={styles.tableHeaderBar}>
          <div>
            <h3 className={styles.tableTitle}>
              Evidence Provenance & Verification Factors ({selectedWrapper.candidate.evidenceList.length} Artifacts)
            </h3>
            <span className={styles.tableSubtitle}>
              Auditable provenance artifacts contributing raw support product: S = w · V(e) · R(e) · D(Δt)
            </span>
          </div>
        </div>

        {selectedWrapper.candidate.evidenceList.length === 0 ? (
          <div style={{ padding: '2rem', textAlign: 'center', color: 'var(--text-muted)' }}>
            No evidence artifacts recorded for this profile. Candidate relies entirely on unverified declared claims.
          </div>
        ) : (
          <div style={{ padding: '1.25rem' }}>
            <div className={styles.evidenceList}>
              {selectedWrapper.candidate.evidenceList.map((ev) => {
                const ageYears = calculateElapsedYears(ev.recordedAt, EXPERIMENT_REFERENCE_TIMESTAMP);
                const skillLambda = SKILL_DECAY_LAMBDAS[ev.skillId];
                const decayMultiplier = calculateTemporalDecay(ageYears, skillLambda);
                const rawProduct =
                  ev.weight * ev.verifiabilityScore * ev.relevanceScore * decayMultiplier;

                return (
                  <div key={ev.id} className={styles.evidenceItem}>
                    <div className={styles.evidenceItemHeader}>
                      <span className={styles.evidenceTypeBadge}>{ev.type.replace(/_/g, ' ')}</span>
                      <span style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>
                        {formatDate(ev.recordedAt)} • λ={formatScore(skillLambda, 2)}
                      </span>
                    </div>
                    <div className={styles.evidenceItemTitle}>{ev.title}</div>
                    <div className={styles.evidenceFactorsGrid}>
                      <div className={styles.factorCell}>
                        <span className={styles.factorLabel}>Weight w / V(e)</span>
                        <span className={styles.factorVal}>{formatScore(ev.weight, 2)} / {formatScore(ev.verifiabilityScore, 2)}</span>
                      </div>
                      <div className={styles.factorCell}>
                        <span className={styles.factorLabel}>Relevance R(e)</span>
                        <span className={styles.factorVal}>{formatScore(ev.relevanceScore, 2)}</span>
                      </div>
                      <div className={styles.factorCell}>
                        <span className={styles.factorLabel}>Decay D(Δt)</span>
                        <span className={styles.factorVal}>{formatScore(decayMultiplier, 3)}</span>
                      </div>
                      <div className={styles.factorCell}>
                        <span className={styles.factorLabel}>Support Product</span>
                        <span className={styles.factorVal} style={{ color: 'var(--accent-cyan)' }}>
                          {formatScore(rawProduct, 3)}
                        </span>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        )}
      </div>

      {/* Explainable Skill-Gap Diagnostics */}
      <div className={styles.tableCard}>
        <div className={styles.tableHeaderBar}>
          <div>
            <h3 className={styles.tableTitle}>
              Explainable Skill-Gap Diagnostics for: {selectedOpportunity.title}
            </h3>
            <span className={styles.tableSubtitle}>
              Requirement status vector G(T, O) evaluating candidate capability score σ_T(k) against threshold θ_O(k).
            </span>
          </div>
          {gaps && (
            <div style={{ display: 'flex', gap: '0.5rem', flexWrap: 'wrap' }}>
              <span className={`${styles.statusBadge} ${styles.badgeFulfilled}`}>
                {gaps.fulfilledCount} Fulfilled
              </span>
              <span className={`${styles.statusBadge} ${styles.badgePartial}`}>
                {gaps.partiallyEvidencedCount} Partially Evidenced
              </span>
              <span className={`${styles.statusBadge} ${styles.badgeUnverified}`}>
                {gaps.unverifiedCount} Unverified
              </span>
            </div>
          )}
        </div>
        <div className={styles.tableResponsive}>
          <table className={styles.dataTable}>
            <thead>
              <tr>
                <th>Role Requirement</th>
                <th>Required Threshold θ</th>
                <th>Candidate Capability σ</th>
                <th>Gap Magnitude</th>
                <th>Status</th>
                <th>Explainable Diagnostic Rationale</th>
              </tr>
            </thead>
            <tbody>
              {gaps?.requirementDetails?.map((detail) => {
                const badge = getGapStatusBadge(detail.status);
                let badgeClass = styles.badgeMissing;
                if (detail.status === 'fulfilled') badgeClass = styles.badgeFulfilled;
                if (detail.status === 'partially_evidenced') badgeClass = styles.badgePartial;
                if (detail.status === 'unverified') badgeClass = styles.badgeUnverified;

                const score = detail.candidateCapabilityScore ?? 0;
                // find requirement threshold
                const req = selectedOpportunity.requirements.find(
                  (r) => r.skillName.toLowerCase() === detail.skillName.toLowerCase()
                );
                const threshold = req ? req.requiredThreshold : 0.70;
                const gapMag = Math.max(0, threshold - score);

                return (
                  <tr key={detail.requirementId}>
                    <td style={{ fontWeight: 600, color: 'var(--text-primary)' }}>
                      {detail.skillName}
                    </td>
                    <td className={styles.monoVal}>{formatScore(threshold, 2)}</td>
                    <td className={styles.monoVal}>{formatScore(score, 3)}</td>
                    <td className={styles.monoVal}>
                      {gapMag > 0 ? (
                        <span style={{ color: '#fbbf24' }}>{formatScore(gapMag, 2)}</span>
                      ) : (
                        <span style={{ color: '#34d399' }}>0.00</span>
                      )}
                    </td>
                    <td>
                      <span className={`${styles.statusBadge} ${badgeClass}`}>
                        {badge.label}
                      </span>
                    </td>
                    <td style={{ fontSize: '0.825rem', color: 'var(--text-secondary)' }}>
                      <div>{detail.explanation}</div>
                      {detail.linkedEvidenceIds.length > 0 && (
                        <div style={{ marginTop: '0.25rem', fontSize: '0.72rem', fontFamily: 'var(--font-mono)', color: 'var(--accent-cyan)' }}>
                          Evidence: {detail.linkedEvidenceIds.join(', ')}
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
    </div>
  );
}
