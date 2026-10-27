/**
 * CareerTwin AI — Core Mathematical Scoring Engine: Explainable Talent–Opportunity Matching
 *
 * Implements the mathematical formulations defined in research/CONCEPTS.md:
 *
 *   M(T, O) = α · Match_verified + β · Match_potential - γ · Risk_unverified
 *
 * Provides transparent, decomposed readiness scores between a candidate Career Twin
 * and a target opportunity with full explainability vectors.
 */

import type { CareerTwinProfile, DemonstratedCapability, DeclaredSkill } from '@/types/twin';
import type { TargetOpportunity, ExplainableMatchResult, RequirementMatchDetail } from '@/types/scoring';
import { analyzeSkillGaps } from './gaps';

export interface MatchingWeights {
  alpha: number; // Weight for verified capability match (default: 0.70)
  beta: number;  // Weight for potential / transferable match (default: 0.30)
  gamma: number; // Penalty weight for unverified / missing risk (default: 0.20)
}

export const DEFAULT_MATCHING_WEIGHTS: MatchingWeights = {
  alpha: 0.70,
  beta: 0.30,
  gamma: 0.20,
};

/** Discount factor for declared skills without evidence when computing potential */
export const DEFAULT_DECLARED_POTENTIAL_FACTOR = 0.15;

export interface MatchingOptions {
  weights?: Partial<MatchingWeights>;
  declaredPotentialFactor?: number;
  /**
   * Optional externally computed semantic similarity or transfer matrix scores (from future NLP service).
   * Maps skillId -> transferability score in [0, 1].
   */
  semanticTransferScores?: Record<string, number>;
  evaluatedAt?: string;
}

export interface DetailedReadinessMatchResult extends ExplainableMatchResult {
  weightsUsed: MatchingWeights;
  rawDecomposedScore: number; // Before clamping to [0, 1]
  formula: string;
}

/**
 * Calculates career readiness and explainable talent-opportunity match score M(T, O).
 */
export function calculateCareerReadiness(
  twin: CareerTwinProfile,
  opportunity: TargetOpportunity,
  options: MatchingOptions = {}
): DetailedReadinessMatchResult {
  const weights: MatchingWeights = {
    alpha: options.weights?.alpha ?? DEFAULT_MATCHING_WEIGHTS.alpha,
    beta: options.weights?.beta ?? DEFAULT_MATCHING_WEIGHTS.beta,
    gamma: options.weights?.gamma ?? DEFAULT_MATCHING_WEIGHTS.gamma,
  };

  const pDeclared = options.declaredPotentialFactor ?? DEFAULT_DECLARED_POTENTIAL_FACTOR;
  const evalTime = options.evaluatedAt ?? new Date().toISOString();
  const transferScores = options.semanticTransferScores ?? {};

  const gapAnalysis = analyzeSkillGaps(twin, opportunity);

  if (opportunity.requirements.length === 0) {
    return {
      opportunityId: opportunity.id,
      overallMatchScore: 1.0,
      verifiedCapabilityScore: 1.0,
      potentialScore: 0.0,
      unverifiedRiskScore: 0.0,
      requirementDetails: [],
      evaluatedAt: evalTime,
      weightsUsed: weights,
      rawDecomposedScore: 1.0,
      formula: 'M(T, O) = 1.0 (No opportunity requirements specified)',
    };
  }

  const capabilityMap = new Map<string, DemonstratedCapability>();
  for (const cap of twin.demonstratedCapabilities) {
    capabilityMap.set(cap.skillId, cap);
  }

  const declaredMap = new Map<string, DeclaredSkill>();
  for (const decl of twin.declaredSkills) {
    declaredMap.set(decl.id, decl);
  }

  let totalReqWeight = 0;
  let verifiedAccumulator = 0;
  let potentialAccumulator = 0;
  let riskAccumulator = 0;

  for (const req of opportunity.requirements) {
    const w = req.weight && req.weight > 0 ? req.weight : 1.0;
    totalReqWeight += w;

    const threshold = req.requiredThreshold;
    const capability = capabilityMap.get(req.skillId);
    const declared = declaredMap.get(req.skillId);
    const transferScore = transferScores[req.skillId] ?? 0;

    const currentScore = capability ? capability.confidenceScore : 0;

    if (currentScore >= threshold) {
      // Verified match: capability demonstrated at or above threshold
      const fulfillmentRatio = threshold > 0 ? Math.min(1.0, currentScore / threshold) : 1.0;
      verifiedAccumulator += w * fulfillmentRatio;
    } else if (currentScore > 0) {
      // Partially evidenced match: contributes to potential, creates partial risk
      const partialRatio = threshold > 0 ? currentScore / threshold : 0;
      potentialAccumulator += w * partialRatio;
      riskAccumulator += w * (1.0 - partialRatio);
    } else if (declared) {
      // Unverified: declared in profile but lacks evidence
      const basePotential = Math.max(pDeclared, transferScore);
      potentialAccumulator += w * basePotential;
      riskAccumulator += w * (1.0 - basePotential);
    } else {
      // Missing entirely
      const basePotential = transferScore; // Only potential is if external NLP found semantic transferability
      potentialAccumulator += w * basePotential;
      riskAccumulator += w * (1.0 - basePotential);
    }
  }

  const verifiedScore = totalReqWeight > 0 ? verifiedAccumulator / totalReqWeight : 0;
  const potentialScore = totalReqWeight > 0 ? potentialAccumulator / totalReqWeight : 0;
  const unverifiedRiskScore = totalReqWeight > 0 ? riskAccumulator / totalReqWeight : 0;

  const rawScore =
    weights.alpha * verifiedScore +
    weights.beta * potentialScore -
    weights.gamma * unverifiedRiskScore;

  const clampedScore = Math.max(0, Math.min(1.0, rawScore));

  const formula = `M(T, O) = ${weights.alpha.toFixed(2)} * ${verifiedScore.toFixed(3)} + ${weights.beta.toFixed(2)} * ${potentialScore.toFixed(3)} - ${weights.gamma.toFixed(2)} * ${unverifiedRiskScore.toFixed(3)} = ${rawScore.toFixed(3)} [clamped: ${clampedScore.toFixed(3)}]`;

  return {
    opportunityId: opportunity.id,
    overallMatchScore: clampedScore,
    verifiedCapabilityScore: verifiedScore,
    potentialScore,
    unverifiedRiskScore,
    requirementDetails: gapAnalysis.requirementDetails,
    evaluatedAt: evalTime,
    weightsUsed: weights,
    rawDecomposedScore: rawScore,
    formula,
  };
}
