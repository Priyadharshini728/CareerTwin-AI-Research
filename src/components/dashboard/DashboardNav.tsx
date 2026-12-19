'use client';

import React from 'react';
import styles from './dashboard.module.css';

export type DashboardTabId =
  | 'overview'
  | 'capabilities'
  | 'baseline'
  | 'experiments'
  | 'simulations'
  | 'tables';

interface TabItem {
  id: DashboardTabId;
  label: string;
  badge?: string;
}

const TABS: TabItem[] = [
  { id: 'overview', label: '1. Research Overview & Model', badge: 'Concepts' },
  { id: 'capabilities', label: '2. Candidate Capability Analysis', badge: 'Live Twins' },
  { id: 'baseline', label: '3. Baseline vs Proposed (Table H)', badge: 'Matrix' },
  { id: 'experiments', label: '4. Evidence Quality & Decay', badge: 'Figs 1, 2, 4' },
  { id: 'simulations', label: '5. What-If & Longitudinal Sandbox', badge: 'Figs 5, 6' },
  { id: 'tables', label: '6. IEEE Evaluation Tables (A–H)', badge: '8 Tables' },
];

interface DashboardNavProps {
  activeTab: DashboardTabId;
  onTabChange: (tab: DashboardTabId) => void;
}

export function DashboardNav({ activeTab, onTabChange }: DashboardNavProps) {
  return (
    <nav className={styles.navTabs} role="tablist" aria-label="Dashboard navigation tabs">
      {TABS.map((tab) => {
        const isActive = activeTab === tab.id;
        return (
          <button
            key={tab.id}
            role="tab"
            aria-selected={isActive}
            aria-controls={`panel-${tab.id}`}
            id={`tab-${tab.id}`}
            className={`${styles.navButton} ${isActive ? styles.navButtonActive : ''}`}
            onClick={() => onTabChange(tab.id)}
          >
            <span>{tab.label}</span>
            {tab.badge && <span className={styles.navBadge}>{tab.badge}</span>}
          </button>
        );
      })}
    </nav>
  );
}
