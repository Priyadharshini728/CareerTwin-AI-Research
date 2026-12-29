'use client';

import React from 'react';
import styles from './dashboard.module.css';
import {
  experimentResultsJson,
  RESEARCH_PILLARS_DATA,
} from '@/lib/researchData';

export function ResearchOverviewTab() {
  const experiments = Object.values(experimentResultsJson.experiments);

  return (
    <div className={styles.section} role="tabpanel" id="panel-overview" aria-labelledby="tab-overview">
      {/* Executive Objective & Problem Statement */}
      <div className={styles.sectionHeader}>
        <h2 className={styles.sectionTitle}>
          <span>🔬</span> Research Objective & Mathematical Foundations
        </h2>
        <p className={styles.sectionDescription}>
          Traditional applicant tracking systems (ATS) and career platforms rely primarily on keyword matching across unverified self-declared resumes.
          This vulnerability creates widespread keyword inflation, fails to discern between student-level toy capstones and production-grade deliverables,
          and ignores temporal skill depreciation. The <strong>CareerTwin AI</strong> framework replaces static resumes with an auditable,
          continuous capability graph governed by four core deterministic mathematical formulations.
        </p>
      </div>

      {/* Core Mathematical Formulations */}
      <div className={styles.mathGrid}>
        <div className={styles.mathCard}>
          <span className={styles.mathCardTag}>Formulation 01</span>
          <h3 className={styles.mathCardTitle}>Capability Confidence Score (CCS)</h3>
          <div className={styles.mathFormulaBox}>
            σ(k) = 1 - exp(- (∑ w_j · V(e_j) · R(e_j) · e^(-λ Δt_j)) / κ)
          </div>
          <p className={styles.mathDescription}>
            Compounds multi-source evidence verifiability V(e), domain relevance R(e), and exponential temporal decay D(Δt)
            through an asymptotic calibration function Ψ(x) with scale factor κ = 1.0.
          </p>
        </div>

        <div className={styles.mathCard}>
          <span className={styles.mathCardTag}>Formulation 02</span>
          <h3 className={styles.mathCardTitle}>Explainable Talent–Opportunity Matching</h3>
          <div className={styles.mathFormulaBox}>
            M(T, O) = α · Match_verified + β · Match_potential - γ · Risk_unverified
          </div>
          <p className={styles.mathDescription}>
            Decomposes role readiness into verified capability mastery (α=0.70), transferable adjacent potential (β=0.30),
            and penalizes unverified keyword claims (γ=0.20) to guard against resume stuffing.
          </p>
        </div>

        <div className={styles.mathCard}>
          <span className={styles.mathCardTag}>Formulation 03</span>
          <h3 className={styles.mathCardTitle}>Explainable Skill-Gap Diagnostics</h3>
          <div className={styles.mathFormulaBox}>
            G(T, O) = &#123; k ∈ Req(O) | σ_T(k) &lt; θ_O(k) &#125;
          </div>
          <p className={styles.mathDescription}>
            Partitions role requirements into discrete statuses: Fulfilled (σ ≥ θ), Partially Evidenced (0 &lt; σ &lt; θ),
            Unverified Claim (declared without evidence), and Missing (undeclared & unevidenced).
          </p>
        </div>

        <div className={styles.mathCard}>
          <span className={styles.mathCardTag}>Formulation 04</span>
          <h3 className={styles.mathCardTitle}>Skill Impact Score (SIS) Ranking</h3>
          <div className={styles.mathFormulaBox}>
            SIS(k* | T, O) = M(T ∪ &#123;k*&#125;, O) - M(T, O)
          </div>
          <p className={styles.mathDescription}>
            Calculates the first-order marginal readiness derivative of acquiring competency k*, ranking candidate learning
            interventions by their exact quantitative leverage on opportunity accessibility.
          </p>
        </div>
      </div>

      {/* Summary of the 7 Controlled Experiments */}
      <div className={styles.sectionHeader} style={{ marginTop: '1rem' }}>
        <h2 className={styles.sectionTitle}>
          <span>🧪</span> Controlled Benchmark Experiment Suite (EXP-01 through EXP-07)
        </h2>
        <p className={styles.sectionDescription}>
          The mathematical engine was evaluated across seven controlled sensitivity scenarios using synthetic candidate fixtures
          (Candidates A, B, C, D) and parameterized opportunity requirements. Verification result:{' '}
          <strong>
            {experimentResultsJson.passedCount}/{experimentResultsJson.totalExperiments} experiments passed
          </strong>{' '}
          automated mathematical assertions.
        </p>
      </div>

      <div className={styles.experimentsGrid}>
        {experiments.map((exp) => {
          const passed = exp.verification?.passed === true;
          const summary = exp.verification
            ? `${passed ? 'VERIFIED' : 'FAILED'} (${exp.verification.passedAssertions}/${exp.verification.totalAssertions})`
            : 'UNVERIFIED';
          return (
          <article key={exp.experimentId} className={styles.experimentCard}>
            <div className={styles.expHeader}>
              <span className={styles.expNumber}>EXP-0{exp.experimentNumber}</span>
              <span
                className={styles.expStatus}
                style={passed ? undefined : { color: '#fb7185' }}
              >
                <span className={styles.statusPulse} />
                {summary}
              </span>
            </div>
            <h3 className={styles.expTitle}>{exp.title}</h3>
            <div className={styles.expHypothesis}>
              <strong>Hypothesis:</strong> {exp.hypothesis}
            </div>
            <p className={styles.expScenario}>
              <strong>Scenario:</strong> {exp.scenarioDescription}
            </p>
            <div className={styles.expTakeaway}>
              <strong>Validation:</strong> {exp.mathematicalValidationSummary}
            </div>
          </article>
          );
        })}
      </div>

      {/* Research Concept Roadmap (11 Pillars) */}
      <div className={styles.sectionHeader} style={{ marginTop: '1rem' }}>
        <h2 className={styles.sectionTitle}>
          <span>🗺️</span> Research Concept Architecture (11 Pillars)
        </h2>
        <p className={styles.sectionDescription}>
          Formal architectural pillars establishing the foundation of the CareerTwin AI framework, from artifact-grounded representation
          to adversarial keyword inflation defense.
        </p>
      </div>

      <div className={styles.mathGrid}>
        {RESEARCH_PILLARS_DATA.map((pillar) => (
          <div key={pillar.number} className={styles.mathCard}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <span className={styles.mathCardTag}>PILLAR {pillar.number}</span>
              <span className={styles.statusPill} style={{ fontSize: '0.65rem' }}>{pillar.status}</span>
            </div>
            <h4 className={styles.mathCardTitle} style={{ fontSize: '1.05rem' }}>{pillar.title}</h4>
            <p className={styles.mathDescription}>{pillar.description}</p>
            {pillar.equation && (
              <div className={styles.mathFormulaBox} style={{ fontSize: '0.78rem', marginTop: 'auto' }}>
                {pillar.equation}
              </div>
            )}
          </div>
        ))}
      </div>
    </div>
  );
}
