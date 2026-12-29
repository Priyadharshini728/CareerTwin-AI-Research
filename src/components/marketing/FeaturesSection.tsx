import React from 'react';
import { Card, SectionHeading } from '@/components/ui';
import styles from './marketing.module.css';

interface FeatureItem {
  title: string;
  description: string;
  tag: string;
  tone: 'brand' | 'purple' | 'teal';
  icon: React.ReactNode;
}

const FEATURES: FeatureItem[] = [
  {
    title: 'Build Your Career Profile',
    description:
      'Designed to organize your skills, education, projects, certificates, and career goals in one structured profile.',
    tag: 'Planned Workspace',
    tone: 'brand',
    icon: (
      <svg width="19" height="19" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
        <circle cx="12" cy="8" r="4" />
        <path d="M5 20a7 7 0 0 1 14 0" />
      </svg>
    ),
  },
  {
    title: 'Prove Your Skills',
    description:
      'Highlight project work, coursework, and assessments alongside each skill so your profile shows real depth beyond keywords.',
    tag: 'Project-Backed',
    tone: 'teal',
    icon: (
      <svg width="19" height="19" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
        <path d="M12 3l8 4v5c0 5-3.5 8-8 9-4.5-1-8-4-8-9V7l8-4z" />
        <path d="M9 12l2 2 4-4" />
      </svg>
    ),
  },
  {
    title: 'Discover Your Skill Gaps',
    description:
      'Instantly spot which skills are already strong, which need fresher proof, and which ones are missing for your target role.',
    tag: 'Clear Next Steps',
    tone: 'purple',
    icon: (
      <svg width="19" height="19" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
        <path d="M4 19h16M7 15V9M12 15V5M17 15v-3" />
      </svg>
    ),
  },
  {
    title: 'Find Suitable Opportunities',
    description:
      'Compare target role profiles using demonstrated capabilities and see in plain language why each role fits.',
    tag: 'Demo Role Fit',
    tone: 'brand',
    icon: (
      <svg width="19" height="19" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
        <circle cx="11" cy="11" r="7" />
        <path d="M21 21l-4.3-4.3" />
      </svg>
    ),
  },
  {
    title: 'Plan Your Career Growth',
    description:
      'Preview how learning a new skill over the next few months could strengthen your readiness before you commit time.',
    tag: 'What-If Planning',
    tone: 'teal',
    icon: (
      <svg width="19" height="19" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
        <path d="M12 3l1.9 5.8L20 11l-6.1 2.2L12 19l-1.9-5.8L4 11l6.1-2.2z" />
      </svg>
    ),
  },
  {
    title: 'Track Your Progress',
    description:
      'Explore how dated profile snapshots highlight skill growth, refreshed work, and gaps closed over time.',
    tag: 'Demo Timeline',
    tone: 'purple',
    icon: (
      <svg width="19" height="19" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
        <path d="M3 17l6-6 4 4 8-8" />
        <path d="M15 7h6v6" />
      </svg>
    ),
  },
];

const ICON_TONE_CLASS = {
  brand: styles.iconBrand,
  purple: styles.iconPurple,
  teal: styles.iconTeal,
};

export function FeaturesSection() {
  return (
    <section id="features" className={styles.section} aria-labelledby="features-heading">
      <div className={styles.container}>
        <SectionHeading
          eyebrow="How CareerTwin AI Helps"
          eyebrowTone="purple"
          title="Everything You Need to Navigate Your Career With Clarity"
          subtitle="Explore these capabilities today using sample profiles. Personal accounts, file uploads, and external integrations are planned next."
          align="center"
        />

        <div className={styles.benefitsGrid}>
          {FEATURES.map((feature) => (
            <Card key={feature.title} padding="md" interactive as="article" className={styles.featureCard}>
              <div className={styles.featureCardTop}>
                <span className={`${styles.featureIconBox} ${ICON_TONE_CLASS[feature.tone]}`}>
                  {feature.icon}
                </span>
                <span className={styles.featurePillTag}>{feature.tag}</span>
              </div>
              <h3 className={styles.featureTitle}>{feature.title}</h3>
              <p className={styles.featureDesc}>{feature.description}</p>
            </Card>
          ))}
        </div>
      </div>
    </section>
  );
}
