'use client';

import React, { useState, useMemo } from 'react';
import styles from './dashboard.module.css';
import {
  CANDIDATE_WRAPPERS,
  RESEARCH_OPPORTUNITIES,
  TAXONOMY_SKILLS,
  SKILL_DECAY_LAMBDAS,
  SKILL_METADATA,
  EXPERIMENT_REFERENCE_TIMESTAMP,
  LONGITUDINAL_SNAPSHOT_1,
  LONGITUDINAL_SNAPSHOT_2,
  evaluationTablesData,
  experimentResultsJson,
} from '@/lib/researchData';
import { simulateCounterfactualReadiness } from '@/lib/twin/simulation';
import {
  confidenceToProficiencyLevel,
  projectCapabilityConfidenceDecay,
} from '@/lib/twin/confidence';
import { compareLongitudinalSnapshots } from '@/lib/twin/longitudinal';
import { toTargetOpportunity } from '@/types/research';
import { formatScore, formatSignedScore, formatDate, formatPercentage } from '@/lib/dashboardUtils';

type SubMode = 'interactive-sim' | 'interactive-long' | 'ieee-benchmark';

export function CounterfactualLongitudinalTab() {
  const [subMode, setSubMode] = useState<SubMode>('interactive-sim');

  // Interactive What-If Simulation State
  const [simCandidateId, setSimCandidateId] = useState<string>(CANDIDATE_WRAPPERS[2].id); // Candidate C
  const [simOpportunityId, setSimOpportunityId] = useState<string>(RESEARCH_OPPORTUNITIES[1].id); // Cloud Platform
  const [simSkillId, setSimSkillId] = useState<string>('skill-kubernetes');
  const [customConfidence, setCustomConfidence] = useState<number>(0.80);
  const [simHorizonMonths, setSimHorizonMonths] = useState<number>(6);
  const [simLambdaDecay, setSimLambdaDecay] = useState<number>(0.20);
  const [useSkillSpecificLambda, setUseSkillSpecificLambda] = useState<boolean>(true);

  // Interactive Longitudinal State
  const [longOpportunityId, setLongOpportunityId] = useState<string>(RESEARCH_OPPORTUNITIES[0].id); // Senior Backend

  // Get selected candidate wrapper and opportunities
  const selectedCandidateWrapper =
    CANDIDATE_WRAPPERS.find((w) => w.id === simCandidateId) ?? CANDIDATE_WRAPPERS[2];
  const targetOpportunity =
    RESEARCH_OPPORTUNITIES.find((o) => o.id === simOpportunityId) ?? RESEARCH_OPPORTUNITIES[1];
  const targetOpportunityModel = toTargetOpportunity(targetOpportunity);
  const allOpportunityModels = useMemo(
    () => RESEARCH_OPPORTUNITIES.map(toTargetOpportunity),
    []
  );

  const selectedSkill = TAXONOMY_SKILLS.find((s) => s.id === simSkillId) ?? TAXONOMY_SKILLS[4];

  // Run live counterfactual simulation using the Path 1 engine
  const liveSimulationResult = useMemo(() => {
    return simulateCounterfactualReadiness(
      selectedCandidateWrapper.twin,
      {
        skillId: selectedSkill.id,
        skillName: selectedSkill.name,
        projectedProficiency: confidenceToProficiencyLevel(customConfidence),
        simulatedEvidenceType: 'code_repository',
        timeHorizonMonths: simHorizonMonths,
      },
      allOpportunityModels,
      {
        lambdaDecay: useSkillSpecificLambda ? undefined : simLambdaDecay,
        skillDecayLambdas: SKILL_DECAY_LAMBDAS,
        skillMetadata: SKILL_METADATA,
        simulatedAt: EXPERIMENT_REFERENCE_TIMESTAMP,
        overrideProjectedConfidence: customConfidence,
      }
    );
  }, [
    selectedCandidateWrapper.twin,
    selectedSkill,
    simHorizonMonths,
    allOpportunityModels,
    simLambdaDecay,
    useSkillSpecificLambda,
    customConfidence,
  ]);

  // Find the evaluation for the primary target opportunity
  const primaryOppEval = liveSimulationResult.targetOpportunitiesEvaluated.find(
    (e) => e.opportunityId === targetOpportunity.id
  );

  // Per-skill background decay computed from the shared engine
  const timeHorizonYears = simHorizonMonths / 12;
  const skillDecayLookup = useMemo(() => {
    const map = new Map<string, ReturnType<typeof projectCapabilityConfidenceDecay>>();
    for (const cap of selectedCandidateWrapper.twin.demonstratedCapabilities) {
      const effectiveLambda = useSkillSpecificLambda
        ? SKILL_DECAY_LAMBDAS[cap.skillId] ?? cap.decayLambda
        : simLambdaDecay;
      map.set(
        cap.skillId,
        projectCapabilityConfidenceDecay(cap, timeHorizonYears, {
          lambdaDecay: effectiveLambda,
        })
      );
    }
    return map;
  }, [selectedCandidateWrapper.twin.demonstratedCapabilities, timeHorizonYears, simLambdaDecay, useSkillSpecificLambda]);

  const meanBackgroundDecayMultiplier = useMemo(() => {
    if (skillDecayLookup.size === 0) return Math.exp(-simLambdaDecay * timeHorizonYears);
    const values = Array.from(skillDecayLookup.values());
    return values.reduce((sum, v) => sum + v.decayMultiplier, 0) / values.length;
  }, [skillDecayLookup, simLambdaDecay, timeHorizonYears]);

  // Run live longitudinal comparison using the Path 1 engine
  const longTargetOpp =
    RESEARCH_OPPORTUNITIES.find((o) => o.id === longOpportunityId) ?? RESEARCH_OPPORTUNITIES[0];
  const liveLongitudinalResult = useMemo(() => {
    return compareLongitudinalSnapshots(
      LONGITUDINAL_SNAPSHOT_1,
      LONGITUDINAL_SNAPSHOT_2,
      toTargetOpportunity(longTargetOpp)
    );
  }, [longTargetOpp]);

  // Pre-computed IEEE experiment outputs
  const tableF = evaluationTablesData.tables.tableF_counterfactualSimulation;
  const tableG = evaluationTablesData.tables.tableG_longitudinalEvolution;
  const exp6 = experimentResultsJson.experiments.experiment6.outputs;
  const exp7 = experimentResultsJson.experiments.experiment7.outputs;
  const exp6MeanDecay = tableF[0]?.temporalDecayFactorApplied ?? 0.9166;
  const exp7CcsDelta = exp7.averageConfidenceAfter - exp7.averageConfidenceBefore;

  return (
    <div className={styles.section} role="tabpanel" id="panel-simulations" aria-labelledby="tab-simulations">
      {/* Header */}
      <div className={styles.sectionHeader}>
        <h2 className={styles.sectionTitle}>
          <span>🔮</span> Counterfactual What-If Career Simulation & Longitudinal Evolution
        </h2>
        <p className={styles.sectionDescription}>
          The digital career twin supports continuous prospective and retrospective time modeling. Run interactive
          counterfactual learning simulations, test historical multi-year progression velocity, or view the published IEEE benchmarks.
        </p>
      </div>

      {/* Mode Toggle Bar */}
      <div className={styles.modeToggleBar}>
        <button
          className={`${styles.modeToggleButton} ${subMode === 'interactive-sim' ? styles.modeToggleButtonActive : ''}`}
          onClick={() => setSubMode('interactive-sim')}
        >
          <span>⚡ Interactive What-If Simulator</span>
        </button>
        <button
          className={`${styles.modeToggleButton} ${subMode === 'interactive-long' ? styles.modeToggleButtonActive : ''}`}
          onClick={() => setSubMode('interactive-long')}
        >
          <span>⏱️ Interactive Longitudinal Comparison</span>
        </button>
        <button
          className={`${styles.modeToggleButton} ${subMode === 'ieee-benchmark' ? styles.modeToggleButtonActive : ''}`}
          onClick={() => setSubMode('ieee-benchmark')}
        >
          <span>📄 Published IEEE Benchmark Reference (EXP-06 & 07)</span>
        </button>
      </div>

      {/* =========================================================================
          SUB-MODE 1: INTERACTIVE WHAT-IF SIMULATION SANDBOX
         ========================================================================= */}
      {subMode === 'interactive-sim' && (
        <>
          <div className={styles.interactivePanel}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '0.5rem' }}>
              <h3 style={{ fontSize: '1.15rem', fontWeight: 700, color: 'var(--text-primary)' }}>
                Live What-If Simulation Engine: T&apos; = Simulate(T, ΔC, Δt)
              </h3>
              <span className={styles.statusPill}>
                <span className={styles.statusPulse} />
                Path 1 Mathematical Engine Active
              </span>
            </div>

            <div className={styles.controlsGrid}>
              {/* Candidate Selector */}
              <div className={styles.controlField}>
                <label className={styles.controlLabel}>Candidate Profile</label>
                <select
                  className={styles.selectControl}
                  value={simCandidateId}
                  onChange={(e) => setSimCandidateId(e.target.value)}
                >
                  {CANDIDATE_WRAPPERS.map((w) => (
                    <option key={w.id} value={w.id}>
                      {w.label}
                    </option>
                  ))}
                </select>
              </div>

              {/* Target Opportunity */}
              <div className={styles.controlField}>
                <label className={styles.controlLabel}>Target Opportunity Role</label>
                <select
                  className={styles.selectControl}
                  value={simOpportunityId}
                  onChange={(e) => setSimOpportunityId(e.target.value)}
                >
                  {RESEARCH_OPPORTUNITIES.map((o) => (
                    <option key={o.id} value={o.id}>
                      {o.title}
                    </option>
                  ))}
                </select>
              </div>

              {/* Skill to Acquire */}
              <div className={styles.controlField}>
                <label className={styles.controlLabel}>Skill Intervention to Acquire</label>
                <select
                  className={styles.selectControl}
                  value={simSkillId}
                  onChange={(e) => setSimSkillId(e.target.value)}
                >
                  {TAXONOMY_SKILLS.map((s) => (
                    <option key={s.id} value={s.id}>
                      {s.name} ({s.category})
                    </option>
                  ))}
                </select>
              </div>

              {/* Target Confidence */}
              <div className={styles.controlField}>
                <label className={styles.controlLabel}>
                  <span>Target Acquired Confidence σ*</span>
                  <span className={styles.controlValueBadge}>{formatScore(customConfidence, 2)}</span>
                </label>
                <input
                  type="range"
                  min="0.20"
                  max="1.00"
                  step="0.05"
                  className={styles.sliderControl}
                  value={customConfidence}
                  onChange={(e) => setCustomConfidence(parseFloat(e.target.value))}
                />
                <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.7rem', color: 'var(--text-muted)' }}>
                  <span>Foundational (0.35)</span>
                  <span>Advanced (0.75)</span>
                  <span>Expert (0.90)</span>
                </div>
              </div>

              {/* Time Horizon */}
              <div className={styles.controlField}>
                <label className={styles.controlLabel}>
                  <span>Time Horizon Δt</span>
                  <span className={styles.controlValueBadge}>{simHorizonMonths} Months ({formatScore(timeHorizonYears, 2)} yrs)</span>
                </label>
                <input
                  type="range"
                  min="1"
                  max="24"
                  step="1"
                  className={styles.sliderControl}
                  value={simHorizonMonths}
                  onChange={(e) => setSimHorizonMonths(parseInt(e.target.value, 10))}
                />
              </div>

              {/* Natural Decay Velocity */}
              <div className={styles.controlField}>
                <label className={styles.controlLabel}>
                  <span>{useSkillSpecificLambda ? 'Taxonomy λ (Per-Skill)' : 'Uniform Decay Velocity λ'}</span>
                  <span className={styles.controlValueBadge}>
                    {useSkillSpecificLambda ? 'Skill-Specific' : `${formatScore(simLambdaDecay, 2)} / yr`}
                  </span>
                </label>
                <input
                  type="range"
                  min="0.00"
                  max="0.50"
                  step="0.05"
                  className={styles.sliderControl}
                  value={simLambdaDecay}
                  disabled={useSkillSpecificLambda}
                  onChange={(e) => setSimLambdaDecay(parseFloat(e.target.value))}
                />
                <label style={{ display: 'inline-flex', alignItems: 'center', gap: '0.35rem', fontSize: '0.7rem', color: 'var(--text-muted)', cursor: 'pointer' }}>
                  <input
                    type="checkbox"
                    checked={useSkillSpecificLambda}
                    onChange={(e) => setUseSkillSpecificLambda(e.target.checked)}
                  />
                  Use skill-specific λ (taxonomy)
                </label>
              </div>
            </div>

            {/* Simulation Results Banner */}
            <div className={styles.simResultsGrid}>
              <div className={styles.simResultCard}>
                <span className={styles.miniMetricLabel}>Pre-Intervention Baseline</span>
                <strong className={styles.monoVal} style={{ fontSize: '1.4rem' }}>
                  {primaryOppEval ? formatScore(primaryOppEval.baselineScore, 3) : 'N/A'}
                </strong>
              </div>

              <div className={styles.simResultCard}>
                <span className={styles.miniMetricLabel}>Projected Simulated Readiness</span>
                <strong className={styles.monoVal} style={{ fontSize: '1.4rem', color: '#34d399' }}>
                  {primaryOppEval ? formatScore(primaryOppEval.projectedScore, 3) : 'N/A'}
                </strong>
              </div>

              <div className={styles.simResultCard}>
                <span className={styles.miniMetricLabel}>Net Readiness Shift (ΔM)</span>
                <strong
                  className={styles.monoVal}
                  style={{
                    fontSize: '1.4rem',
                    color:
                      (primaryOppEval?.difference ?? 0) >= 0
                        ? 'var(--accent-cyan)'
                        : '#fb7185',
                  }}
                >
                  {primaryOppEval ? formatSignedScore(primaryOppEval.difference, 3) : 'N/A'}
                </strong>
              </div>

              <div className={styles.simResultCard}>
                <span className={styles.miniMetricLabel}>
                  {useSkillSpecificLambda ? 'Mean Background Decay' : 'Background Decay Applied'}
                </span>
                <strong className={styles.monoVal} style={{ fontSize: '1.4rem', color: '#f59e0b' }}>
                  {formatScore(meanBackgroundDecayMultiplier, 3)}
                </strong>
                <span style={{ fontSize: '0.7rem', color: 'var(--text-muted)' }}>
                  -{formatPercentage(1 - meanBackgroundDecayMultiplier, 1)} raw support loss
                </span>
              </div>
            </div>

            {/* Scientific Explanation Callout */}
            <div style={{ fontSize: '0.85rem', color: 'var(--text-secondary)', background: 'rgba(0, 0, 0, 0.25)', padding: '0.85rem 1rem', borderRadius: 'var(--radius-sm)', borderLeft: '3px solid var(--accent-cyan)' }}>
              <strong>Real-Time Simulation Dynamics:</strong> Over {simHorizonMonths} months, non-reinforced capabilities experienced
              pre-calibration exponential decay Ψ(x · D({formatScore(timeHorizonYears, 2)} yr)) (mean D = {formatScore(meanBackgroundDecayMultiplier, 3)}).
              Simultaneously, acquiring <strong>{selectedSkill.name}</strong> at σ* = {formatScore(customConfidence, 2)} yielded a net
              readiness shift of <strong>{primaryOppEval ? formatSignedScore(primaryOppEval.difference, 3) : 'N/A'}</strong> on {targetOpportunity.title}.
            </div>
          </div>

          {/* Cross-Opportunity Impact Grid */}
          <div className={styles.tableCard}>
            <div className={styles.tableHeaderBar}>
              <div>
                <h3 className={styles.tableTitle}>Simultaneous Cross-Opportunity Impact</h3>
                <span className={styles.tableSubtitle}>
                  How the single skill intervention shifts readiness across all evaluated target opportunities.
                </span>
              </div>
            </div>
            <div className={styles.oppDeltaGrid} style={{ padding: '1.25rem' }}>
              {liveSimulationResult.targetOpportunitiesEvaluated.map((item) => {
                const opp = RESEARCH_OPPORTUNITIES.find((o) => o.id === item.opportunityId);
                const isPositive = item.difference > 0;
                const isZero = item.difference === 0;

                return (
                  <div key={item.opportunityId} className={styles.oppDeltaCard}>
                    <div style={{ fontWeight: 700, color: 'var(--text-primary)', fontSize: '0.95rem' }}>
                      {opp?.title ?? item.opportunityId}
                    </div>
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                      <span style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>
                        {formatScore(item.baselineScore, 3)} → {formatScore(item.projectedScore, 3)}
                      </span>
                      <span
                        className={styles.monoVal}
                        style={{
                          fontWeight: 800,
                          color: isPositive ? '#34d399' : isZero ? 'var(--text-muted)' : '#fb7185',
                        }}
                      >
                        {formatSignedScore(item.difference, 3)}
                      </span>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

          {/* Post-Simulation Simulated Capabilities Breakdown */}
          <div className={styles.tableCard}>
            <div className={styles.tableHeaderBar}>
              <div>
                <h3 className={styles.tableTitle}>Simulated Capability State Vector (T&apos;)</h3>
                <span className={styles.tableSubtitle}>
                  Reflects the newly acquired capability node alongside background temporal decay on existing skills.
                </span>
              </div>
            </div>
            <div className={styles.tableResponsive}>
              <table className={styles.dataTable}>
                <thead>
                  <tr>
                    <th>Capability</th>
                    <th>Category</th>
                    <th>Initial CCS</th>
                    <th>Decay Applied</th>
                    <th>Simulated CCS (T&apos;)</th>
                    <th>Assessed Level</th>
                    <th>Intervention Status</th>
                  </tr>
                </thead>
                <tbody>
                  {liveSimulationResult.simulatedCapabilities.map((cap) => {
                    const isTargetSkill = cap.skillId === selectedSkill.id;
                    const initialCap = selectedCandidateWrapper.twin.demonstratedCapabilities.find(
                      (c) => c.skillId === cap.skillId
                    );
                    const initialScore = initialCap ? initialCap.confidenceScore : 0;
                    const decayInfo = skillDecayLookup.get(cap.skillId);
                    const wasReplacedByIntervention =
                      isTargetSkill && (!initialCap || cap.evidenceCount > initialCap.evidenceCount);

                    return (
                      <tr key={cap.id}>
                        <td style={{ fontWeight: 600, color: 'var(--text-primary)' }}>{cap.skillName}</td>
                        <td>{cap.category}</td>
                        <td className={styles.monoVal}>{formatScore(initialScore, 3)}</td>
                        <td className={styles.monoVal}>
                          {wasReplacedByIntervention ? (
                            <span style={{ color: 'var(--text-muted)' }}>— (Fresh, λ={formatScore(cap.decayLambda, 2)})</span>
                          ) : (
                            <span style={{ color: '#f59e0b' }}>
                              {formatScore(decayInfo?.decayMultiplier, 3)} (λ={formatScore(cap.decayLambda, 2)})
                            </span>
                          )}
                        </td>
                        <td className={styles.monoVal} style={{ color: wasReplacedByIntervention ? 'var(--accent-cyan)' : 'inherit', fontWeight: 700 }}>
                          {formatScore(cap.confidenceScore, 3)}
                        </td>
                        <td style={{ textTransform: 'capitalize' }}>{cap.assessedLevel}</td>
                        <td>
                          {wasReplacedByIntervention ? (
                            <span className={`${styles.statusBadge} ${styles.badgeFulfilled}`}>
                              Intervention Target
                            </span>
                          ) : (
                            <span className={`${styles.statusBadge} ${styles.badgePartial}`}>
                              Background Decayed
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
        </>
      )}

      {/* =========================================================================
          SUB-MODE 2: INTERACTIVE LONGITUDINAL COMPARISON
         ========================================================================= */}
      {subMode === 'interactive-long' && (
        <>
          <div className={styles.interactivePanel}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '0.5rem' }}>
              <h3 style={{ fontSize: '1.15rem', fontWeight: 700, color: 'var(--text-primary)' }}>
                Live Longitudinal Snapshot Engine: T(t₂) vs. T(t₁)
              </h3>
              <span className={styles.statusPill}>
                <span className={styles.statusPulse} />
                Snapshot State Differential Active
              </span>
            </div>

            <div className={styles.controlField} style={{ maxWidth: '400px' }}>
              <label className={styles.controlLabel}>Select Opportunity Role to Evaluate Progress</label>
              <select
                className={styles.selectControl}
                value={longOpportunityId}
                onChange={(e) => setLongOpportunityId(e.target.value)}
              >
                {RESEARCH_OPPORTUNITIES.map((o) => (
                  <option key={o.id} value={o.id}>
                    {o.title}
                  </option>
                ))}
              </select>
            </div>

            <div className={styles.simResultsGrid}>
              <div className={styles.simResultCard}>
                <span className={styles.miniMetricLabel}>Snapshot 1 (Year 0) Readiness</span>
                <span className={styles.monoVal} style={{ fontSize: '1.4rem' }}>
                  {liveLongitudinalResult.opportunityComparison
                    ? formatScore(liveLongitudinalResult.opportunityComparison.readinessBefore, 3)
                    : 'N/A'}
                </span>
                <span style={{ fontSize: '0.7rem', color: 'var(--text-muted)' }}>
                  Capstone Student Baseline
                </span>
              </div>

              <div className={styles.simResultCard}>
                <span className={styles.miniMetricLabel}>Snapshot 2 (Year 1) Readiness</span>
                <span className={styles.monoVal} style={{ fontSize: '1.4rem', color: '#34d399' }}>
                  {liveLongitudinalResult.opportunityComparison
                    ? formatScore(liveLongitudinalResult.opportunityComparison.readinessAfter, 3)
                    : 'N/A'}
                </span>
                <span style={{ fontSize: '0.7rem', color: 'var(--text-muted)' }}>
                  Production Contributor
                </span>
              </div>

              <div className={styles.simResultCard}>
                <span className={styles.miniMetricLabel}>Net Readiness Velocity (ΔM)</span>
                <span className={styles.monoVal} style={{ fontSize: '1.4rem', color: 'var(--accent-cyan)' }}>
                  {liveLongitudinalResult.opportunityComparison
                    ? formatSignedScore(liveLongitudinalResult.opportunityComparison.readinessDelta, 3)
                    : 'N/A'}
                </span>
                <span style={{ fontSize: '0.7rem', color: 'var(--text-muted)' }}>
                  365 Days Elapsed
                </span>
              </div>

              <div className={styles.simResultCard}>
                <span className={styles.miniMetricLabel}>Mean Confidence Growth (Δσ)</span>
                <span className={styles.monoVal} style={{ fontSize: '1.4rem', color: '#818cf8' }}>
                  {formatSignedScore(liveLongitudinalResult.averageConfidenceDelta, 3)}
                </span>
                <span style={{ fontSize: '0.7rem', color: 'var(--text-muted)' }}>
                  {liveLongitudinalResult.improvedCapabilitiesCount} Improved Capabilities
                </span>
              </div>
            </div>

            {/* Resolved & Persistent Gaps */}
            {liveLongitudinalResult.opportunityComparison && (
              <div style={{ display: 'flex', gap: '1.5rem', flexWrap: 'wrap', padding: '0.5rem 0' }}>
                <div>
                  <span style={{ fontSize: '0.75rem', fontWeight: 700, textTransform: 'uppercase', color: 'var(--text-muted)' }}>
                    Resolved Gaps ({liveLongitudinalResult.opportunityComparison.resolvedGaps.length}):
                  </span>
                  <div style={{ display: 'flex', gap: '0.4rem', marginTop: '0.3rem', flexWrap: 'wrap' }}>
                    {liveLongitudinalResult.opportunityComparison.resolvedGaps.map((id) => (
                      <span key={id} className={`${styles.statusBadge} ${styles.badgeFulfilled}`}>
                        ✓ {id.replace('skill-', '').replace(/-/g, ' ')}
                      </span>
                    ))}
                  </div>
                </div>

                <div>
                  <span style={{ fontSize: '0.75rem', fontWeight: 700, textTransform: 'uppercase', color: 'var(--text-muted)' }}>
                    Persistent Gaps ({liveLongitudinalResult.opportunityComparison.persistentGaps.length}):
                  </span>
                  <div style={{ display: 'flex', gap: '0.4rem', marginTop: '0.3rem', flexWrap: 'wrap' }}>
                    {liveLongitudinalResult.opportunityComparison.persistentGaps.map((id) => (
                      <span key={id} className={`${styles.statusBadge} ${styles.badgePartial}`}>
                        • {id.replace('skill-', '').replace(/-/g, ' ')}
                      </span>
                    ))}
                  </div>
                </div>
              </div>
            )}
          </div>

          {/* Detailed Trajectory Table */}
          <div className={styles.tableCard}>
            <div className={styles.tableHeaderBar}>
              <div>
                <h3 className={styles.tableTitle}>Capability Trajectory Evolution (Snapshot 1 → Snapshot 2)</h3>
                <span className={styles.tableSubtitle}>
                  Itemized capability confidence progression over the 365-day observation window.
                </span>
              </div>
            </div>
            <div className={styles.tableResponsive}>
              <table className={styles.dataTable}>
                <thead>
                  <tr>
                    <th>Competency</th>
                    <th>Category</th>
                    <th>Year 0 Confidence (t₁)</th>
                    <th>Year 1 Confidence (t₂)</th>
                    <th>Confidence Gain (Δσ)</th>
                    <th>Trajectory Trend</th>
                    <th>Level Progression</th>
                  </tr>
                </thead>
                <tbody>
                  {liveLongitudinalResult.capabilityTrajectories.map((traj) => (
                    <tr key={traj.skillId}>
                      <td style={{ fontWeight: 600, color: 'var(--text-primary)' }}>{traj.skillName}</td>
                      <td>{traj.category}</td>
                      <td className={styles.monoVal}>{formatScore(traj.confidenceBefore, 3)}</td>
                      <td className={styles.monoVal} style={{ color: 'var(--accent-cyan)' }}>
                        {formatScore(traj.confidenceAfter, 3)}
                      </td>
                      <td className={styles.monoVal} style={{ color: '#34d399', fontWeight: 700 }}>
                        {formatSignedScore(traj.confidenceDelta, 3)}
                      </td>
                      <td>
                        <span className={`${styles.statusBadge} ${styles.badgeFulfilled}`}>
                          {traj.trend}
                        </span>
                      </td>
                      <td style={{ textTransform: 'capitalize' }}>
                        {traj.assessedLevelBefore} → <strong>{traj.assessedLevelAfter}</strong>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </>
      )}

      {/* =========================================================================
          SUB-MODE 3: PUBLISHED IEEE BENCHMARKS (EXP-06 & EXP-07)
         ========================================================================= */}
      {subMode === 'ieee-benchmark' && (
        <>
          {/* Part 1: Counterfactual What-If Simulation (Figure 5 & Table F) */}
          <div className={styles.figureCard}>
            <div className={styles.figureHeader}>
              <div>
                <span className={styles.figureTag}>Figure 5 • Experiment 6 (What-If Sandbox)</span>
                <h3 className={styles.figureTitle}>Counterfactual Simulation: 6-Month Kubernetes Acquisition (T&apos;)</h3>
              </div>
              <span className={styles.statusPill}>Simulated Sandbox</span>
            </div>
            <div className={styles.figureImageContainer}>
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src="/figures/fig5_counterfactual_simulation.png"
                alt="Figure 5: Counterfactual Career Simulation over 6 Months"
                className={styles.figureImage}
              />
            </div>
            <div className={styles.figureFooter}>
              <div className={styles.figureCaption}>
                <strong>Figure 5 Description:</strong> Evaluates Candidate C asking What-If: <em>&ldquo;What if I acquire advanced Kubernetes
                orchestration (target confidence σ = 0.80) over a 6-month horizon with verified code repository evidence?&rdquo;</em>
              </div>
              <div className={styles.figureTakeaway}>
                <strong>Key Scientific Takeaway:</strong> The counterfactual engine balances affirmative skill acquisition against ongoing pre-calibration background decay
                using per-skill taxonomy λ_k (SQL 0.10, Python 0.15, Distributed Systems 0.20, Docker 0.25; mean λ = 0.175/yr, effective ln(2)/mean λ = 3.96 yr).
                Existing unreinforced skills experience mean decay D(0.5yr) = {formatScore(exp6MeanDecay, 4)} (-{formatScore((1 - exp6MeanDecay) * 100, 1)}% raw support),
                yet the high leverage of Kubernetes drives Cloud Platform readiness from M = {formatScore(exp6.baselineReadiness, 3)} to M&apos; = {formatScore(exp6.projectedReadiness, 3)} (net shift ΔM = {formatSignedScore(exp6.readinessShift, 3)}).
              </div>
            </div>
          </div>

          {/* Table F Data Card */}
          <div className={styles.tableCard}>
            <div className={styles.tableHeaderBar}>
              <div>
                <h3 className={styles.tableTitle}>Table F: Counterfactual Simulation Benchmark (6-Month Horizon)</h3>
                <span className={styles.tableSubtitle}>
                  Quantitative readiness delta accounting for concurrent pre-calibration per-skill decay (mean background D(0.5yr) = {formatScore(exp6MeanDecay, 4)}; 4-skill mean λ = 0.175/yr).
                </span>
              </div>
            </div>
            <div className={styles.tableResponsive}>
              <table className={styles.dataTable}>
                <thead>
                  <tr>
                    <th>Target Opportunity</th>
                    <th>Hypothetical Skill Intervention</th>
                    <th>Time Horizon</th>
                    <th>Mean Decay Multiplier</th>
                    <th>Baseline Readiness M</th>
                    <th>Simulated Readiness M&apos;</th>
                    <th>Readiness Shift (ΔM)</th>
                  </tr>
                </thead>
                <tbody>
                  {tableF.map((row) => (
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
            </div>
          </div>

          {/* Part 2: Longitudinal Evolution over 12 Months (Figure 6 & Table G) */}
          <div className={styles.figureCard} style={{ marginTop: '1rem' }}>
            <div className={styles.figureHeader}>
              <div>
                <span className={styles.figureTag}>Figure 6 • Experiment 7 (Longitudinal Twin Trajectory)</span>
                <h3 className={styles.figureTitle}>Longitudinal Snapshot Progression over 12-Month Interval</h3>
              </div>
              <span className={styles.statusPill}>Historical Time Series</span>
            </div>
            <div className={styles.figureImageContainer}>
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src="/figures/fig6_longitudinal_trajectory.png"
                alt="Figure 6: Longitudinal Twin Snapshot Progression over 1 Year"
                className={styles.figureImage}
              />
            </div>
            <div className={styles.figureFooter}>
              <div className={styles.figureCaption}>
                <strong>Figure 6 Description:</strong> Tracks career progression between Snapshot 1 (June 2025: Student Capstone, Candidate B 2025 profile)
                and Snapshot 2 (June 2026: Production contributor, Candidate C profile) evaluated against Senior Distributed Systems Engineer.
              </div>
              <div className={styles.figureTakeaway}>
                <strong>Key Scientific Takeaway:</strong> Over {exp7.timeSpanDays} days, mean capability confidence increased from{' '}
                {formatScore(exp7.averageConfidenceBefore, 3)} to {formatScore(exp7.averageConfidenceAfter, 3)} (ΔCCS = {formatSignedScore(exp7CcsDelta, 3)}).
                The candidate successfully resolved {exp7.resolvedGaps.length} critical competency gaps (Distributed Systems and Python), elevating role readiness
                from M = {formatScore(exp7.readinessBefore, 3)} to M&apos; = {formatScore(exp7.readinessAfter, 3)}.
              </div>
            </div>
          </div>

          {/* Table G Data Card */}
          <div className={styles.tableCard}>
            <div className={styles.tableHeaderBar}>
              <div>
                <h3 className={styles.tableTitle}>Table G: Longitudinal Career Twin Snapshot Evolution</h3>
                <span className={styles.tableSubtitle}>
                  Immutable state snapshots comparing capability progression and target role gap resolution across 12 months.
                </span>
              </div>
            </div>
            <div className={styles.tableResponsive}>
              <table className={styles.dataTable}>
                <thead>
                  <tr>
                    <th>Snapshot State</th>
                    <th>Recorded Timestamp</th>
                    <th>Elapsed Days</th>
                    <th>Capabilities Count</th>
                    <th>Mean CCS σ</th>
                    <th>Role Readiness M</th>
                    <th>Gaps Resolved</th>
                    <th>Cumulative Readiness Gain (ΔM)</th>
                  </tr>
                </thead>
                <tbody>
                  {tableG.map((row) => (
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
                        {row.resolvedGapsCount > 0 ? (
                          <span className={`${styles.statusBadge} ${styles.badgeFulfilled}`}>
                            +{row.resolvedGapsCount} Gaps Resolved
                          </span>
                        ) : (
                          <span style={{ color: 'var(--text-muted)' }}>0</span>
                        )}
                      </td>
                      <td className={styles.monoVal} style={{ color: 'var(--accent-cyan)', fontWeight: 800 }}>
                        {formatSignedScore(row.cumulativeReadinessGain, 3)}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </>
      )}
    </div>
  );
}
