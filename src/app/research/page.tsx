'use client';

import React, { useState } from 'react';
import styles from '@/components/dashboard/dashboard.module.css';
import { DashboardHeader } from '@/components/dashboard/DashboardHeader';
import { DashboardNav, type DashboardTabId } from '@/components/dashboard/DashboardNav';
import { ResearchOverviewTab } from '@/components/dashboard/ResearchOverviewTab';
import { CapabilityAnalysisTab } from '@/components/dashboard/CapabilityAnalysisTab';
import { BaselineVsProposedTab } from '@/components/dashboard/BaselineVsProposedTab';
import { ExperimentalResultsTab } from '@/components/dashboard/ExperimentalResultsTab';
import { CounterfactualLongitudinalTab } from '@/components/dashboard/CounterfactualLongitudinalTab';
import { EvaluationTablesTab } from '@/components/dashboard/EvaluationTablesTab';
import { DashboardFooter } from '@/components/dashboard/DashboardFooter';

export default function DashboardPage() {
  const [activeTab, setActiveTab] = useState<DashboardTabId>('overview');

  return (
    <div className={styles.dashboard}>
      <div className={styles.container}>
        <DashboardHeader />
        <DashboardNav activeTab={activeTab} onTabChange={setActiveTab} />

        <main id="main-content">
          {activeTab === 'overview' && <ResearchOverviewTab />}
          {activeTab === 'capabilities' && <CapabilityAnalysisTab />}
          {activeTab === 'baseline' && <BaselineVsProposedTab />}
          {activeTab === 'experiments' && <ExperimentalResultsTab />}
          {activeTab === 'simulations' && <CounterfactualLongitudinalTab />}
          {activeTab === 'tables' && <EvaluationTablesTab />}
        </main>
      </div>

      <DashboardFooter />
    </div>
  );
}
