'use client';

import React, { useState } from 'react';
import { Badge, SectionHeading } from '@/components/ui';
import {
  CANDIDATE_WRAPPERS,
  RESEARCH_OPPORTUNITIES,
  evaluationTablesData,
} from '@/lib/researchData';
import { formatScore, formatSignedScore } from '@/lib/dashboardUtils';
import {
  getPriorityMeta,
  getReadinessMeta,
  getRequirementStatusMeta,
  getSkillLevelMeta,
  getSkillRecommendation,
  toPercent,
  toSignedPoints,
} from '@/components/portal/guidance';
import type { RequirementMatchStatus } from '@/types/scoring';
import styles from './marketing.module.css';

type PreviewTab = 'skills' | 'gaps' | 'growth';

const FRIENDLY_SAMPLE_LABELS: Record<string, { short: string; note: string; context: string }> = {
  'candidate-a-declared-only': {
    short: 'Sample A · Skills Listed',
    note: 'Lists skills for this role, with no project evidence linked yet.',
    context:
      'A low or zero readiness score does not mean this person has no skills. It simply means no project evidence has been linked yet to demonstrate those skills against the selected role.',
  },
  'candidate-b-moderate-evidence': {
    short: 'Sample B · Early Projects',
    note: 'Has started supporting skills with a few early projects.',
    context:
      'Early projects are a strong start — a lower role-readiness level does not mean low ability. It reflects that deeper, role-relevant project evidence is still needed for this specific role.',
  },
  'candidate-c-strong-evidence': {
    short: 'Sample C · Strong Projects',
    note: 'Supports most target skills with recent, hands-on project work.',
    context:
      'Most expectations for this role are backed by recent project evidence, making the remaining gaps easy to prioritize.',
  },
  'candidate-d-stale-evidence': {
    short: 'Sample D · Older Projects',
    note: 'Demonstrated strong skills in past projects that now need a refresh.',
    context:
      'A lower score here does not mean those skills are lost — it reflects that older project evidence carries less weight until supported by recent work.',
  },
};

