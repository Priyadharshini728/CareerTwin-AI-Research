import React from 'react';
import { Button } from '@/components/ui';
import styles from './marketing.module.css';

export function CTASection() {
  return (
    <section className={styles.section} aria-label="Call to action">
      <div className={styles.container}>
        <div className={styles.ctaCard}>
          <div className={styles.ctaContent}>
            <h2 className={styles.ctaTitle}>
              Ready to Turn Your Projects Into Career Confidence?
            </h2>
            <p className={styles.ctaSubtitle}>
              Explore how strengths, skill gaps, and target role fit work together in our
              interactive demo using sample profiles — no sign-up required.
            </p>
            <div className={styles.ctaButtons}>
              <Button href="/app" size="lg" className={styles.ctaBtnLight}>
                Explore Your Career Twin →
              </Button>
              <Button href="#how-it-works" size="lg" className={styles.ctaBtnOutline}>
                Discover How It Works
              </Button>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
