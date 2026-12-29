'use client';

import React, { useMemo, useState } from 'react';
import { Badge, Card } from '@/components/ui';
import { useCandidate } from '@/components/portal/CandidateContext';
import {
  SkillLevelBar,
  TechnicalDetails,
} from '@/components/portal/PortalVisuals';
import {
  getProofQualityLabel,
  getRecencyMeta,
  getRelevanceLabel,
  getSkillLevelMeta,
  toPercent,
} from '@/components/portal/guidance';
import {
  EXPERIMENT_REFERENCE_TIMESTAMP,
  SKILL_DECAY_LAMBDAS,
} from '@/lib/researchData';
import {
  calculateElapsedYears,
  calculateTemporalDecay,
  projectCapabilityConfidenceDecay,
} from '@/lib/twin/confidence';
import { formatDate, formatScore } from '@/lib/dashboardUtils';
import styles from '@/components/portal/portal.module.css';

export default function CandidateCapabilitiesPage() {
  const { selectedCandidate } = useCandidate();
  const { candidate, twin } = selectedCandidate;

  const [horizonYears, setHorizonYears] = useState<number>(0);

  const demoMap = useMemo(
    () => new Map(twin.demonstratedCapabilities.map((c) => [c.skillId, c])),
    [twin.demonstratedCapabilities]
  );

  const projectedMap = useMemo(() => {
    const map = new Map<string, ReturnType<typeof projectCapabilityConfidenceDecay>>();
    for (const cap of twin.demonstratedCapabilities) {
      map.set(
        cap.skillId,
        projectCapabilityConfidenceDecay(cap, horizonYears, {
          lambdaDecay: SKILL_DECAY_LAMBDAS[cap.skillId] ?? cap.decayLambda,
        })
      );
    }
    return map;
  }, [twin.demonstratedCapabilities, horizonYears]);

  return (
    <>
      <div className={styles.pageHeader}>
        <div>
          <div style={{ display: 'flex', gap: '0.5rem', flexWrap: 'wrap', marginBottom: '0.4rem' }}>
            <Badge tone="teal">My Skills &amp; Proof</Badge>
            <Badge tone="neutral">{selectedCandidate.label}</Badge>
          </div>
          <h1 className={styles.pageTitle}>How Strongly Your Projects Show Your Skills</h1>
          <p className={styles.pageSubtitle}>
            Skills you list only count fully once backed by solid, recent work. Older projects
            gradually count for less unless you keep practicing and sharing new ones.
          </p>
        </div>
      </div>

      {/* Friendly Recency Explorer */}
      <Card padding="md" className={styles.stack}>
        <div className={styles.rowBetween}>
          <div>
            <h2 className={styles.cardTitle}>See How Freshness Affects Your Skills</h2>
            <p className={styles.cardSubtitle}>
              Move the slider to see what happens if you don’t add new projects for a few years
            </p>
          </div>
          <Badge tone="purple">
            {horizonYears === 0 ? 'Right now' : `${horizonYears} ${horizonYears === 1 ? 'year' : 'years'} later`}
          </Badge>
        </div>
        <div className={styles.controlField}>
          <div className={styles.controlLabelRow}>
            <span>Time without adding new projects</span>
            <span className={styles.controlValue}>
              {horizonYears === 0 ? 'Today' : `+${formatScore(horizonYears, 1)} yrs`}
            </span>
          </div>
          <input
            type="range"
            min="0"
            max="5"
            step="0.5"
            className={styles.slider}
            value={horizonYears}
            onChange={(e) => setHorizonYears(parseFloat(e.target.value))}
          />
        </div>
      </Card>

      {/* Plain-English Skill Cards */}
      <div className={styles.grid2}>
        {candidate.declaredSkills.map((decl) => {
          const cap = demoMap.get(decl.id);
          const proj = projectedMap.get(decl.id);
          const displayScore = proj ? proj.confidenceAfter : 0;
          const levelMeta = getSkillLevelMeta(displayScore, Boolean(cap));

          const baseAge = cap?.lastEvidenceTimestamp
            ? calculateElapsedYears(cap.lastEvidenceTimestamp, EXPERIMENT_REFERENCE_TIMESTAMP)
            : 0;
          const totalAge = baseAge + horizonYears;
          const recencyMult = cap
            ? calculateTemporalDecay(totalAge, SKILL_DECAY_LAMBDAS[decl.id] ?? cap.decayLambda)
            : 0;
          const recencyMeta = cap ? getRecencyMeta(recencyMult) : null;

          return (
            <Card key={decl.id} padding="md" className={styles.stack}>
              <div className={styles.rowBetween}>
                <div>
                  <h2 style={{ fontSize: '1rem', fontWeight: 700, color: 'var(--text-primary)' }}>
                    {decl.name}
                  </h2>
                  <span style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>
                    You rated yourself: <strong style={{ textTransform: 'capitalize' }}>{decl.selfAssessedLevel}</strong>
                  </span>
                </div>
                <Badge tone={levelMeta.tone}>{levelMeta.label}</Badge>
              </div>

              <SkillLevelBar score={displayScore} hasEvidence={Boolean(cap)} />

              <div className={styles.rowBetween} style={{ fontSize: '0.78rem' }}>
                <span style={{ color: 'var(--text-secondary)' }}>
                  {cap
                    ? `${cap.evidenceCount} ${cap.evidenceCount === 1 ? 'project proof' : 'project proofs'}`
                    : 'No proof added yet'}
                </span>
                {recencyMeta && (
                  <Badge tone={recencyMeta.tone}>
                    Recency: {recencyMeta.label}
                  </Badge>
                )}
              </div>

              <p style={{ fontSize: '0.8rem', color: 'var(--text-secondary)', lineHeight: 1.5 }}>
                {levelMeta.shortAdvice}
              </p>
            </Card>
          );
        })}
      </div>

      {/* Supporting Project Proof */}
      <Card padding="md" className={styles.stack}>
        <div className={styles.rowBetween}>
          <div>
            <h2 className={styles.cardTitle}>
              Supporting Projects &amp; Proof ({candidate.evidenceList.length})
            </h2>
            <p className={styles.cardSubtitle}>
              We look at three things: how trustworthy the proof is, how relevant it is, and how recent it is.
            </p>
          </div>
          <Badge tone="brand">Sample Data</Badge>
        </div>

        {candidate.evidenceList.length === 0 ? (
          <div className={styles.emptyState}>
            <span className={styles.emptyTitle}>No supporting projects yet</span>
            <span>Add code projects, pull requests, certificates, or assessments to back up your skills.</span>
          </div>
        ) : (
          <div className={styles.evidenceGrid}>
            {candidate.evidenceList.map((ev) => {
              const skillLambda = SKILL_DECAY_LAMBDAS[ev.skillId];
              const ageYears = calculateElapsedYears(ev.recordedAt, EXPERIMENT_REFERENCE_TIMESTAMP);
              const decay = calculateTemporalDecay(ageYears, skillLambda);
              const recency = getRecencyMeta(decay);

              return (
                <Card key={ev.id} padding="sm" className={styles.evidenceCard}>
                  <div className={styles.rowBetween}>
                    <Badge tone="purple">{ev.type.replace(/_/g, ' ')}</Badge>
                    <span style={{ fontSize: '0.72rem', color: 'var(--text-muted)' }}>
                      {formatDate(ev.recordedAt)}
                    </span>
                  </div>
                  <div style={{ fontWeight: 700, fontSize: '0.92rem', color: 'var(--text-primary)' }}>
                    {ev.title}
                  </div>
                  <div className={styles.chipList}>
                    <Badge tone="brand">{getProofQualityLabel(ev.verifiabilityScore)}</Badge>
                    <Badge tone="teal">{getRelevanceLabel(ev.relevanceScore)}</Badge>
                    <Badge tone={recency.tone}>{recency.label}</Badge>
                  </div>
                  <p style={{ fontSize: '0.76rem', color: 'var(--text-muted)', lineHeight: 1.45 }}>
                    {recency.note}
                  </p>
                </Card>
              );
            })}
          </div>
        )}
      </Card>

      <TechnicalDetails>
        <div className={styles.tableWrap}>
          <div className={styles.tableScroll}>
            <table className={styles.table} style={{ minWidth: '580px' }}>
              <thead>
                <tr>
                  <th>Skill</th>
                  <th>Skill λ</th>
                  <th>CCS (Ref)</th>
                  <th>Projected CCS</th>
                  <th>Assessed Level</th>
                </tr>
              </thead>
              <tbody>
                {candidate.declaredSkills.map((decl) => {
                  const cap = demoMap.get(decl.id);
                  const proj = projectedMap.get(decl.id);
                  return (
                    <tr key={decl.id}>
                      <td style={{ fontWeight: 600, color: 'var(--text-primary)' }}>{decl.name}</td>
                      <td className={styles.mono}>{formatScore(SKILL_DECAY_LAMBDAS[decl.id], 2)}</td>
                      <td className={styles.mono}>{formatScore(cap?.confidenceScore ?? 0, 4)}</td>
                      <td className={styles.mono}>{formatScore(proj?.confidenceAfter ?? 0, 4)}</td>
                      <td style={{ textTransform: 'capitalize' }}>
                        {cap ? `${cap.assessedLevel} (${toPercent(proj?.confidenceAfter ?? 0)})` : 'none'}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>
        {candidate.evidenceList.length > 0 && (
          <div className={styles.formulaBox}>
            {candidate.evidenceList
              .map((ev) => {
                const age = calculateElapsedYears(ev.recordedAt, EXPERIMENT_REFERENCE_TIMESTAMP);
                const d = calculateTemporalDecay(age, SKILL_DECAY_LAMBDAS[ev.skillId]);
                const raw = ev.weight * ev.verifiabilityScore * ev.relevanceScore * d;
                return `${ev.id}: w=${ev.weight}, V=${ev.verifiabilityScore}, R=${ev.relevanceScore}, D=${d.toFixed(3)}, raw=${raw.toFixed(3)}`;
              })
              .join(' | ')}
          </div>
        )}
      </TechnicalDetails>
    </>
  );
}
