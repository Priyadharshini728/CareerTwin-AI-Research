/**
 * CareerTwin AI — Reference Keyword Baseline Model
 *
 * Implements a traditional declared-skill matching baseline:
 *
 *   BaselineMatch(T, O) = ∑_{r ∈ DeclaredOverlap} w_r / ∑_{r ∈ Req(O)} w_r
 *
 * IMPORTANT RESEARCH NOTE:
 * This baseline serves as a controlled reference representing standard keyword-based
 * resume/ATS matching heuristics. It explicitly does NOT incorporate evidence verifiability,
 * Capability Confidence Scores, temporal recency decay, or explainable risk penalties.
 * It is NOT claimed to represent every commercial ATS, but rather isolates the mathematical
 * contrast between ungrounded keyword declarations and artifact-grounded capabilities.
 */

import type { CareerTwinProfile } from '@/types/twin';
import type { TargetOpportunity, OpportunityRequirement } from '@/types/scoring';
import type { ResearchCandidate } from '@/types/research';

export interface BaselineMatchDetail {
  requirementId: string;
  skillId: string;
  skillName: string;
  weight: number;
  isDeclared: boolean;
  declaredProficiency?: string;
  weightedContribution: number;
}

export interface BaselineMatchResult {
  opportunityId: string;
  opportunityTitle: string;
  candidateId: string;
  baselineMatchScore: number; // In [0, 1]
  totalOpportunityWeight: number;
  declaredMatchedWeight: number;
  totalRequirementsCount: number;
  declaredRequirementsCount: number;
  requirementBreakdown: BaselineMatchDetail[];
  evaluatedAt: string;
  formula: string;
}

/**
 * Calculates simple keyword/declared-skill match score against a target opportunity.
 */
export function calculateBaselineMatch(
  candidateOrTwin: CareerTwinProfile | ResearchCandidate,
  opportunity: TargetOpportunity
): BaselineMatchResult {
  const declaredSkillMap = new Map<string, string>();
  for (const s of candidateOrTwin.declaredSkills) {
    declaredSkillMap.set(s.id, s.selfAssessedLevel);
  }

  let totalWeight = 0;
  let declaredWeight = 0;
  let declaredCount = 0;

  const breakdown: BaselineMatchDetail[] = [];

  for (const req of opportunity.requirements) {
    const w = req.weight && req.weight > 0 ? req.weight : 1.0;
    totalWeight += w;

    const isDeclared = declaredSkillMap.has(req.skillId);
    const declaredProficiency = declaredSkillMap.get(req.skillId);

    const contribution = isDeclared ? w : 0;
    if (isDeclared) {
      declaredWeight += w;
      declaredCount++;
    }

    breakdown.push({
      requirementId: req.id,
      skillId: req.skillId,
      skillName: req.skillName,
      weight: w,
      isDeclared,
      declaredProficiency,
      weightedContribution: contribution,
    });
  }

  const baselineScore = totalWeight > 0 ? declaredWeight / totalWeight : 0;
  const clampedScore = Math.max(0, Math.min(1.0, baselineScore));

  const formula = `BaselineMatch(T, O) = ${declaredWeight.toFixed(2)} / ${totalWeight.toFixed(2)} = ${clampedScore.toFixed(3)}`;

  return {
    opportunityId: opportunity.id,
    opportunityTitle: opportunity.title,
    candidateId: candidateOrTwin.id,
    baselineMatchScore: clampedScore,
    totalOpportunityWeight: totalWeight,
    declaredMatchedWeight: declaredWeight,
    totalRequirementsCount: opportunity.requirements.length,
    declaredRequirementsCount: declaredCount,
    requirementBreakdown: breakdown,
    evaluatedAt: new Date().toISOString(),
    formula,
  };
}
