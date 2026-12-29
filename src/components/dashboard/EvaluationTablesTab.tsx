'use client';

import React, { useState } from 'react';
import styles from './dashboard.module.css';
import { evaluationTablesData } from '@/lib/researchData';
import { formatScore, formatSignedScore, formatDate, getGapStatusBadge } from '@/lib/dashboardUtils';

type TableKey =
  | 'tableA'
  | 'tableB'
  | 'tableC'
  | 'tableD'
  | 'tableE'
  | 'tableF'
  | 'tableG'
  | 'tableH';

interface TableMeta {
  key: TableKey;
  label: string;
  title: string;
  description: string;
}

const EXP3_MEAN_DECAY_F =
  evaluationTablesData.tables.tableF_counterfactualSimulation[0]?.temporalDecayFactorApplied ?? 0.9166;
const EXP3_MEAN_LAMBDA =
  evaluationTablesData.tables.tableC_temporalDecay[0]?.decayLambda ?? 0.175;
const EXP3_EFFECTIVE_HALF_LIFE = Math.LN2 / EXP3_MEAN_LAMBDA;

const TABLES: TableMeta[] = [
  {
    key: 'tableA',
    label: 'Table A: Declared vs. Evidenced',
    title: 'Table A: Declared Skills Only vs. Evidence-Supported Skills (EXP-01)',
    description: 'Demonstrating that self-declared claims without evidence receive zero confidence and incur unverified risk penalties.',
  },
  {
    key: 'tableB',
    label: 'Table B: Evidence Quality',
    title: 'Table B: Moderate Evidence Quality vs. Strong Evidence Quality (EXP-02)',
    description: 'Sensitivity of Capability Confidence Scores and role readiness to evidence verifiability V(e). Mean verifiability and mean relevance are unweighted arithmetic means across evidence artifacts.',
  },
  {
    key: 'tableC',
    label: 'Table C: Temporal Decay',
    title: `Table C: Recent Evidence vs. Stale Evidence (EXP-03, Per-Skill λ_k; mean λ = ${EXP3_MEAN_LAMBDA.toFixed(3)}/yr)`,
    description: `Exponential temporal depreciation D(Δt) over a 5.0-year horizon using per-skill taxonomy λ_k (SQL 0.10, Python 0.15, Distributed Systems 0.20, Docker 0.25; ln(2)/mean λ = ${EXP3_EFFECTIVE_HALF_LIFE.toFixed(2)} yr vs. uniform reference λ = 0.20/yr → 3.47 yr).`,
  },
  {
    key: 'tableD',
    label: 'Table D: Skill Gaps',
    title: 'Table D: Explainable Skill-Gap Diagnostics for Cloud Platform Role (EXP-04)',
    description: 'Diagnosing fulfilled, partially evidenced, and unverified competency requirements against target thresholds.',
  },
  {
    key: 'tableE',
    label: 'Table E: Skill Impact Ranking',
    title: 'Table E: Skill Impact Score (SIS) Intervention Ranking (EXP-05)',
    description: 'Prioritizing skill interventions by marginal readiness gain ΔM, decomposing verified delta vs. risk extinction.',
  },
  {
    key: 'tableF',
    label: 'Table F: Counterfactual Simulation',
    title: 'Table F: Counterfactual Career Simulation over 6-Month Horizon (EXP-06)',
    description: `Simulating acquisition of Kubernetes while applying concurrent pre-calibration per-skill decay across existing skills (mean background D(0.5yr) = ${EXP3_MEAN_DECAY_F.toFixed(4)}; 4-skill mean λ = ${EXP3_MEAN_LAMBDA.toFixed(3)}/yr).`,
  },
  {
    key: 'tableG',
    label: 'Table G: Longitudinal Evolution',
    title: 'Table G: Longitudinal Career Twin Snapshot Evolution over 12 Months (EXP-07)',
    description: 'Tracking career trajectory from student capstone baseline to senior production contributor.',
  },
  {
    key: 'tableH',
    label: 'Table H: Baseline vs. Proposed',
    title: 'Table H: Master Benchmark — Baseline Keyword vs. CareerTwin Match Matrix',
    description: 'Full 12-cell evaluation matrix demonstrating keyword inflation vulnerability in conventional ATS models.',
  },
];

