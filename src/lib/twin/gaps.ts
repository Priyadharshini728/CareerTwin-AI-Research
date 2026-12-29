/**
 * CareerTwin AI — Core Mathematical Scoring Engine: Skill-Gap Analysis
 *
 * Implements the mathematical formulations defined in research/CONCEPTS.md:
 *
 *   G(T, O) = { k ∈ Req(O) | σ_T(k) < θ_O(k) }
 *
 * Compares candidate demonstrated capabilities against target opportunity requirements,
 * categorizing competencies into:
 *   - 'fulfilled'           (σ_T(k) ≥ θ_O(k))
 *   - 'partially_evidenced' (0 < σ_T(k) < θ_O(k))
 *   - 'unverified'          (declared in twin but zero supporting evidence)
 *   - 'missing'             (neither demonstrated nor declared)
 */

import type { CareerTwinProfile, DemonstratedCapability, DeclaredSkill } from '@/types/twin';
import type {
  OpportunityRequirement,
  TargetOpportunity,
  SkillGapItem,
  RequirementMatchDetail,
  RequirementMatchStatus,
} from '@/types/scoring';

export interface DetailedSkillGapAnalysis {
  opportunityId: string;
  opportunityTitle: string;
  totalRequirementsCount: number;
  fulfilledCount: number;
  partiallyEvidencedCount: number;
  unverifiedCount: number;
  missingCount: number;
  overallGapMagnitude: number;
  gapItems: SkillGapItem[];
  requirementDetails: RequirementMatchDetail[];
  analyzedAt: string;
}

/**
 * Analyzes the capability gap between a candidate's Career Twin and a target opportunity.
 */
export function analyzeSkillGaps(
  twin: CareerTwinProfile,
  opportunity: TargetOpportunity
): DetailedSkillGapAnalysis {
  const capabilityMap = new Map<string, DemonstratedCapability>();
  for (const cap of twin.demonstratedCapabilities) {
    capabilityMap.set(cap.skillId, cap);
  }

  const declaredMap = new Map<string, DeclaredSkill>();
  for (const decl of twin.declaredSkills) {
    declaredMap.set(decl.id, decl);
  }

  const gapItems: SkillGapItem[] = [];
  const requirementDetails: RequirementMatchDetail[] = [];

  let fulfilledCount = 0;
  let partiallyEvidencedCount = 0;
  let unverifiedCount = 0;
  let missingCount = 0;
  let totalGapMagnitude = 0;

  for (const req of opportunity.requirements) {
    const threshold = req.requiredThreshold;
    const capability = capabilityMap.get(req.skillId);
    const declared = declaredMap.get(req.skillId);

    const currentScore = capability ? capability.confidenceScore : 0;
    let status: RequirementMatchStatus;
    let explanation: string;

    if (currentScore >= threshold) {
      status = 'fulfilled';
      explanation = `Capability demonstrated with confidence score ${currentScore.toFixed(2)} meeting or exceeding required threshold ${threshold.toFixed(2)}.`;
      fulfilledCount++;
    } else if (currentScore > 0) {
      status = 'partially_evidenced';
      const gap = threshold - currentScore;
      explanation = `Capability evidenced with confidence score ${currentScore.toFixed(2)}, falling short of required threshold ${threshold.toFixed(2)} (gap: ${gap.toFixed(2)}).`;
      partiallyEvidencedCount++;
      totalGapMagnitude += gap;

      gapItems.push({
        skillId: req.skillId,
        skillName: req.skillName,
        targetRoleRequirement: req.expectedProficiency || `Threshold ≥ ${threshold.toFixed(2)}`,
        currentCapabilityScore: currentScore,
        requiredCapabilityThreshold: threshold,
        gapMagnitude: gap,
      });
    } else if (declared) {
      status = 'unverified';
      explanation = `Skill declared by candidate (${declared.selfAssessedLevel}), but lacks verifiable evidence artifacts (demonstrated score: 0.00).`;
      unverifiedCount++;
      totalGapMagnitude += threshold;

      gapItems.push({
        skillId: req.skillId,
        skillName: req.skillName,
        targetRoleRequirement: req.expectedProficiency || `Threshold ≥ ${threshold.toFixed(2)}`,
        currentCapabilityScore: 0,
        requiredCapabilityThreshold: threshold,
        gapMagnitude: threshold,
      });
    } else {
      status = 'missing';
      explanation = `Required competency is entirely absent from both demonstrated capabilities and declared profile.`;
      missingCount++;
      totalGapMagnitude += threshold;

      gapItems.push({
        skillId: req.skillId,
        skillName: req.skillName,
        targetRoleRequirement: req.expectedProficiency || `Threshold ≥ ${threshold.toFixed(2)}`,
        currentCapabilityScore: 0,
        requiredCapabilityThreshold: threshold,
        gapMagnitude: threshold,
      });
    }

    requirementDetails.push({
      requirementId: req.id,
      skillName: req.skillName,
      expectedProficiency: req.expectedProficiency || `Threshold ≥ ${threshold.toFixed(2)}`,
      candidateCapabilityScore: currentScore,
      status,
      explanation,
      linkedEvidenceIds: capability?.evidenceIds ? [...capability.evidenceIds] : [],
    });
  }

  const reqCount = opportunity.requirements.length;
  const overallGapMagnitude = reqCount > 0 ? totalGapMagnitude / reqCount : 0;

  return {
    opportunityId: opportunity.id,
    opportunityTitle: opportunity.title,
    totalRequirementsCount: reqCount,
    fulfilledCount,
    partiallyEvidencedCount,
    unverifiedCount,
    missingCount,
    overallGapMagnitude,
    gapItems,
    requirementDetails,
    analyzedAt: new Date().toISOString(),
  };
}
