import React from 'react';
import { Card, SectionHeading } from '@/components/ui';
import styles from './marketing.module.css';

const STEPS = [
  {
    number: '01',
    title: 'Create your career profile',
    description: 'Set your career direction and outline the skills you already know.',
    icon: (
      <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
        <circle cx="12" cy="8" r="4" />
        <path d="M5 20a7 7 0 0 1 14 0" />
      </svg>
    ),
  },
  {
    number: '02',
    title: 'Add your skills and projects',
    description: 'Attach project, coursework, and certificate evidence to support your skills.',
    icon: (
      <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
        <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z" />
        <path d="M14 2v6h6M12 18v-6M9 15h6" />
      </svg>
    ),
  },
  {
    number: '03',
    title: 'Analyze your demonstrated capabilities',
    description: 'See which skills are strongly proven and which need fresher work.',
    icon: (
      <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
        <path d="M12 3l8 4v5c0 5-3.5 8-8 9-4.5-1-8-4-8-9V7l8-4z" />
        <path d="M9 12l2 2 4-4" />
      </svg>
    ),
  },
  {
    number: '04',
    title: 'Discover opportunities and missing skills',
    description: 'Compare target roles and spot the exact gaps worth closing first.',
    icon: (
      <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
        <circle cx="11" cy="11" r="7" />
        <path d="M21 21l-4.3-4.3" />
      </svg>
    ),
  },
  {
    number: '05',
    title: 'Plan and track your improvement',
    description: 'Preview future growth and watch your readiness climb over time.',
    icon: (
      <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
        <path d="M3 17l6-6 4 4 8-8" />
        <path d="M15 7h6v6" />
      </svg>
    ),
  },
];

export function HowItWorksSection() {
  return (
    <section
      id="how-it-works"
      className={`${styles.section} ${styles.sectionAlt}`}
      aria-labelledby="how-it-works-heading"
    >
      <div className={styles.container}>
        <SectionHeading
          eyebrow="How It Works"
          eyebrowTone="teal"
          title="Five Simple Steps From Projects to Career Clarity"
          subtitle="Here is the full platform journey — preview steps 3 to 5 right now with interactive sample profiles. Personal accounts and uploads are planned next."
          align="center"
        />

        <div className={styles.timelineWrap}>
          <div className={styles.timelineLine} aria-hidden="true" />
          <div className={styles.stepsGrid}>
            {STEPS.map((step) => (
              <div key={step.number} className={styles.stepItem}>
                <span className={styles.stepNode} aria-hidden="true">
                  {step.icon}
                </span>
                <Card padding="sm" className={styles.stepCard}>
                  <span className={styles.stepLabelNum}>Step {Number(step.number)}</span>
                  <h3 className={styles.stepTitle}>{step.title}</h3>
                  <p className={styles.stepDesc}>{step.description}</p>
                </Card>
              </div>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
