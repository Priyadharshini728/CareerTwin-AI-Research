/**
 * CareerTwin AI — Experiment Result Types
 *
 * Defines structured output schemas for all 7 research experiments,
 * facilitating automated report generation and table export for conference papers.
 */

import type { DetailedReadinessMatchResult } from '@/lib/twin/matching';
import type { DetailedSkillGapAnalysis } from '@/lib/twin/gaps';
import type { DetailedSkillImpactCalculation } from '@/lib/twin/impact';
import type { SimulationResult } from '@/types/simulation';
import type { LongitudinalComparisonResult } from '@/lib/twin/longitudinal';

export interface ExperimentAssertionResult {
  name: string;
  passed: boolean;
  detail: string;
}

export interface ExperimentVerification {
  passed: boolean;
  passedAssertions: number;
  totalAssertions: number;
  assertions: ExperimentAssertionResult[];
}

export interface BaseExperimentResult<TInputs, TOutputs> {
  experimentId: string;
  experimentNumber: number;
  title: string;
  hypothesis: string;
  scenarioDescription: string;
  inputs: TInputs;
  outputs: TOutputs;
  mathematicalValidationSummary: string;
  executedAt: string;
  verification?: ExperimentVerification;
}

/** Experiment 1: Declared vs Evidenced */
export interface Exp1DeclaredVsEvidencedOutput {
  declaredSkillsCount: number;
  candidateA: {
    id: string;
    demonstratedCapabilitiesCount: number;
    averageConfidenceScore: number;
    readinessScore: number;
  };
  candidateC: {
    id: string;
    demonstratedCapabilitiesCount: number;
    averageConfidenceScore: number;
    readinessScore: number;
  };
  confidenceInflationDelta: number; // Candidate C confidence minus Candidate A confidence
  readinessDelta: number;
}

/** Experiment 2: Weak/Moderate vs Strong Evidence */
export interface Exp2EvidenceStrengthOutput {
  candidateBModerate: {
    id: string;
    averageVerifiability: number;
    averageConfidence: number;
    readinessScore: number;
    skillConfidences: Record<string, number>;
  };
  candidateCStrong: {
    id: string;
    averageVerifiability: number;
    averageConfidence: number;
    readinessScore: number;
    skillConfidences: Record<string, number>;
  };
  confidenceGainFromStrongEvidence: number;
  readinessGainFromStrongEvidence: number;
}

/** Experiment 3: Temporal Recency vs Decay */
export interface Exp3TemporalDecayOutput {
  elapsedYears: number;
  lambdaValuesApplied: Record<string, number>;
  candidateCRecent: {
    id: string;
    averageDecayMultiplier: number;
    averageConfidence: number;
    readinessScore: number;
    skillConfidences: Record<string, number>;
  };
  candidateDStale: {
    id: string;
    averageDecayMultiplier: number;
    averageConfidence: number;
    readinessScore: number;
    skillConfidences: Record<string, number>;
  };
  averageConfidenceDepreciation: number;
  readinessDepreciation: number;
}

/** Experiment 4: Skill-Gap Analysis */
export interface Exp4SkillGapOutput {
  targetOpportunityId: string;
  targetOpportunityTitle: string;
  candidateId: string;
  totalRequirements: number;
  fulfilledRequirements: number;
  partiallyEvidencedRequirements: number;
  unverifiedRequirements: number;
  missingRequirements: number;
  averageGapMagnitude: number;
  detailedAnalysis: DetailedSkillGapAnalysis;
}

/** Experiment 5: Skill Impact Score Ranking */
export interface Exp5SkillImpactRankingOutput {
  targetOpportunityId: string;
  candidateId: string;
  baselineReadinessScore: number;
  rankedInterventions: DetailedSkillImpactCalculation[];
  highestLeverageSkill: string;
  highestLeverageGain: number;
}

/** Experiment 6: Counterfactual What-If Simulation */
export interface Exp6CounterfactualOutput {
  candidateId: string;
  targetOpportunityId: string;
  hypothesis: {
    skillId: string;
    skillName: string;
    projectedProficiency: string;
    timeHorizonMonths: number;
  };
  baselineReadiness: number;
  projectedReadiness: number;
  readinessShift: number;
  simulationResult: SimulationResult;
}

/** Experiment 7: Longitudinal Snapshot Update */
export interface Exp7LongitudinalUpdateOutput {
  twinId: string;
  targetOpportunityId: string;
  baselineSnapshotTimestamp: string;
  updatedSnapshotTimestamp: string;
  timeSpanDays: number;
  capabilitiesCountBefore: number;
  capabilitiesCountAfter: number;
  averageConfidenceBefore: number;
  averageConfidenceAfter: number;
  readinessBefore: number;
  readinessAfter: number;
  readinessDelta: number;
  resolvedGaps: string[];
  comparisonResult: LongitudinalComparisonResult;
}

/** Complete Research Suite Execution Report */
export interface ExperimentSuiteReport {
  timestamp: string;
  suiteName: string;
  totalExperiments: number;
  passedCount: number;
  failedCount: number;
  allPassed: boolean;
  experiments: {
    experiment1: BaseExperimentResult<any, Exp1DeclaredVsEvidencedOutput>;
    experiment2: BaseExperimentResult<any, Exp2EvidenceStrengthOutput>;
    experiment3: BaseExperimentResult<any, Exp3TemporalDecayOutput>;
    experiment4: BaseExperimentResult<any, Exp4SkillGapOutput>;
    experiment5: BaseExperimentResult<any, Exp5SkillImpactRankingOutput>;
    experiment6: BaseExperimentResult<any, Exp6CounterfactualOutput>;
    experiment7: BaseExperimentResult<any, Exp7LongitudinalUpdateOutput>;
  };
}
