'use client';

import React from 'react';
import styles from './dashboard.module.css';

export function DashboardFooter() {
  return (
    <footer className={styles.footer}>
      <div className={styles.footerRow}>
        <div>
          <strong style={{ color: 'var(--text-primary)' }}>CareerTwin AI</strong> — Evidence-Driven Digital Career Twin Research Prototype
          <div style={{ marginTop: '0.25rem', fontSize: '0.8rem' }}>
            Prepared for IEEE Conference Submission • Path 1 Math Engine • Path 2 Experiment Suite • Path 3 Dashboard UI
          </div>
        </div>

        <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'flex-end', gap: '0.4rem' }}>
          <span style={{ fontSize: '0.75rem', textTransform: 'uppercase', color: 'var(--text-muted)' }}>
            Reproducibility Commands
          </span>
          <div style={{ display: 'flex', gap: '0.5rem', flexWrap: 'wrap' }}>
            <span className={styles.commandBox}>npm test</span>
            <span className={styles.commandBox}>npm run research:experiments</span>
            <span className={styles.commandBox}>npm run dev</span>
          </div>
        </div>
      </div>

      <div className={styles.footerRow} style={{ borderTop: '1px solid rgba(255, 255, 255, 0.05)', paddingTop: '1rem', fontSize: '0.8rem' }}>
        <div>
          Methodological Notice: All candidate benchmarks were evaluated on deterministic synthetic fixtures under controlled sensitivity constraints.
        </div>
        <div>
          Deterministic Mathematical Engine • Next.js 15 App Router • Vanilla CSS
        </div>
      </div>
    </footer>
  );
}
