import React from 'react';
import { Badge, Button, Card, SectionHeading } from '@/components/ui';
import { experimentResultsJson } from '@/lib/researchData';
import styles from './marketing.module.css';

const WHY_ITEMS = [
  {
    title: 'Evaluates real project evidence',
    description:
      'Assesses linked project, coursework, and assessment evidence instead of relying only on resume keywords.',
    icon: (
      <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
        <path d="M12 3l8 4v5c0 5-3.5 8-8 9-4.5-1-8-4-8-9V7l8-4z" />
        <path d="M9 12l2 2 4-4" />
      </svg>
    ),
  },
  {
    title: 'Considers how recently skills were demonstrated',
    description:
      'Keeps recent experience front and center so your career profile reflects what you can do today.',
    icon: (
      <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
        <circle cx="12" cy="12" r="9" />
        <path d="M12 7v5l3 2" />
      </svg>
    ),
  },
  {
    title: 'Explains why a career opportunity is a suitable match',
    description:
      'Breaks down the strengths you already show and the exact expectations that still need stronger proof.',
    icon: (
      <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
        <circle cx="11" cy="11" r="7" />
        <path d="M21 21l-4.3-4.3" />
        <path d="M8.5 11l1.8 1.8L14 9" />
      </svg>
    ),
  },
  {
    title: 'Helps identify high-value areas for improvement',
    description:
      'Highlights the missing skill most worth learning first instead of handing you a long, overwhelming checklist.',
    icon: (
      <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
        <path d="M4 19h16M7 15V9M12 15V5M17 15v-3" />
      </svg>
    ),
  },
  {
    title: 'Simulates possible career progress',
    description:
      'Lets you preview how building a new skill over a few months could shift your fit across target roles.',
    icon: (
      <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
        <path d="M3 17l6-6 4 4 8-8" />
        <path d="M15 7h6v6" />
      </svg>
    ),
  },
];

export function ResearchCredibilitySection() {
  const passed = experimentResultsJson.passedCount;
  const total = experimentResultsJson.totalExperiments;

  return (
    <section
      className={`${styles.section} ${styles.sectionAlt}`}
      aria-labelledby="research-heading"
    >
      <div className={styles.container}>
        <SectionHeading
          eyebrow="Why CareerTwin AI"
          eyebrowTone="success"
          title="Guidance Built on Transparent Research, Not Guesswork"
          subtitle="Behind the simple student-friendly interface sits an explainable, thoroughly tested evaluation framework."
          align="center"
        />

        <div className={styles.whyGrid}>
          {WHY_ITEMS.map((item) => (
            <Card key={item.title} padding="md" className={styles.whyCard}>
              <span className={`${styles.featureIconBox} ${styles.iconTeal}`}>{item.icon}</span>
              <h3 className={styles.whyTitle}>{item.title}</h3>
              <p className={styles.whyDesc}>{item.description}</p>
            </Card>
          ))}

          {/* Quiet entry point to the separate academic Research Dashboard */}
          <Card padding="md" variant="elevated" className={styles.researchLinkCard}>
            <div className={styles.researchLinkTop}>
              <Badge tone="success">{passed}/{total} checks passed</Badge>
              <Badge tone="neutral">Open Science</Badge>
            </div>
            <h3 className={styles.whyTitle}>Want to inspect the science behind it?</h3>
            <p className={styles.whyDesc}>
              Our separate Research Dashboard shares the full experiments, charts, evaluation
              tables, and methodology for reviewers and educators.
            </p>
            <div style={{ marginTop: 'auto', paddingTop: '0.5rem' }}>
              <Button href="/research" variant="outline" size="sm">
                Open Research Dashboard →
              </Button>
            </div>
          </Card>
        </div>
      </div>
    </section>
  );
}
