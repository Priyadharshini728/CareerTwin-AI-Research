'use client';

import React, { useState } from 'react';
import styles from './dashboard.module.css';
import { evaluationTablesData } from '@/lib/researchData';
import { formatScore, formatSignedScore } from '@/lib/dashboardUtils';

export function BaselineVsProposedTab() {
  const [filterCandidate, setFilterCandidate] = useState<string>('all');
  const [filterOpportunity, setFilterOpportunity] = useState<string>('all');

  // Interactive Contrast Inspector State
  const [compareCandAId, setCompareCandAId] = useState<string>('candidate-a-declared-only');
  const [compareCandBId, setCompareCandBId] = useState<string>('candidate-c-strong-evidence');
  const [compareOppId, setCompareOppId] = useState<string>('opp-senior-backend');

  const rows = evaluationTablesData.tables.tableH_baselineVsProposed;
  const backendA = rows.find((r) => r.candidateId === 'candidate-a-declared-only' && r.opportunityId === 'opp-senior-backend');
  const backendB = rows.find((r) => r.candidateId === 'candidate-b-moderate-evidence' && r.opportunityId === 'opp-senior-backend');
  const backendC = rows.find((r) => r.candidateId === 'candidate-c-strong-evidence' && r.opportunityId === 'opp-senior-backend');
  const backendD = rows.find((r) => r.candidateId === 'candidate-d-stale-evidence' && r.opportunityId === 'opp-senior-backend');

  const filteredRows = rows.filter((row) => {
    if (filterCandidate !== 'all' && row.candidateId !== filterCandidate) return false;
    if (filterOpportunity !== 'all' && row.opportunityId !== filterOpportunity) return false;
    return true;
  });

  const rowA = rows.find((r) => r.candidateId === compareCandAId && r.opportunityId === compareOppId);
  const rowB = rows.find((r) => r.candidateId === compareCandBId && r.opportunityId === compareOppId);

  return (
    <div className={styles.section} role="tabpanel" id="panel-baseline" aria-labelledby="tab-baseline">
      {/* Header */}
      <div className={styles.sectionHeader}>
        <h2 className={styles.sectionTitle}>
          <span>⚖️</span> Baseline Keyword Model vs. Proposed CareerTwin Model (Table H)
        </h2>
        <p className={styles.sectionDescription}>
          Direct benchmark comparison between the conventional declared-keyword matching baseline and the proposed CareerTwin
          evidence-grounded matching framework. This demonstrates the quantitative resistance of CareerTwin against keyword inflation.
        </p>
      </div>

      {/* Interactive Profile Contrast Inspector */}
      <div className={styles.interactivePanel}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '0.5rem' }}>
          <div>
            <span className={styles.mathCardTag}>Interactive Contrast Inspector</span>
            <h3 style={{ fontSize: '1.15rem', fontWeight: 700, color: 'var(--text-primary)', marginTop: '0.2rem' }}>
              Side-by-Side Candidate Evaluation against Target Role
            </h3>
          </div>
          <span className={styles.statusPill}>Live Matrix Inspector</span>
        </div>

        <div className={styles.controlsGrid}>
          <div className={styles.controlField}>
            <label className={styles.controlLabel}>Candidate 1 (Reference Profile)</label>
            <select
              className={styles.selectControl}
              value={compareCandAId}
              onChange={(e) => setCompareCandAId(e.target.value)}
            >
              <option value="candidate-a-declared-only">Candidate A (Declared Only)</option>
              <option value="candidate-b-moderate-evidence">Candidate B (Moderate Capstone)</option>
              <option value="candidate-c-strong-evidence">Candidate C (Strong Production)</option>
              <option value="candidate-d-stale-evidence">Candidate D (Stale 5-Year)</option>
            </select>
          </div>

          <div className={styles.controlField}>
            <label className={styles.controlLabel}>Candidate 2 (Comparison Profile)</label>
            <select
              className={styles.selectControl}
              value={compareCandBId}
              onChange={(e) => setCompareCandBId(e.target.value)}
            >
              <option value="candidate-a-declared-only">Candidate A (Declared Only)</option>
              <option value="candidate-b-moderate-evidence">Candidate B (Moderate Capstone)</option>
              <option value="candidate-c-strong-evidence">Candidate C (Strong Production)</option>
              <option value="candidate-d-stale-evidence">Candidate D (Stale 5-Year)</option>
            </select>
          </div>

          <div className={styles.controlField}>
            <label className={styles.controlLabel}>Evaluation Role Archetype</label>
            <select
              className={styles.selectControl}
              value={compareOppId}
              onChange={(e) => setCompareOppId(e.target.value)}
            >
              <option value="opp-senior-backend">Senior Distributed Systems Engineer</option>
              <option value="opp-cloud-platform">Cloud Platform & Infrastructure Engineer</option>
              <option value="opp-data-systems">Data Infrastructure Engineer</option>
            </select>
          </div>
        </div>

        {/* Side-by-Side Comparison Cards */}
        {rowA && rowB && (
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(320px, 1fr))', gap: '1.25rem', marginTop: '0.5rem' }}>
            <div className={styles.simResultCard} style={{ background: 'rgba(10, 14, 23, 0.85)', border: '1px solid var(--card-border)' }}>
              <div style={{ fontSize: '0.75rem', fontWeight: 700, textTransform: 'uppercase', color: 'var(--text-muted)' }}>
                Candidate 1
              </div>
              <h4 style={{ fontSize: '1.1rem', fontWeight: 800, color: 'var(--text-primary)', margin: '0.2rem 0 0.5rem' }}>
                {rowA.candidateLabel}
              </h4>
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '0.75rem', margin: '0.5rem 0' }}>
                <div className={styles.miniMetric}>
                  <span className={styles.miniMetricLabel}>Keyword ATS Match</span>
                  <span className={styles.monoVal} style={{ color: '#f87171', fontSize: '1.25rem' }}>
                    {formatScore(rowA.baselineMatchScore, 3)}
                  </span>
                </div>
                <div className={styles.miniMetric}>
                  <span className={styles.miniMetricLabel}>CareerTwin Readiness</span>
                  <span className={styles.monoVal} style={{ color: 'var(--accent-cyan)', fontSize: '1.25rem' }}>
                    {formatScore(rowA.proposedReadinessScore, 3)}
                  </span>
                </div>
              </div>
              <div style={{ fontSize: '0.8rem', color: 'var(--text-secondary)', lineHeight: 1.45 }}>
                Evidenced Skills: <strong>{rowA.evidencedSkillCount}/{rowA.declaredSkillCount}</strong> • Mean CCS: <strong>{formatScore(rowA.meanCCS, 3)}</strong> • Risk: <strong>{formatScore(rowA.unverifiedRisk, 2)}</strong>
              </div>
              <div style={{ fontSize: '0.75rem', color: '#94a3b8', fontStyle: 'italic', marginTop: '0.5rem', borderTop: '1px solid rgba(255,255,255,0.05)', paddingTop: '0.5rem' }}>
                {rowA.scientificNote}
              </div>
            </div>

            <div className={styles.simResultCard} style={{ background: 'rgba(10, 14, 23, 0.85)', border: '1px solid var(--card-border)' }}>
              <div style={{ fontSize: '0.75rem', fontWeight: 700, textTransform: 'uppercase', color: 'var(--text-muted)' }}>
                Candidate 2
              </div>
              <h4 style={{ fontSize: '1.1rem', fontWeight: 800, color: 'var(--text-primary)', margin: '0.2rem 0 0.5rem' }}>
                {rowB.candidateLabel}
              </h4>
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '0.75rem', margin: '0.5rem 0' }}>
                <div className={styles.miniMetric}>
                  <span className={styles.miniMetricLabel}>Keyword ATS Match</span>
                  <span className={styles.monoVal} style={{ color: '#f87171', fontSize: '1.25rem' }}>
                    {formatScore(rowB.baselineMatchScore, 3)}
                  </span>
                </div>
                <div className={styles.miniMetric}>
                  <span className={styles.miniMetricLabel}>CareerTwin Readiness</span>
                  <span className={styles.monoVal} style={{ color: 'var(--accent-cyan)', fontSize: '1.25rem' }}>
                    {formatScore(rowB.proposedReadinessScore, 3)}
                  </span>
                </div>
              </div>
              <div style={{ fontSize: '0.8rem', color: 'var(--text-secondary)', lineHeight: 1.45 }}>
                Evidenced Skills: <strong>{rowB.evidencedSkillCount}/{rowB.declaredSkillCount}</strong> • Mean CCS: <strong>{formatScore(rowB.meanCCS, 3)}</strong> • Risk: <strong>{formatScore(rowB.unverifiedRisk, 2)}</strong>
              </div>
              <div style={{ fontSize: '0.75rem', color: '#94a3b8', fontStyle: 'italic', marginTop: '0.5rem', borderTop: '1px solid rgba(255,255,255,0.05)', paddingTop: '0.5rem' }}>
                {rowB.scientificNote}
              </div>
            </div>
          </div>
        )}
      </div>

      {/* Embedded Publication Figure 3 */}
      <div className={styles.figureCard}>
        <div className={styles.figureHeader}>
          <div>
            <span className={styles.figureTag}>Figure 3 • IEEE Publication Benchmark</span>
            <h3 className={styles.figureTitle}>Keyword Baseline Match vs. CareerTwin Proposed Readiness</h3>
          </div>
          <span className={styles.statusPill}>DPI 300 Publication Asset</span>
        </div>
        <div className={styles.figureImageContainer}>
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src="/figures/fig3_baseline_vs_proposed_readiness.png"
            alt="Figure 3: Keyword Baseline Match vs Proposed Readiness across Candidates A, B, C, D"
            className={styles.figureImage}
          />
        </div>
        <div className={styles.figureFooter}>
          <div className={styles.figureCaption}>
            <strong>Figure 3 Description:</strong> Side-by-side comparison of match scores across four controlled candidate conditions:
            Declared-Only (A), Moderate Capstone Evidence (B), Strong Production Evidence (C), and Stale 5-Year Evidence (D).
            The conventional keyword baseline assigns an invariant score of 1.000 (100% match) to all four profiles.
          </div>
          <div className={styles.figureTakeaway}>
            <strong>Key Scientific Takeaway:</strong> Conventional keyword matching cannot discriminate between ungrounded claims (A: {formatScore(backendA?.baselineMatchScore, 3)})
            and verified senior engineering (C: {formatScore(backendC?.baselineMatchScore, 3)}). The CareerTwin model assigns{' '}
            {formatScore(backendA?.proposedReadinessScore, 3)} to A, {formatScore(backendB?.proposedReadinessScore, 3)} to B (below threshold),{' '}
            {formatScore(backendC?.proposedReadinessScore, 3)} to C, and detects 5-year staleness in D ({formatScore(backendD?.proposedReadinessScore, 3)} under per-skill taxonomy λ_k),
            proving strong resistance to resume keyword stuffing.
          </div>
        </div>
      </div>

      {/* Filter Controls */}
      <div className={styles.selectorBar}>
        <div className={styles.selectorGroup}>
          <span className={styles.selectorLabel}>Filter by Candidate:</span>
          <div className={styles.pillGroup}>
            <button
              className={`${styles.pillButton} ${filterCandidate === 'all' ? styles.pillButtonActive : ''}`}
              onClick={() => setFilterCandidate('all')}
            >
              All Candidates ({rows.length})
            </button>
            <button
              className={`${styles.pillButton} ${filterCandidate === 'candidate-a-declared-only' ? styles.pillButtonActive : ''}`}
              onClick={() => setFilterCandidate('candidate-a-declared-only')}
            >
              Candidate A (Declared Only)
            </button>
            <button
              className={`${styles.pillButton} ${filterCandidate === 'candidate-b-moderate-evidence' ? styles.pillButtonActive : ''}`}
              onClick={() => setFilterCandidate('candidate-b-moderate-evidence')}
            >
              Candidate B (Moderate)
            </button>
            <button
              className={`${styles.pillButton} ${filterCandidate === 'candidate-c-strong-evidence' ? styles.pillButtonActive : ''}`}
              onClick={() => setFilterCandidate('candidate-c-strong-evidence')}
            >
              Candidate C (Strong)
            </button>
            <button
              className={`${styles.pillButton} ${filterCandidate === 'candidate-d-stale-evidence' ? styles.pillButtonActive : ''}`}
              onClick={() => setFilterCandidate('candidate-d-stale-evidence')}
            >
              Candidate D (Stale 5yr)
            </button>
          </div>
        </div>

        <div className={styles.selectorGroup}>
          <span className={styles.selectorLabel}>Filter by Opportunity:</span>
          <div className={styles.pillGroup}>
            <button
              className={`${styles.pillButton} ${filterOpportunity === 'all' ? styles.pillButtonActive : ''}`}
              onClick={() => setFilterOpportunity('all')}
            >
              All Opportunities
            </button>
            <button
              className={`${styles.pillButton} ${filterOpportunity === 'opp-senior-backend' ? styles.pillButtonActive : ''}`}
              onClick={() => setFilterOpportunity('opp-senior-backend')}
            >
              Senior Backend
            </button>
            <button
              className={`${styles.pillButton} ${filterOpportunity === 'opp-cloud-platform' ? styles.pillButtonActive : ''}`}
              onClick={() => setFilterOpportunity('opp-cloud-platform')}
            >
              Cloud Platform
            </button>
            <button
              className={`${styles.pillButton} ${filterOpportunity === 'opp-data-systems' ? styles.pillButtonActive : ''}`}
              onClick={() => setFilterOpportunity('opp-data-systems')}
            >
              Data Systems
            </button>
          </div>
        </div>
      </div>

      {/* Table H Comparison Matrix */}
      <div className={styles.tableCard}>
        <div className={styles.tableHeaderBar}>
          <div>
            <h3 className={styles.tableTitle}>Table H: Baseline vs. Proposed Match Comparison Matrix</h3>
            <span className={styles.tableSubtitle}>
              Showing {filteredRows.length} of {rows.length} benchmark evaluations across 4 candidates and 3 target roles.
            </span>
          </div>
        </div>
        <div className={styles.tableResponsive}>
          <table className={styles.dataTable}>
            <thead>
              <tr>
                <th>Candidate Profile</th>
                <th>Target Opportunity</th>
                <th>Evidenced / Declared</th>
                <th>Mean CCS σ</th>
                <th>Unverified Risk</th>
                <th>Baseline Keyword Match</th>
                <th>Proposed Readiness M</th>
                <th>Model Delta (Δ)</th>
                <th>Scientific Mechanism Note</th>
              </tr>
            </thead>
            <tbody>
              {filteredRows.map((row, idx) => {
                const isUnderRatedByBaseline = row.scoreDifference < 0;
                return (
                  <tr key={`${row.candidateId}-${row.opportunityId}-${idx}`}>
                    <td style={{ fontWeight: 600, color: 'var(--text-primary)' }}>
                      {row.candidateLabel}
                    </td>
                    <td>{row.opportunityTitle}</td>
                    <td className={styles.monoVal}>
                      {row.evidencedSkillCount} / {row.declaredSkillCount}
                    </td>
                    <td className={styles.monoVal}>{formatScore(row.meanCCS, 3)}</td>
                    <td className={styles.monoVal}>
                      <span style={{ color: row.unverifiedRisk > 0.5 ? '#fb7185' : 'var(--text-secondary)' }}>
                        {formatScore(row.unverifiedRisk, 2)}
                      </span>
                    </td>
                    <td className={styles.monoVal} style={{ color: '#f87171', fontWeight: 700 }}>
                      {formatScore(row.baselineMatchScore, 3)}
                    </td>
                    <td className={styles.monoVal} style={{ color: 'var(--accent-cyan)', fontWeight: 700 }}>
                      {formatScore(row.proposedReadinessScore, 3)}
                    </td>
                    <td className={styles.monoVal}>
                      <span
                        style={{
                          color: isUnderRatedByBaseline ? '#fca5a5' : '#86efac',
                          fontWeight: 700,
                        }}
                      >
                        {formatSignedScore(row.scoreDifference, 3)}
                      </span>
                    </td>
                    <td style={{ fontSize: '0.8rem', color: 'var(--text-secondary)', maxWidth: '320px' }}>
                      {row.scientificNote}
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
