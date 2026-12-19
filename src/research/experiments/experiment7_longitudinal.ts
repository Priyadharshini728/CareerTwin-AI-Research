/**
 * CareerTwin AI — Experiment 7: Longitudinal Career Twin Snapshot Update
 *
 * Research Hypothesis:
 * As asynchronous evidence pipelines ingest continuous artifacts over time,
 * longitudinal snapshot comparison T(t_2) vs T(t_1) isolates capability growth trajectories,
 * tracks gap resolution against target career trajectories, and computes empirical readiness velocity.
 */

import { buildCareerTwinFromCandidate } from '../builder';
import { compareLongitudinalSnapshots } from '@/lib/twin/longitudinal';
import {
  CANDIDATE_B_SNAPSHOT_2025,
  CANDIDATE_C_STRONG_EVIDENCE,
  EXPERIMENT_REFERENCE_TIMESTAMP,
  LONGITUDINAL_SNAPSHOT_1_TIMESTAMP,
} from '../fixtures/candidates';
import { OPPORTUNITY_SENIOR_BACKEND } from '../fixtures/opportunities';
import { toTargetOpportunity } from '@/types/research';
import type { LongitudinalSnapshot } from '@/types/simulation';
import type { BaseExperimentResult, Exp7LongitudinalUpdateOutput } from './types';

export function runExperiment7(): BaseExperimentResult<any, Exp7LongitudinalUpdateOutput> {
  const targetOpp = toTargetOpportunity(OPPORTUNITY_SENIOR_BACKEND);

  const EARLIER_TIMESTAMP = LONGITUDINAL_SNAPSHOT_1_TIMESTAMP; // 2025-06-01 (1 year prior)

  // 1. Construct earlier Snapshot (Candidate B 2025 fixture: evidence dated 2025-05-01 <= snapshot date)
  const earlierTwin = buildCareerTwinFromCandidate(CANDIDATE_B_SNAPSHOT_2025, {
    referenceTimestamp: EARLIER_TIMESTAMP,
  });

  const snapshotA: LongitudinalSnapshot = {
    id: 'snap-2025-mid-level',
    twinId: 'twin-longitudinal-evaluation',
    snapshotTimestamp: EARLIER_TIMESTAMP,
    version: 1,
    capabilitiesCount: earlierTwin.demonstratedCapabilities.length,
    averageConfidenceScore:
      earlierTwin.demonstratedCapabilities.reduce((s, c) => s + c.confidenceScore, 0) /
      earlierTwin.demonstratedCapabilities.length,
    twinProfileState: {
      ...earlierTwin,
      id: 'twin-longitudinal-evaluation',
      updatedAt: EARLIER_TIMESTAMP,
    },
    notes: 'Initial Career Twin snapshot during capstone development.',
  };

  // 2. Construct updated Snapshot (Candidate C representing later career stage after 1 year of production work)
  const laterTwin = buildCareerTwinFromCandidate(CANDIDATE_C_STRONG_EVIDENCE, {
    referenceTimestamp: EXPERIMENT_REFERENCE_TIMESTAMP,
  });

  const snapshotB: LongitudinalSnapshot = {
    id: 'snap-2026-senior-ready',
    twinId: 'twin-longitudinal-evaluation',
    snapshotTimestamp: EXPERIMENT_REFERENCE_TIMESTAMP,
    version: 2,
    capabilitiesCount: laterTwin.demonstratedCapabilities.length,
    averageConfidenceScore:
      laterTwin.demonstratedCapabilities.reduce((s, c) => s + c.confidenceScore, 0) /
      laterTwin.demonstratedCapabilities.length,
    twinProfileState: {
      ...laterTwin,
      id: 'twin-longitudinal-evaluation',
      updatedAt: EXPERIMENT_REFERENCE_TIMESTAMP,
    },
    notes: 'Longitudinal update after open-source Raft implementation and production PR contributions.',
  };

  // 3. Compare snapshots using Path 1 longitudinal engine
  const comparison = compareLongitudinalSnapshots(snapshotA, snapshotB, targetOpp);

  const oppComp = comparison.opportunityComparison!;

  const outputs: Exp7LongitudinalUpdateOutput = {
    twinId: comparison.twinId,
    targetOpportunityId: targetOpp.id,
    baselineSnapshotTimestamp: EARLIER_TIMESTAMP,
    updatedSnapshotTimestamp: EXPERIMENT_REFERENCE_TIMESTAMP,
    timeSpanDays: comparison.timeSpanDays,
    capabilitiesCountBefore: comparison.capabilitiesCountBefore,
    capabilitiesCountAfter: comparison.capabilitiesCountAfter,
    averageConfidenceBefore: comparison.averageConfidenceBefore,
    averageConfidenceAfter: comparison.averageConfidenceAfter,
    readinessBefore: oppComp.readinessBefore,
    readinessAfter: oppComp.readinessAfter,
    readinessDelta: oppComp.readinessDelta,
    resolvedGaps: oppComp.resolvedGaps,
    comparisonResult: comparison,
  };

  return {
    experimentId: 'EXP-07-LONGITUDINAL-SNAPSHOT-UPDATE',
    experimentNumber: 7,
    title: 'Longitudinal Snapshot Evolution over a 12-Month Period',
    hypothesis:
      'Longitudinal state comparisons detect capability growth velocity, tracking the quantitative resolution of required competency gaps as continuous evidence is integrated.',
    scenarioDescription:
      'Tracking career twin progression from Snapshot 1 (2025, moderate capstone evidence) to Snapshot 2 (2026, after completing Raft engine and production pipelines) evaluated against Senior Systems Engineer.',
    inputs: {
      snapshotAId: snapshotA.id,
      snapshotBId: snapshotB.id,
      timeSpanDays: comparison.timeSpanDays,
      targetOpportunityId: targetOpp.id,
    },
    outputs,
    mathematicalValidationSummary: `Over ${comparison.timeSpanDays.toFixed(0)} days, candidate improved ${comparison.improvedCapabilitiesCount} capabilities, raising mean CCS from ${comparison.averageConfidenceBefore.toFixed(3)} to ${comparison.averageConfidenceAfter.toFixed(3)} (ΔCCS = +${comparison.averageConfidenceDelta.toFixed(3)}). Resolved target role gaps: [${oppComp.resolvedGaps.join(', ')}], elevating role readiness from M=${oppComp.readinessBefore.toFixed(3)} to M'=${oppComp.readinessAfter.toFixed(3)} (ΔM = +${oppComp.readinessDelta.toFixed(3)}).`,
    executedAt: new Date().toISOString(),
  };
}
