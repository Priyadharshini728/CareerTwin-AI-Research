/**
 * CareerTwin AI — Core Mathematical Scoring Engine: Counterfactual Simulation
 *
 * Implements the mathematical formulations defined in research/CONCEPTS.md:
 *
 *   T' = Simulate(T, ΔC, Δt)
 *
 * Evaluates What-If scenarios by projecting capability growth, applying temporal decay
 * over time horizon Δt, and calculating readiness shifts against target opportunities.
 */

import type { CareerTwinProfile, DemonstratedCapability, SkillProficiencyLevel } from '@/types/twin';
import type { TargetOpportunity } from '@/types/scoring';
import type { CounterfactualHypothesis, SimulationResult } from '@/types/simulation';
import { calculateCareerReadiness, type MatchingOptions } from './matching';
import {
  calculateTemporalDecay,
  confidenceToProficiencyLevel,
  DEFAULT_LAMBDA_DECAY,
} from './confidence';

export interface SimulationOptions {
  lambdaDecay?: number;
  matchingOptions?: MatchingOptions;
  simulatedAt?: string;
  overrideProjectedConfidence?: number;
}

/**
 * Maps a declared target proficiency level string to an assumed benchmark confidence score.
 */
export function proficiencyLevelToBenchmarkConfidence(level: string): number {
  const normalized = level.toLowerCase().trim();
  switch (normalized) {
    case 'expert':
      return 0.90;
    case 'advanced':
      return 0.75;
    case 'intermediate':
      return 0.55;
    case 'foundational':
    case 'beginner':
      return 0.35;
    default:
      return 0.70;
  }
}

/**
 * Executes a deterministic counterfactual readiness simulation:
 *   T' = Simulate(T, ΔC, Δt)
 *
 * 1. Simulates temporal decay over horizon Δt for existing capabilities.
 * 2. Incorporates proposed capability intervention(s).
 * 3. Evaluates readiness before and after across target opportunities.
 */
export function simulateCounterfactualReadiness(
  twin: CareerTwinProfile,
  hypothesis: CounterfactualHypothesis,
  opportunities: TargetOpportunity[],
  options: SimulationOptions = {}
): SimulationResult {
  const lambda = options.lambdaDecay ?? DEFAULT_LAMBDA_DECAY;
  const simTime = options.simulatedAt ?? new Date().toISOString();
  const timeHorizonYears = Math.max(0, hypothesis.timeHorizonMonths / 12);

  // 1. Compute baseline readiness for all opportunities
  const baselineResults = opportunities.map((opp) => ({
    opportunityId: opp.id,
    score: calculateCareerReadiness(twin, opp, options.matchingOptions).overallMatchScore,
  }));

  // 2. Synthesize T' by applying temporal decay to existing capabilities over Δt
  const simulatedCapabilities: DemonstratedCapability[] = twin.demonstratedCapabilities.map((cap) => {
    const decayMultiplier = calculateTemporalDecay(timeHorizonYears, lambda);
    const decayedConfidence = cap.confidenceScore * decayMultiplier;

    return {
      ...cap,
      confidenceScore: decayedConfidence,
      assessedLevel: confidenceToProficiencyLevel(decayedConfidence),
      isDrifting: decayMultiplier < 0.8,
    };
  });

  // 3. Inject the hypothetical capability intervention
  const targetConfidence =
    options.overrideProjectedConfidence ??
    proficiencyLevelToBenchmarkConfidence(hypothesis.projectedProficiency);

  const existingIdx = simulatedCapabilities.findIndex((c) => c.skillId === hypothesis.skillId);

  if (existingIdx >= 0) {
    const existing = simulatedCapabilities[existingIdx];
    const updatedConfidence = Math.max(existing.confidenceScore, targetConfidence);

    simulatedCapabilities[existingIdx] = {
      ...existing,
      confidenceScore: updatedConfidence,
      assessedLevel: confidenceToProficiencyLevel(updatedConfidence),
      evidenceCount: existing.evidenceCount + 1,
      isDrifting: false,
    };
  } else {
    simulatedCapabilities.push({
      id: `simulated-${hypothesis.skillId}`,
      skillId: hypothesis.skillId,
      skillName: hypothesis.skillName,
      category: 'simulated',
      assessedLevel: confidenceToProficiencyLevel(targetConfidence),
      confidenceScore: targetConfidence,
      evidenceCount: 1,
      isDrifting: false,
    });
  }

  const hypotheticalTwin: CareerTwinProfile = {
    ...twin,
    demonstratedCapabilities: simulatedCapabilities,
    updatedAt: simTime,
  };

  // 4. Compute projected readiness across all opportunities
  const opportunityEvaluations = opportunities.map((opp, idx) => {
    const baselineScore = baselineResults[idx].score;
    const projectedScore = calculateCareerReadiness(
      hypotheticalTwin,
      opp,
      options.matchingOptions
    ).overallMatchScore;

    return {
      opportunityId: opp.id,
      baselineScore,
      projectedScore,
      difference: projectedScore - baselineScore,
    };
  });

  // Overall readiness shift is the mean difference across all evaluated opportunities
  const totalDifference = opportunityEvaluations.reduce((sum, item) => sum + item.difference, 0);
  const averageShift =
    opportunityEvaluations.length > 0 ? totalDifference / opportunityEvaluations.length : 0;

  return {
    hypothesisId: `hyp-${hypothesis.skillId}-${hypothesis.timeHorizonMonths}m`,
    baselineTwinId: twin.id,
    projectedReadinessShift: averageShift,
    targetOpportunitiesEvaluated: opportunityEvaluations,
    simulatedCapabilities,
    simulatedAt: simTime,
  };
}
