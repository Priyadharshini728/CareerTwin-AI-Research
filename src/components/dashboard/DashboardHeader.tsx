'use client';

import React from 'react';
import styles from './dashboard.module.css';

export function DashboardHeader() {
  return (
    <header className={styles.header}>
      <div className={styles.headerTop}>
        <div className={styles.titleArea}>
          <div className={styles.badgeRow}>
            <span className={styles.ieeeBadge}>IEEE Conference Research Prototype</span>
            <span className={styles.statusPill}>
              <span className={styles.statusPulse} />
              7/7 Experiments Mathematically Verified
            </span>
          </div>
          <h1 className={styles.mainTitle}>CareerTwin AI — Research Dashboard</h1>
          <p className={styles.subTitle}>
            Evidence-Driven Digital Career Twin: Mathematical capability confidence scoring,
            temporal decay modeling, explainable talent-opportunity matching, and counterfactual simulation.
          </p>
        </div>
      </div>

      {/* Methodological Disclosure & Scientific Validity Notice */}
      <div className={styles.disclosureAlert} role="note" aria-label="Scientific benchmark disclosure">
        <span className={styles.disclosureIcon}>ℹ️</span>
        <div>
          <div className={styles.disclosureTitle}>
            Controlled Benchmark Disclosure (Sensitivity Analysis)
          </div>
          <p>
            The candidate profiles and opportunities in this evaluation are <strong>controlled deterministic synthetic fixtures</strong> designed
            specifically for mathematical sensitivity analysis, model verification, and counterfactual experimentation. They demonstrate model
            behavior under strictly controlled conditions and do <strong>not</strong> represent empirical population distributions or real-world predictive validity.
          </p>
        </div>
      </div>

      {/* Global Benchmark Status Metrics */}
      <div className={styles.statsBar}>
        <div className={styles.statTile}>
          <span className={styles.statLabel}>Controlled Experiments</span>
          <span className={styles.statValue}>7 / 7</span>
          <span className={styles.statDetail}>100% Verified Deterministic</span>
        </div>
        <div className={styles.statTile}>
          <span className={styles.statLabel}>Synthetic Fixtures</span>
          <span className={styles.statValue}>4 Profiles</span>
          <span className={styles.statDetail}>Declared to 5-Yr Decayed</span>
        </div>
        <div className={styles.statTile}>
          <span className={styles.statLabel}>Opportunity Roles</span>
          <span className={styles.statValue}>3 Archetypes</span>
          <span className={styles.statDetail}>Senior Backend • Cloud • Data</span>
        </div>
        <div className={styles.statTile}>
          <span className={styles.statLabel}>Evaluation Tables</span>
          <span className={styles.statValue}>8 Tables</span>
          <span className={styles.statDetail}>Tables A–H in JSON</span>
        </div>
        <div className={styles.statTile}>
          <span className={styles.statLabel}>Published Figures</span>
          <span className={styles.statValue}>6 Figures</span>
          <span className={styles.statDetail}>Matplotlib Publication DPI</span>
        </div>
      </div>
    </header>
  );
}
