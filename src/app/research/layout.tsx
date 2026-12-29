import React from 'react';
import Link from 'next/link';
import { BrandLogo } from '@/components/ui/BrandLogo';
import styles from './research.module.css';

export default function ResearchLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <div data-theme="dark" className={styles.researchScope}>
      <div className={styles.topBar} role="region" aria-label="Research navigation bar">
        <div className={styles.topBarInner}>
          <div className={styles.leftGroup}>
            <BrandLogo href="/" size="sm" />
            <span className={styles.divider} aria-hidden="true" />
            <span className={styles.routeLabel}>Research Dashboard</span>
          </div>
          <Link href="/" className={styles.backLink}>
            <span aria-hidden="true">←</span>
            <span>Back to CareerTwin</span>
          </Link>
        </div>
      </div>
      {children}
    </div>
  );
}