export function EvaluationTablesTab() {
  const [activeTableKey, setActiveTableKey] = useState<TableKey>('tableA');
  const [copied, setCopied] = useState(false);

  const activeMeta = TABLES.find((t) => t.key === activeTableKey) ?? TABLES[0];
  const tables = evaluationTablesData.tables;

  const handleCopyJson = () => {
    let dataToCopy: unknown = null;
    if (activeTableKey === 'tableA') dataToCopy = tables.tableA_declaredVsEvidenced;
    if (activeTableKey === 'tableB') dataToCopy = tables.tableB_evidenceQuality;
    if (activeTableKey === 'tableC') dataToCopy = tables.tableC_temporalDecay;
    if (activeTableKey === 'tableD') dataToCopy = tables.tableD_skillGaps;
    if (activeTableKey === 'tableE') dataToCopy = tables.tableE_skillImpactRanking;
    if (activeTableKey === 'tableF') dataToCopy = tables.tableF_counterfactualSimulation;
    if (activeTableKey === 'tableG') dataToCopy = tables.tableG_longitudinalEvolution;
    if (activeTableKey === 'tableH') dataToCopy = tables.tableH_baselineVsProposed;

    navigator.clipboard.writeText(JSON.stringify(dataToCopy, null, 2)).then(() => {
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    });
  };

  return (
    <div className={styles.section} role="tabpanel" id="panel-tables" aria-labelledby="tab-tables">
      {/* Header */}
      <div className={styles.sectionHeader}>
        <h2 className={styles.sectionTitle}>
          <span>📋</span> Machine-Readable IEEE Evaluation Tables (A through H)
        </h2>
        <p className={styles.sectionDescription}>
          Exact numerical datasets generated deterministically by the experimental evaluation runner.
          These tables serve as the machine-readable ground truth for the IEEE conference paper submission.
        </p>
      </div>

      {/* Table Selector Pills */}
      <div className={styles.selectorBar}>
        <div className={styles.selectorGroup}>
          <span className={styles.selectorLabel}>Select Evaluation Table:</span>
          <div className={styles.pillGroup} role="radiogroup" aria-label="Evaluation table selector">
            {TABLES.map((t) => {
              const isActive = t.key === activeTableKey;
              return (
                <button
                  key={t.key}
                  role="radio"
                  aria-checked={isActive}
                  className={`${styles.pillButton} ${isActive ? styles.pillButtonActive : ''}`}
                  onClick={() => setActiveTableKey(t.key)}
                >
                  {t.label}
                </button>
              );
            })}
          </div>
        </div>

        <button
          onClick={handleCopyJson}
          className={styles.pillButton}
          style={{ background: 'rgba(0, 210, 255, 0.1)', borderColor: 'var(--accent-cyan)', color: 'var(--accent-cyan)' }}
        >
          {copied ? '✓ JSON Copied!' : 'Copy Table JSON'}
        </button>
      </div>

      {/* Table Container */}
      <div className={styles.tableCard}>
        <div className={styles.tableHeaderBar}>
          <div>
            <h3 className={styles.tableTitle}>{activeMeta.title}</h3>
            <span className={styles.tableSubtitle}>{activeMeta.description}</span>
          </div>
        </div>

        <div className={styles.tableResponsive}>
          {/* Table A */}
          {activeTableKey === 'tableA' && (
            <table className={styles.dataTable}>
              <thead>
                <tr>
                  <th>Candidate Profile</th>
                  <th>Declared Skills</th>
                  <th>Evidence Artifacts</th>
                  <th>Demonstrated Nodes</th>
                  <th>Mean CCS σ</th>
                  <th>Unverified Risk</th>
                  <th>Readiness M(T, O)</th>
                  <th>Readiness Delta vs Declared</th>
                </tr>
              </thead>
              <tbody>
                {tables.tableA_declaredVsEvidenced.map((row) => (
                  <tr key={row.candidate}>
                    <td style={{ fontWeight: 600, color: 'var(--text-primary)' }}>{row.candidate}</td>
                    <td className={styles.monoVal}>{row.declaredSkillsCount}</td>
                    <td className={styles.monoVal}>{row.evidenceArtifactsCount}</td>
                    <td className={styles.monoVal}>{row.demonstratedCapabilitiesCount}</td>
                    <td className={styles.monoVal} style={{ color: 'var(--accent-cyan)' }}>
                      {formatScore(row.meanCCS, 3)}
                    </td>
                    <td className={styles.monoVal} style={{ color: row.unverifiedRisk > 0.5 ? '#fb7185' : 'inherit' }}>
                      {formatScore(row.unverifiedRisk, 2)}
                    </td>
                    <td className={styles.monoVal} style={{ color: '#34d399', fontWeight: 700 }}>
                      {formatScore(row.readinessScore, 3)}
                    </td>
                    <td className={styles.monoVal} style={{ color: 'var(--accent-cyan)' }}>
                      {formatSignedScore(row.readinessDeltaVsDeclaredOnly, 3)}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}

          {/* Table B */}
          {activeTableKey === 'tableB' && (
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
                {tables.tableB_evidenceQuality.map((row) => (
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
          )}

          {/* Table C */}
          {activeTableKey === 'tableC' && (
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
                {tables.tableC_temporalDecay.map((row) => (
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
          )}

          {/* Table D */}
          {activeTableKey === 'tableD' && (
            <table className={styles.dataTable}>
              <thead>
                <tr>
                  <th>Requirement ID</th>
                  <th>Skill Name</th>
                  <th>Required Threshold θ</th>
                  <th>Weight w</th>
                  <th>Candidate Score σ</th>
                  <th>Gap Magnitude</th>
                  <th>Status</th>
                  <th>Explanation</th>
                </tr>
              </thead>
              <tbody>
                {tables.tableD_skillGaps.map((row) => {
                  const badge = getGapStatusBadge(row.status);
                  let badgeClass = styles.badgeMissing;
                  if (row.status === 'fulfilled') badgeClass = styles.badgeFulfilled;
                  if (row.status === 'partially_evidenced') badgeClass = styles.badgePartial;
                  if (row.status === 'unverified') badgeClass = styles.badgeUnverified;

                  return (
                    <tr key={row.requirementId}>
                      <td className={styles.monoVal} style={{ fontSize: '0.75rem' }}>{row.requirementId}</td>
                      <td style={{ fontWeight: 600, color: 'var(--text-primary)' }}>{row.skillName}</td>
                      <td className={styles.monoVal}>{formatScore(row.requiredThreshold, 2)}</td>
                      <td className={styles.monoVal}>{row.weight}</td>
                      <td className={styles.monoVal}>{formatScore(row.candidateCapabilityScore, 3)}</td>
                      <td className={styles.monoVal}>
                        {row.gapMagnitude > 0 ? (
                          <span style={{ color: '#fbbf24' }}>{formatScore(row.gapMagnitude, 2)}</span>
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
                        {row.explanation}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          )}

          {/* Table E */}
          {activeTableKey === 'tableE' && (
            <table className={styles.dataTable}>
              <thead>
                <tr>
                  <th>Rank</th>
                  <th>Skill Intervention</th>
                  <th>Baseline Readiness</th>
                  <th>Projected Readiness M&apos;</th>
                  <th>Marginal Gain SIS (ΔM)</th>
                  <th>Verified Delta</th>
                  <th>Risk Reduction</th>
                  <th>Recommended Provenance</th>
                </tr>
              </thead>
              <tbody>
                {tables.tableE_skillImpactRanking.map((row) => (
                  <tr key={row.skillId}>
                    <td className={styles.monoVal}>#{row.rank}</td>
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
          )}

          {/* Table F */}
          {activeTableKey === 'tableF' && (
            <table className={styles.dataTable}>
              <thead>
                <tr>
                  <th>Target Opportunity</th>
                  <th>Hypothetical Intervention</th>
                  <th>Time Horizon</th>
                  <th>Decay Factor Applied</th>
                  <th>Baseline Readiness</th>
                  <th>Projected Readiness</th>
                  <th>Readiness Shift (ΔM)</th>
                </tr>
              </thead>
              <tbody>
                {tables.tableF_counterfactualSimulation.map((row) => (
                  <tr key={row.targetOpportunityId}>
                    <td style={{ fontWeight: 600, color: 'var(--text-primary)' }}>{row.opportunityTitle}</td>
                    <td style={{ color: 'var(--accent-cyan)', fontWeight: 600 }}>{row.simulatedIntervention}</td>
                    <td className={styles.monoVal}>{row.timeHorizonMonths} Months</td>
                    <td className={styles.monoVal}>{formatScore(row.temporalDecayFactorApplied, 4)}</td>
                    <td className={styles.monoVal}>{formatScore(row.baselineReadiness, 3)}</td>
                    <td className={styles.monoVal} style={{ color: '#34d399', fontWeight: 700 }}>
                      {formatScore(row.projectedReadiness, 3)}
                    </td>
                    <td className={styles.monoVal} style={{ color: 'var(--accent-cyan)', fontWeight: 800 }}>
                      {formatSignedScore(row.readinessShiftDelta, 3)}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}

          {/* Table G */}
          {activeTableKey === 'tableG' && (
            <table className={styles.dataTable}>
              <thead>
                <tr>
                  <th>Snapshot Name</th>
                  <th>Timestamp</th>
                  <th>Elapsed Days</th>
                  <th>Capabilities Count</th>
                  <th>Mean CCS σ</th>
                  <th>Readiness Score M</th>
                  <th>Resolved Gaps</th>
                  <th>Cumulative Gain (ΔM)</th>
                </tr>
              </thead>
              <tbody>
                {tables.tableG_longitudinalEvolution.map((row) => (
                  <tr key={row.snapshotName}>
                    <td style={{ fontWeight: 600, color: 'var(--text-primary)' }}>{row.snapshotName}</td>
                    <td style={{ fontSize: '0.8rem', color: 'var(--text-secondary)' }}>{formatDate(row.timestamp)}</td>
                    <td className={styles.monoVal}>+{row.timeSpanDays}d</td>
                    <td className={styles.monoVal}>{row.capabilitiesCount}</td>
                    <td className={styles.monoVal} style={{ color: 'var(--accent-cyan)' }}>
                      {formatScore(row.meanCCS, 3)}
                    </td>
                    <td className={styles.monoVal} style={{ color: '#34d399', fontWeight: 700 }}>
                      {formatScore(row.readinessScore, 3)}
                    </td>
                    <td className={styles.monoVal}>
                      {row.resolvedGapsCount > 0 ? `+${row.resolvedGapsCount} Gaps` : '0'}
                    </td>
                    <td className={styles.monoVal} style={{ color: 'var(--accent-cyan)', fontWeight: 800 }}>
                      {formatSignedScore(row.cumulativeReadinessGain, 3)}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}

          {/* Table H */}
          {activeTableKey === 'tableH' && (
            <table className={styles.dataTable}>
              <thead>
                <tr>
                  <th>Candidate Profile</th>
                  <th>Target Role</th>
                  <th>Evidenced / Declared</th>
                  <th>Mean CCS σ</th>
                  <th>Unverified Risk</th>
                  <th>Baseline Keyword Match</th>
                  <th>Proposed Readiness M</th>
                  <th>Model Delta (Δ)</th>
                  <th>Scientific Mechanism</th>
                </tr>
              </thead>
              <tbody>
                {tables.tableH_baselineVsProposed.map((row, idx) => (
                  <tr key={`${row.candidateId}-${row.opportunityId}-${idx}`}>
                    <td style={{ fontWeight: 600, color: 'var(--text-primary)' }}>{row.candidateLabel}</td>
                    <td>{row.opportunityTitle}</td>
                    <td className={styles.monoVal}>{row.evidencedSkillCount} / {row.declaredSkillCount}</td>
                    <td className={styles.monoVal}>{formatScore(row.meanCCS, 3)}</td>
                    <td className={styles.monoVal}>{formatScore(row.unverifiedRisk, 2)}</td>
                    <td className={styles.monoVal} style={{ color: '#f87171', fontWeight: 700 }}>
                      {formatScore(row.baselineMatchScore, 3)}
                    </td>
                    <td className={styles.monoVal} style={{ color: 'var(--accent-cyan)', fontWeight: 700 }}>
                      {formatScore(row.proposedReadinessScore, 3)}
                    </td>
                    <td className={styles.monoVal} style={{ color: row.scoreDifference < 0 ? '#fca5a5' : '#86efac' }}>
                      {formatSignedScore(row.scoreDifference, 3)}
                    </td>
                    <td style={{ fontSize: '0.8rem', color: 'var(--text-secondary)' }}>
                      {row.scientificNote}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
        </div>
      </div>
    </div>
  );
}
