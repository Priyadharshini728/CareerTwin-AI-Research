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
  confidenceToProficiencyLevel,
  DEFAULT_CALIBRATION_SCALE,
  DEFAULT_LAMBDA_DECAY,
  invertDefaultCalibrationFunction,
  projectCapabilityConfidenceDecay,
} from './confidence';

export interface SkillMetadataEntry {
  name?: string;
  category?: string;
}

export interface SimulationOptions {
  /** Optional uniform decay rate λ override for all skills (disables per-skill λ when set) */
  lambdaDecay?: number;
  /** Optional map of skillId -> domain-specific decay velocity λ */
  skillDecayLambdas?: Record<string, number>;
  /** Optional map of skillId -> taxonomy metadata for injected hypothetical skills */
  skillMetadata?: Record<string, SkillMetadataEntry>;
  /** Optional calibration scale κ (default: capability's calibrationScale or 1.0) */
  calibrationScale?: number;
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
 * 1. Projects existing capabilities over horizon Δt by applying temporal decay
 *    to pre-calibration raw evidence support before re-applying Ψ(x).
 * 2. Incorporates proposed capability intervention(s) with accurate skill metadata.
 * 3. Evaluates readiness before and after across target opportunities.
 */
export function simulateCounterfactualReadiness(
  twin: CareerTwinProfile,
  hypothesis: CounterfactualHypothesis,
  opportunities: TargetOpportunity[],
  options: SimulationOptions = {}
): SimulationResult {
  const simTime = options.simulatedAt ?? new Date().toISOString();
  const timeHorizonYears = Math.max(0, hypothesis.timeHorizonMonths / 12);

  // 1. Compute baseline readiness for all opportunities
  const baselineResults = opportunities.map((opp) => ({
    opportunityId: opp.id,
    score: calculateCareerReadiness(twin, opp, options.matchingOptions).overallMatchScore,
  }));

  // 2. Synthesize T' by applying PRE-CALIBRATION temporal decay over Δt
  const simulatedCapabilities: DemonstratedCapability[] = twin.demonstratedCapabilities.map((cap) => {
    const resolvedLambda =
      options.lambdaDecay ??
      options.skillDecayLambdas?.[cap.skillId] ??
      cap.decayLambda ??
      DEFAULT_LAMBDA_DECAY;

    const projected = projectCapabilityConfidenceDecay(cap, timeHorizonYears, {
      lambdaDecay: resolvedLambda,
      calibrationScale: options.calibrationScale ?? cap.calibrationScale,
    });

    return {
      ...cap,
      confidenceScore: projected.confidenceAfter,
      assessedLevel: projected.assessedLevelAfter,
      rawSupportSum: projected.rawSupportAfter,
      calibrationScale: projected.calibrationScale,
      decayLambda: projected.lambdaUsed,
      isDrifting: projected.decayMultiplier < 0.8,
    };
  });

  // 3. Inject the hypothetical capability intervention
  const targetConfidence =
    options.overrideProjectedConfidence ??
    proficiencyLevelToBenchmarkConfidence(hypothesis.projectedProficiency);

  const existingIdx = simulatedCapabilities.findIndex((c) => c.skillId === hypothesis.skillId);
  const meta = options.skillMetadata?.[hypothesis.skillId];
  const declaredMatch = twin.declaredSkills.find((s) => s.id === hypothesis.skillId);
  const targetScale = options.calibrationScale ?? DEFAULT_CALIBRATION_SCALE;

  if (existingIdx >= 0) {
    const existing = simulatedCapabilities[existingIdx];
    const resolvedTargetLambda =
      options.lambdaDecay ??
      options.skillDecayLambdas?.[hypothesis.skillId] ??
      existing.decayLambda ??
      DEFAULT_LAMBDA_DECAY;

    if (targetConfidence >= existing.confidenceScore) {
      const updatedConfidence = targetConfidence;
      simulatedCapabilities[existingIdx] = {
        ...existing,
        skillName: meta?.name ?? existing.skillName,
        category: meta?.category ?? existing.category,
        confidenceScore: updatedConfidence,
        assessedLevel: confidenceToProficiencyLevel(updatedConfidence),
        rawSupportSum: invertDefaultCalibrationFunction(updatedConfidence, targetScale),
        calibrationScale: targetScale,
        decayLambda: resolvedTargetLambda,
        evidenceCount: existing.evidenceCount + 1,
        isDrifting: false,
      };
    }
  } else {
    const resolvedTargetLambda =
      options.lambdaDecay ??
      options.skillDecayLambdas?.[hypothesis.skillId] ??
      DEFAULT_LAMBDA_DECAY;

    simulatedCapabilities.push({
      id: `simulated-${hypothesis.skillId}`,
      skillId: hypothesis.skillId,
      skillName: meta?.name ?? hypothesis.skillName ?? declaredMatch?.name ?? hypothesis.skillId,
      category: meta?.category ?? declaredMatch?.category ?? 'unclassified',
      assessedLevel: confidenceToProficiencyLevel(targetConfidence),
      confidenceScore: targetConfidence,
      evidenceCount: 1,
      rawSupportSum: invertDefaultCalibrationFunction(targetConfidence, targetScale),
      calibrationScale: targetScale,
      decayLambda: resolvedTargetLambda,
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