export function ProductPreviewSection() {
  const [activeTab, setActiveTab] = useState<PreviewTab>('skills');
  const [candidateId, setCandidateId] = useState<string>(CANDIDATE_WRAPPERS[2].id);

  const selectedCandidate =
    CANDIDATE_WRAPPERS.find((c) => c.id === candidateId) ?? CANDIDATE_WRAPPERS[2];
  const backendOpp = RESEARCH_OPPORTUNITIES[0];
  const backendEval = selectedCandidate.evaluations[backendOpp.id];
  const capMap = new Map(
    selectedCandidate.twin.demonstratedCapabilities.map((cap) => [cap.skillId, cap])
  );

  const readinessScore = backendEval?.readiness.overallMatchScore ?? 0;
  const readinessMeta = getReadinessMeta(readinessScore);
  const friendlySample = FRIENDLY_SAMPLE_LABELS[selectedCandidate.id] ?? {
    short: selectedCandidate.label,
    note: selectedCandidate.description,
    context:
      'Role readiness reflects demonstrated evidence against the requirements of the selected role.',
  };

  const skillRows = selectedCandidate.candidate.declaredSkills.map((decl) => {
    const demo = capMap.get(decl.id);
    const score = demo?.confidenceScore ?? 0;
    const evidenceCount = demo?.evidenceIds?.length ?? 0;
    const meta = getSkillLevelMeta(score, evidenceCount > 0);
    return {
      id: decl.id,
      name: decl.name,
      declaredLevel: decl.selfAssessedLevel,
      demoLevel: demo ? demo.assessedLevel : 'Unproven',
      score,
      evidenceCount,
      meta,
    };
  });

  const weakestSkill = [...skillRows].sort((a, b) => a.score - b.score)[0];

  const tableD = evaluationTablesData.tables.tableD_skillGaps;
  const tableE = evaluationTablesData.tables.tableE_skillImpactRanking;
  const tableF = evaluationTablesData.tables.tableF_counterfactualSimulation;

  return (
    <section id="preview" className={styles.section} aria-labelledby="product-preview-heading">
      <div className={styles.container}>
        <SectionHeading
          eyebrow="Interactive Preview"
          eyebrowTone="brand"
          title="See How CareerTwin Reads Real Project Evidence"
          subtitle="Switch between sample profiles and explore skills, gaps, and growth projections powered directly by the live engine."
          align="center"
        />

        <div className={styles.previewShell}>
          <div className={styles.previewChromeBar}>
            <div className={styles.chromeLeft}>
              <div className={styles.windowDots} aria-hidden="true">
                <span className={styles.dot} />
                <span className={styles.dot} />
                <span className={styles.dot} />
              </div>
              <div className={styles.previewTabs} role="tablist" aria-label="Product preview views">
                <button
                  type="button"
                  role="tab"
                  aria-selected={activeTab === 'skills'}
                  className={`${styles.previewTabBtn} ${activeTab === 'skills' ? styles.previewTabActive : ''}`}
                  onClick={() => setActiveTab('skills')}
                >
                  My Skills
                </button>
                <button
                  type="button"
                  role="tab"
                  aria-selected={activeTab === 'gaps'}
                  className={`${styles.previewTabBtn} ${activeTab === 'gaps' ? styles.previewTabActive : ''}`}
                  onClick={() => setActiveTab('gaps')}
                >
                  Skill Gaps
                </button>
                <button
                  type="button"
                  role="tab"
                  aria-selected={activeTab === 'growth'}
                  className={`${styles.previewTabBtn} ${activeTab === 'growth' ? styles.previewTabActive : ''}`}
                  onClick={() => setActiveTab('growth')}
                >
                  Growth Preview
                </button>
              </div>
            </div>
            <Badge tone="warning">Synthetic Sample Data</Badge>
          </div>

          <div className={styles.previewStage}>
            {activeTab === 'skills' && (
              <>
                <div className={styles.previewTopIntro}>
                  <div className={styles.candidateSwitchRow} role="radiogroup" aria-label="Choose a sample profile">
                    {CANDIDATE_WRAPPERS.map((wrapper) => {
                      const label = FRIENDLY_SAMPLE_LABELS[wrapper.id]?.short ?? wrapper.label;
                      return (
                        <button
                          key={wrapper.id}
                          type="button"
                          role="radio"
                          aria-checked={wrapper.id === candidateId}
                          className={`${styles.chipBtn} ${wrapper.id === candidateId ? styles.chipBtnActive : ''}`}
                          onClick={() => setCandidateId(wrapper.id)}
                        >
                          {label}
                        </button>
                      );
                    })}
                  </div>
                  <p className={styles.previewSampleNote}>
                    {friendlySample.note} Target role: <strong>{backendOpp.title}</strong>.
                  </p>
                  <div className={styles.previewContextNote} role="note">
                    {friendlySample.context}
                  </div>
                </div>

                <div className={styles.previewKpiRow}>
                  <div className={styles.kpiBox}>
                    <span className={styles.miniKpiLabel}>Role Readiness</span>
                    <div style={{ marginTop: '0.12rem' }}>
                      <Badge tone={readinessMeta.tone}>{readinessMeta.label}</Badge>
                    </div>
                    <div className={styles.inlineMeterTrack} style={{ marginTop: '0.32rem' }}>
                      <div
                        className={readinessScore >= 0.45 ? styles.meterFillTeal : readinessScore > 0 ? styles.meterFillMuted : styles.meterFillError}
                        style={{ width: `${Math.max(readinessScore > 0 ? 6 : 0, Math.round(readinessScore * 100))}%` }}
                      />
                    </div>
                  </div>
                  <div className={styles.kpiBox}>
                    <span className={styles.miniKpiLabel}>Skills Demonstrated</span>
                    <span className={styles.kpiFriendlyValue} style={{ color: 'var(--brand-primary)' }}>
                      {selectedCandidate.twin.demonstratedCapabilities.length} of {selectedCandidate.candidate.declaredSkills.length}
                    </span>
                    <span className={styles.miniKpiSub}>For this selected role</span>
                  </div>
                  <div className={styles.kpiBox}>
                    <span className={styles.miniKpiLabel}>Linked Projects</span>
                    <span className={styles.kpiFriendlyValue} style={{ color: 'var(--brand-teal)' }}>
                      {selectedCandidate.candidate.evidenceList.length}
                    </span>
                    <span className={styles.miniKpiSub}>
                      {selectedCandidate.candidate.evidenceList.length > 0 ? 'Sample artifacts linked' : 'None linked yet'}
                    </span>
                  </div>
                  <div className={styles.kpiBox}>
                    <span className={styles.miniKpiLabel}>Top Focus Next</span>
                    <span className={styles.kpiFriendlyValue}>
                      {weakestSkill ? weakestSkill.name : 'All set'}
                    </span>
                    <span className={styles.miniKpiSub}>
                      {weakestSkill ? weakestSkill.meta.label : 'Ready to apply'}
                    </span>
                  </div>
                </div>

                <div className={styles.previewSkillCards}>
                  {skillRows.map((row) => {
                    const fillClass =
                      row.meta.barVariant === 'teal'
                        ? styles.meterFillTeal
                        : row.meta.barVariant === 'warn'
                          ? styles.meterFillMuted
                          : styles.meterFillError;

                    return (
                      <div key={row.id} className={styles.previewSkillCard}>
                        <div className={styles.previewSkillHead}>
                          <div>
                            <div className={styles.previewSkillName}>{row.name}</div>
                            <span className={styles.previewSkillMeta}>
                              {row.evidenceCount > 0
                                ? `${row.evidenceCount} ${row.evidenceCount === 1 ? 'project item' : 'project items'} linked`
                                : 'Listed on profile — add proof'}
                            </span>
                          </div>
                          <Badge tone={row.meta.tone}>{row.meta.label}</Badge>
                        </div>
                        <div className={styles.meterTrack}>
                          <div className={styles.meterClip}>
                            <div
                              className={fillClass}
                              style={{ width: `${Math.max(row.score > 0 ? 6 : 0, Math.min(100, row.score * 100))}%` }}
                            />
                          </div>
                        </div>
                        <p className={styles.previewSkillAdvice}>{row.meta.shortAdvice}</p>
                      </div>
                    );
                  })}
                </div>

                <details className={styles.techDetails}>
                  <summary className={styles.techSummary}>
                    <span>Technical Details (raw scores &amp; comparison)</span>
                    <span aria-hidden="true">▾</span>
                  </summary>
                  <div className={styles.techBody}>
                    <p className={styles.techNote}>
                      Synthetic fixture <code>{selectedCandidate.id}</code> evaluated against{' '}
                      <strong>{backendOpp.title}</strong>: Readiness{' '}
                      <code>{formatScore(readinessScore, 3)}</code>, Unverified risk{' '}
                      <code>{formatScore(backendEval?.readiness.unverifiedRiskScore, 3)}</code>,
                      Keyword overlap baseline{' '}
                      <code>{formatScore(backendEval?.baseline.baselineMatchScore, 3)}</code>.
                    </p>
                    <div className={styles.tableScroll}>
                      <table className={styles.dataTable}>
                        <thead>
                          <tr>
                            <th>Skill</th>
                            <th>Declared</th>
                            <th>Assessed</th>
                            <th>Score</th>
                            <th>Evidence</th>
                          </tr>
                        </thead>
                        <tbody>
                          {skillRows.map((row) => (
                            <tr key={row.id}>
                              <td>{row.name}</td>
                              <td style={{ textTransform: 'capitalize' }}>{row.declaredLevel}</td>
                              <td style={{ textTransform: 'capitalize' }}>{row.demoLevel}</td>
                              <td className={styles.mono}>{formatScore(row.score, 3)}</td>
                              <td className={styles.mono}>{row.evidenceCount}</td>
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    </div>
                  </div>
                </details>
              </>
            )}

            {activeTab === 'gaps' && (
              <>
                <div className={styles.previewTopIntro}>
                  <div className={styles.previewHeaderInline}>
                    <strong className={styles.previewSectionTitle}>
                      Sample C exploring Cloud Platform &amp; Infrastructure Engineer
                    </strong>
                    <Badge tone="teal">Actionable Priorities</Badge>
                  </div>
                  <p className={styles.previewSampleNote}>
                    See which role skills are already ready, which need stronger proof, and the single project idea that helps most next.
                  </p>
                </div>

                <div className={styles.previewSkillCards}>
                  {tableD.map((row) => {
                    const statusMeta = getRequirementStatusMeta(row.status as RequirementMatchStatus);
                    const fillClass =
                      row.status === 'fulfilled'
                        ? styles.meterFillTeal
                        : row.status === 'partially_evidenced'
                          ? styles.meterFillMuted
                          : styles.meterFillError;
                    return (
                      <div key={row.requirementId} className={styles.previewSkillCard}>
                        <div className={styles.previewSkillHead}>
                          <div>
                            <div className={styles.previewSkillName}>{row.skillName}</div>
                            <span className={styles.previewSkillMeta}>{statusMeta.explanation}</span>
                          </div>
                          <Badge tone={statusMeta.tone}>{statusMeta.label}</Badge>
                        </div>
                        <div className={styles.meterTrack}>
                          <div className={styles.meterClip}>
                            <div
                              className={fillClass}
                              style={{
                                width: `${Math.max(row.candidateCapabilityScore > 0 ? 6 : 0, Math.min(100, row.candidateCapabilityScore * 100))}%`,
                              }}
                            />
                          </div>
                          <span
                            className={styles.thresholdTick}
                            style={{ left: `${Math.min(100, row.requiredThreshold * 100)}%` }}
                            title={`Role expectation: ${toPercent(row.requiredThreshold)}`}
                            aria-hidden="true"
                          />
                        </div>
                      </div>
                    );
                  })}
                </div>

                <div className={styles.simGrid}>
                  {tableE.map((item) => {
                    const prio = getPriorityMeta(item.marginalReadinessGain_SIS);
                    const rec = getSkillRecommendation(
                      item.skillId,
                      item.skillName,
                      'gap',
                      'Cloud Platform & Infrastructure Engineer'
                    );
                    return (
                      <div key={item.skillId} className={styles.simCard}>
                        <div className={styles.previewHeaderInline}>
                          <strong className={styles.previewSkillName}>
                            #{item.rank} Focus on {item.skillName}
                          </strong>
                          <Badge tone={prio.tone}>{prio.label}</Badge>
                        </div>
                        <div className={styles.liftBanner}>
                          Estimated role readiness boost:{' '}
                          <strong>{toSignedPoints(item.marginalReadinessGain_SIS)}</strong>
                        </div>
                        <p className={styles.previewSkillAdvice}>{rec.nextStep}</p>
                        <span className={styles.previewSkillMeta}>Suggested proof: {rec.suggestedArtifact}</span>
                      </div>
                    );
                  })}
                </div>

                <details className={styles.techDetails}>
                  <summary className={styles.techSummary}>
                    <span>Technical Details (thresholds, weights &amp; impact scores)</span>
                    <span aria-hidden="true">▾</span>
                  </summary>
                  <div className={styles.techBody}>
                    <div className={styles.tableScroll}>
                      <table className={styles.dataTable}>
                        <thead>
                          <tr>
                            <th>Requirement</th>
                            <th>Weight</th>
                            <th>Threshold</th>
                            <th>Score</th>
                            <th>Gap</th>
                          </tr>
                        </thead>
                        <tbody>
                          {tableD.map((row) => (
                            <tr key={row.requirementId}>
                              <td>{row.skillName}</td>
                              <td className={styles.mono}>{row.weight}</td>
                              <td className={styles.mono}>{formatScore(row.requiredThreshold, 2)}</td>
                              <td className={styles.mono}>{formatScore(row.candidateCapabilityScore, 3)}</td>
                              <td className={styles.mono}>{formatScore(row.gapMagnitude, 3)}</td>
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    </div>
                    <p className={styles.techNote}>
                      Impact breakdown:{' '}
                      {tableE
                        .map(
                          (item) =>
                            `${item.skillName}: SIS ${formatSignedScore(item.marginalReadinessGain_SIS, 3)} (ΔVer ${formatSignedScore(item.verifiedScoreDelta, 3)}, ΔRisk ${formatSignedScore(-item.riskScoreReduction, 3)})`
                        )
                        .join(' · ')}
                    </p>
                  </div>
                </details>
              </>
            )}

            {activeTab === 'growth' && (
              <>
                <div className={styles.previewTopIntro}>
                  <div className={styles.previewHeaderInline}>
                    <strong className={styles.previewSectionTitle}>
                      What if Sample C builds strong Kubernetes experience over 6 months?
                    </strong>
                    <Badge tone="purple">6-Month Scenario</Badge>
                  </div>
                  <p className={styles.previewSampleNote}>
                    Focused practice lifts roles that need Kubernetes — while strengthening one
                    skill does not automatically maintain your other skills over time.
                  </p>
                </div>

                <div className={styles.simGrid}>
                  {tableF.map((row) => {
                    const isPositive = row.readinessShiftDelta >= 0;
                    const beforeMeta = getReadinessMeta(row.baselineReadiness);
                    const afterMeta = getReadinessMeta(row.projectedReadiness);
                    return (
                      <div key={row.targetOpportunityId} className={styles.simCard}>
                        <div className={styles.previewHeaderInline}>
                          <strong className={styles.previewSkillName}>{row.opportunityTitle}</strong>
                          <Badge tone={isPositive ? 'success' : 'warning'}>
                            {(() => {
                              const pts = Math.round(row.readinessShiftDelta * 100);
                              if (pts === 0) return 'About the same';
                              const unit = Math.abs(pts) === 1 ? 'pt' : 'pts';
                              return pts > 0 ? `Up ${pts} ${unit}` : `Down ${Math.abs(pts)} ${unit}`;
                            })()}
                          </Badge>
                        </div>

                        <div className={styles.roleShiftRow}>
                          <Badge tone={beforeMeta.tone}>{beforeMeta.label}</Badge>
                          <span className={styles.roleShiftArrow} aria-hidden="true">→</span>
                          <Badge tone={afterMeta.tone}>{afterMeta.label}</Badge>
                        </div>

                        <div className={styles.beforeAfterStack}>
                          <div className={styles.pairedBarRow}>
                            <div className={styles.pairedBarMeta}>
                              <span>Today</span>
                              <span className={styles.pairedMuted}>{beforeMeta.label}</span>
                            </div>
                            <div className={styles.inlineMeterTrack}>
                              <div
                                className={styles.meterFillNeutral}
                                style={{ width: `${Math.min(100, Math.round(row.baselineReadiness * 100))}%` }}
                              />
                            </div>
                          </div>
                          <div className={styles.pairedBarRow}>
                            <div className={styles.pairedBarMeta}>
                              <span>In 6 months</span>
                              <span className={isPositive ? styles.pairedTeal : styles.pairedWarn}>
                                {afterMeta.label}
                              </span>
                            </div>
                            <div className={styles.inlineMeterTrack}>
                              <div
                                className={isPositive ? styles.meterFillTeal : styles.meterFillMuted}
                                style={{ width: `${Math.min(100, Math.round(row.projectedReadiness * 100))}%` }}
                              />
                            </div>
                          </div>
                        </div>

                        <p className={styles.previewSkillAdvice}>
                          {isPositive
                            ? 'Positive shift — building hands-on Kubernetes proof directly supports what this role expects.'
                            : 'Small dip — focusing on Kubernetes alone does not keep other skills fresh over 6 months without periodic practice.'}
                        </p>
                      </div>
                    );
                  })}
                </div>

                <details className={styles.techDetails}>
                  <summary className={styles.techSummary}>
                    <span>Technical Details (scenario inputs &amp; exact shifts)</span>
                    <span aria-hidden="true">▾</span>
                  </summary>
                  <div className={styles.techBody}>
                    <p className={styles.techNote}>
                      EXP-06 counterfactual run: target Kubernetes confidence{' '}
                      <code>0.80</code>, horizon <code>6 months</code>, mean decay factor{' '}
                      <code>{formatScore(tableF[0]?.temporalDecayFactorApplied, 4)}</code>.
                    </p>
                    <p className={styles.techNote}>
                      {tableF
                        .map(
                          (row) =>
                            `${row.opportunityTitle}: ${formatScore(row.baselineReadiness, 3)} → ${formatScore(row.projectedReadiness, 3)} (${formatSignedScore(row.readinessShiftDelta, 3)})`
                        )
                        .join(' · ')}
                    </p>
                  </div>
                </details>
              </>
            )}
          </div>
        </div>
      </div>
    </section>
  );
}
