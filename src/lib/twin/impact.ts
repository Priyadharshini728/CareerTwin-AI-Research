/**
 * CareerTwin AI — Core Mathematical Scoring Engine: Skill Impact Score (SIS)
 *
 * Implements the mathematical formulations defined in research/CONCEPTS.md:
 *
 *   SIS(k* | T, O) = M(T ∪ {k*}, O) - M(T, O)
 *
 * Estimates the marginal readiness improvement resulting from acquiring or evidencing
 * a missing or weak capability k* against target opportunity O.
 */

import type { CareerTwinProfile, DemonstratedCapability } from '@/types/twin';
import type { TargetOpportunity, SkillImpactScore } from '@/types/scoring';
import { calculateCareerReadiness, type MatchingOptions } from './matching';
import { confidenceToProficiencyLevel } from './confidence';

export interface SkillIntervention {
  skillId: string;
  skillName?: string;
  category?: string;
  targetConfidence?: number; // Target CCS (default: threshold required by opportunity or 1.0)
  recommendedEvidenceType?: string;
}

export interface DetailedSkillImpactCalculation extends SkillImpactScore {
  baselineReadinessScore: number;
  projectedReadinessScore: number;
  verifiedScoreDelta: number;
  potentialScoreDelta: number;
  riskScoreReduction: number;
  targetConfidenceAcquired: number;
  calculationBreakdown: {
    baselineFormula: string;
    projectedFormula: string;
    marginalDeltaFormula: string;
  };
}

/**
 * Calculates the Skill Impact Score (SIS) for a specific skill intervention k*:
 *   SIS(k* | T, O) = M(T ∪ {k*}, O) - M(T, O)
 */
export function calculateSkillImpactScore(
  twin: CareerTwinProfile,
  opportunity: TargetOpportunity,
  intervention: SkillIntervention,
  options: MatchingOptions = {}
): DetailedSkillImpactCalculation {
  const req = opportunity.requirements.find((r) => r.skillId === intervention.skillId);
  const targetThreshold = req?.requiredThreshold ?? 0.70;
  const targetConfidence = intervention.targetConfidence ?? targetThreshold;
  const skillName = intervention.skillName ?? req?.skillName ?? intervention.skillId;
  const evidenceType = intervention.recommendedEvidenceType ?? 'code_repository';

  // 1. Calculate baseline readiness M(T, O)
  const baseline = calculateCareerReadiness(twin, opportunity, options);

  // 2. Synthesize hypothetical twin state T' = T ∪ {k*}
  const existingCapIndex = twin.demonstratedCapabilities.findIndex(
    (c) => c.skillId === intervention.skillId
  );

  let updatedCapabilities: DemonstratedCapability[];

  if (existingCapIndex >= 0) {
    const existing = twin.demonstratedCapabilities[existingCapIndex];
    const newConfidence = Math.max(existing.confidenceScore, targetConfidence);

    updatedCapabilities = twin.demonstratedCapabilities.map((c, idx) =>
      idx === existingCapIndex
        ? {
            ...c,
            confidenceScore: newConfidence,
            assessedLevel: confidenceToProficiencyLevel(newConfidence),
          }
        : c
    );
  } else {
    const newCap: DemonstratedCapability = {
      id: `hypothetical-${intervention.skillId}`,
      skillId: intervention.skillId,
      skillName,
      category: intervention.category ?? 'general',
      assessedLevel: confidenceToProficiencyLevel(targetConfidence),
      confidenceScore: targetConfidence,
      evidenceCount: 1,
    };
    updatedCapabilities = [...twin.demonstratedCapabilities, newCap];
  }

  const hypotheticalTwin: CareerTwinProfile = {
    ...twin,
    demonstratedCapabilities: updatedCapabilities,
  };

  // 3. Calculate projected readiness M(T ∪ {k*}, O)
  const projected = calculateCareerReadiness(hypotheticalTwin, opportunity, options);

  // 4. Compute marginal delta
  const marginalGain = projected.overallMatchScore - baseline.overallMatchScore;
  const verifiedDelta = projected.verifiedCapabilityScore - baseline.verifiedCapabilityScore;
  const potentialDelta = projected.potentialScore - baseline.potentialScore;
  const riskReduction = baseline.unverifiedRiskScore - projected.unverifiedRiskScore;

  const marginalDeltaFormula = `SIS = M(T ∪ {${skillName}}, O) - M(T, O) = ${projected.overallMatchScore.toFixed(3)} - ${baseline.overallMatchScore.toFixed(3)} = ${marginalGain.toFixed(3)}`;

  return {
    skillId: intervention.skillId,
    skillName,
    targetOpportunityId: opportunity.id,
    marginalReadinessGain: marginalGain,
    recommendedEvidenceType: evidenceType,
    baselineReadinessScore: baseline.overallMatchScore,
    projectedReadinessScore: projected.overallMatchScore,
    verifiedScoreDelta: verifiedDelta,
    potentialScoreDelta: potentialDelta,
    riskScoreReduction: riskReduction,
    targetConfidenceAcquired: targetConfidence,
    calculationBreakdown: {
      baselineFormula: baseline.formula,
      projectedFormula: projected.formula,
      marginalDeltaFormula,
    },
  };
}

/**
 * Evaluates and ranks all unfulfilled or weak skills in target opportunity
 * by their marginal Skill Impact Score (SIS).
 */
export function rankSkillImpacts(
  twin: CareerTwinProfile,
  opportunity: TargetOpportunity,
  options: MatchingOptions = {}
): DetailedSkillImpactCalculation[] {
  const capabilityMap = new Map<string, number>();
  for (const cap of twin.demonstratedCapabilities) {
    capabilityMap.set(cap.skillId, cap.confidenceScore);
  }

  const impacts: DetailedSkillImpactCalculation[] = [];

  for (const req of opportunity.requirements) {
    const currentScore = capabilityMap.get(req.skillId) ?? 0;
    // Only analyze skills that are below the required threshold
    if (currentScore < req.requiredThreshold) {
      const impact = calculateSkillImpactScore(
        twin,
        opportunity,
        {
          skillId: req.skillId,
          skillName: req.skillName,
          targetConfidence: req.requiredThreshold,
        },
        options
      );
      impacts.push(impact);
    }
  }

  // Sort descending by marginal readiness gain
  return impacts.sort((a, b) => b.marginalReadinessGain - a.marginalReadinessGain);
}
