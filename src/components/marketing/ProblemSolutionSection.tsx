import React from 'react';
import { Badge, Card, SectionHeading } from '@/components/ui';
import { evaluationTablesData } from '@/lib/researchData';
import { getReadinessMeta, toPercent } from '@/components/portal/guidance';
import styles from './marketing.module.css';

interface ComparisonPair {
  title: string;
  resume: string;
  twin: string;
  icon: React.ReactNode;
}

const COMPARISONS: ComparisonPair[] = [
  {
    title: 'Listing a skill vs. demonstrating it',
    resume: 'A skill sits on a bullet list with nothing backing it up.',
    twin: 'Designed to connect project work, coursework, and assessments directly to each skill.',
    icon: (
      <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
        <path d="M12 3l8 4v5c0 5-3.5 8-8 9-4.5-1-8-4-8-9V7l8-4z" />
        <path d="M9 12l2 2 4-4" />
      </svg>
    ),
  },
  {
    title: 'A static resume vs. an evolving profile',
    resume: 'Stops reflecting your growth the moment you finish editing.',
    twin: 'Built to evolve over time and keep your most recent work in focus.',
    icon: (
      <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
        <path d="M3 12a9 9 0 0 1 15-6.7L21 8" />
        <path d="M21 3v5h-5" />
        <path d="M21 12a9 9 0 0 1-15 6.7L3 16" />
        <path d="M3 21v-5h5" />
      </svg>
    ),
  },
  {
    title: 'Keyword matching vs. evidence-backed fit',
    resume: 'Scores everyone with the same words equally, proven or not.',
    twin: 'Distinguishes hands-on readiness from surface-level keyword overlap.',
    icon: (
      <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
        <circle cx="11" cy="11" r="7" />
        <path d="M21 21l-4.3-4.3" />
        <path d="M8.5 11l1.8 1.8L14 9" />
      </svg>
    ),
  },
  {
    title: 'Knowing your skills vs. knowing what to improve',
    resume: 'Leaves you guessing which skill to focus on next.',
    twin: 'Pinpoints missing skills and shows which one matters most for your goal.',
    icon: (
      <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
        <path d="M4 19h16M7 15V9M12 15V5M17 15v-3" />
      </svg>
    ),
  },
];

const SAMPLE_PROFILES: Record<string, { label: string; blurb: string }> = {
  'candidate-a-declared-only': {
    label: 'Sample A',
    blurb: 'Skills listed — no project evidence linked yet',
  },
  'candidate-b-moderate-evidence': {
    label: 'Sample B',
    blurb: 'Early project proof — deeper evidence still needed',
  },
  'candidate-c-strong-evidence': {
    label: 'Sample C',
    blurb: 'Strong, recent project evidence for most requirements',
  },
  'candidate-d-stale-evidence': {
    label: 'Sample D',
    blurb: 'Older project evidence — benefits from a refresh',
  },
};

export function ProblemSolutionSection() {
  const backendRows = evaluationTablesData.tables.tableH_baselineVsProposed.filter(
    (r) => r.opportunityId === 'opp-senior-backend'
  );

  return (
    <section
      className={`${styles.section} ${styles.sectionAlt}`}
      aria-labelledby="problem-solution-title"
    >
      <div className={styles.container}>
        <SectionHeading
          eyebrow="Why It Matters"
          eyebrowTone="brand"
          title="A Resume Shows What You Claim. Your Career Twin Shows What You Can Demonstrate."
          subtitle="Resumes were built for quick keyword scans. Your real strengths deserve a clearer picture."
          align="center"
        />

        <div className={styles.vsCardsGrid}>
          {COMPARISONS.map((item) => (
            <Card key={item.title} padding="md" className={styles.vsCard}>
              <div className={styles.vsCardHead}>
                <span className={styles.featureIconBox + ' ' + styles.iconBrand}>{item.icon}</span>
                <h3 className={styles.vsCardTitle}>{item.title}</h3>
              </div>

              <div className={styles.vsSplit}>
                <div className={styles.vsRowOld}>
                  <span className={styles.vsTagOld}>Traditional Resume</span>
                  <p>{item.resume}</p>
                </div>
                <div className={styles.vsRowNew}>
                  <span className={styles.vsTagNew}>CareerTwin AI</span>
                  <p>{item.twin}</p>
                </div>
              </div>
            </Card>
          ))}
        </div>

        {/* Plain-language visual illustration powered by real Table H outputs */}
        <div className={styles.proofStrip}>
          <div className={styles.proofHeaderRow}>
            <div>
              <strong className={styles.proofHeading}>
                See the difference across four sample profiles
              </strong>
              <p className={styles.proofSub}>
                Every sample profile lists the exact same skills for Senior Distributed Systems
                Engineer. A low or zero readiness score does not mean someone lacks skills — it
                reflects how much demonstrated evidence matches this selected role&apos;s
                requirements.
              </p>
            </div>
            <Badge tone="neutral">Synthetic Sample Data</Badge>
          </div>

          <div className={styles.proofGrid}>
            {backendRows.map((row) => {
              const friendly = SAMPLE_PROFILES[row.candidateId] ?? {
                label: row.candidateLabel,
                blurb: 'Sample profile',
              };
              const meta = getReadinessMeta(row.proposedReadinessScore);
              return (
                <div key={row.candidateId} className={styles.proofTile}>
                  <div className={styles.proofTileTop}>
                    <span className={styles.proofLabel}>{friendly.label}</span>
                    <Badge tone={meta.tone}>{meta.label}</Badge>
                  </div>
                  <span className={styles.proofBlurb}>{friendly.blurb}</span>

                  <div className={styles.pairedBarRow}>
                    <div className={styles.pairedBarMeta}>
                      <span>Keyword check</span>
                      <span className={styles.pairedMuted}>Looks identical</span>
                    </div>
                    <div className={styles.inlineMeterTrack}>
                      <div
                        className={styles.meterFillNeutral}
                        style={{ width: `${Math.round(row.baselineMatchScore * 100)}%` }}
                      />
                    </div>
                  </div>

                  <div className={styles.pairedBarRow}>
                    <div className={styles.pairedBarMeta}>
                      <span>CareerTwin</span>
                      <span className={styles.pairedTeal}>{toPercent(row.proposedReadinessScore)} ready</span>
                    </div>
                    <div className={styles.inlineMeterTrack}>
                      <div
                        className={row.proposedReadinessScore > 0 ? styles.meterFillTeal : styles.meterFillError}
                        style={{
                          width: `${Math.max(row.proposedReadinessScore > 0 ? 5 : 0, Math.round(row.proposedReadinessScore * 100))}%`,
                        }}
                      />
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </div>
    </section>
  );
}
