/**
 * CareerTwin AI — Domain Types: Counterfactual Simulation & Market Drift
 *
 * Defines contracts for What-If readiness simulations, longitudinal snapshots,
 * and future market drift detection.
 */

import type { CareerTwinProfile, DemonstratedCapability } from './twin';
import type { ExplainableMatchResult } from './scoring';

export interface CounterfactualHypothesis {
  skillId: string;
  skillName: string;
  projectedProficiency: string;
  simulatedEvidenceType: string;
  timeHorizonMonths: number;
}

export interface SimulationResult {
  hypothesisId: string;
  baselineTwinId: string;
  projectedReadinessShift: number; // Delta in overall readiness score
  targetOpportunitiesEvaluated: Array<{
    opportunityId: string;
    baselineScore: number;
    projectedScore: number;
    difference: number;
  }>;
  simulatedCapabilities: DemonstratedCapability[];
  simulatedAt: string;
}

export interface LongitudinalSnapshot {
  id: string;
  twinId: string;
  snapshotTimestamp: string;
  version: number;
  capabilitiesCount: number;
  averageConfidenceScore: number;
  twinProfileState: CareerTwinProfile;
  notes?: string;
}

export interface MarketDriftSignal {
  skillId: string;
  skillName: string;
  domain: string;
  marketVelocityRate: number; // Rate of demand change over time
  decayMultiplier: number;    // Recommended lambda decay multiplier
  emergingAdjacentSkills: string[];
  observedAt: string;
}

export interface TwinDriftAssessment {
  twinId: string;
  overallDivergenceScore: number; // Divergence from market trajectory [0, 1]
  driftingCapabilities: Array<{
    skillId: string;
    skillName: string;
    lastDemonstratedAt: string;
    currentConfidence: number;
    marketDemandTrend: 'rising' | 'stable' | 'declining';
  }>;
  computedAt: string;
}
