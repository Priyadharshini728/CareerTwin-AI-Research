import React from 'react';
import Link from 'next/link';
import { BrandLogo } from '@/components/ui';
import styles from './marketing.module.css';

export function PublicFooter() {
  return (
    <footer className={styles.footer}>
      <div className={styles.container}>
        <div className={styles.footerRow}>
          <div className={styles.footerBrandCol}>
            <BrandLogo href="/" size="sm" />
            <p className={styles.footerResearchTitle}>
              Turn your skills and projects into clear career direction.
            </p>
            <p className={styles.footerTagline}>Your skills. Your evidence. Your future.</p>
          </div>

          <div className={styles.footerNavCols}>
            <div>
              <h3 className={styles.footerColTitle}>Platform</h3>
              <ul className={styles.footerList}>
                <li><Link href="#top" className={styles.footerLink}>Home</Link></li>
                <li><Link href="#features" className={styles.footerLink}>Features</Link></li>
                <li><Link href="#how-it-works" className={styles.footerLink}>How It Works</Link></li>
                <li><Link href="#preview" className={styles.footerLink}>Interactive Demo</Link></li>
              </ul>
            </div>

            <div>
              <h3 className={styles.footerColTitle}>Workspaces</h3>
              <ul className={styles.footerList}>
                <li><Link href="/app" className={styles.footerLink}>Candidate Portal</Link></li>
                <li><Link href="/admin" className={styles.footerLink}>Admin Portal</Link></li>
                <li><Link href="/research" className={styles.footerLink}>Research Dashboard</Link></li>
              </ul>
            </div>
          </div>
        </div>

        <div className={styles.footerBottom}>
          <span>CareerTwin AI</span>
          <span>Interactive demo using sample profiles — user accounts, uploads, GitHub sync, employer sharing, and live job listings are not active yet.</span>
        </div>
      </div>
    </footer>
  );
}
