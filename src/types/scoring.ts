/**
 * CareerTwin AI — Domain Types: Confidence, Impact & Matching Metrics
 *
 * Defines metrics for Capability Confidence Scores, Skill Impact Scores,
 * and Explainable Talent-Opportunity Matching.
 */

export interface CapabilityConfidenceCalculation {
  skillId: string;
  verifiabilityFactor: number; // V(e) in [0, 1]
  relevanceFactor: number;     // R(e) in [0, 1]
  temporalDecayFactor: number; // D(Δt) in [0, 1]
  aggregatedConfidence: number; // Final score in [0, 1]
  evidenceSampleCount: number;
}

export type RequirementMatchStatus = 'fulfilled' | 'partially_evidenced' | 'unverified' | 'missing';

export interface RequirementMatchDetail {
  requirementId: string;
  skillName: string;
  expectedProficiency: string;
  candidateCapabilityScore?: number;
  status: RequirementMatchStatus;
  explanation: string;
  linkedEvidenceIds: string[];
}

export interface OpportunityRequirement {
  id: string;
  skillId: string;
  skillName: string;
  requiredThreshold: number; // θ_O(k) in [0, 1], e.g. 0.70
  expectedProficiency?: string;
  weight?: number; // relative weight w_j in opportunity
  isMandatory?: boolean;
}

export interface TargetOpportunity {
  id: string;
  title: string;
  description?: string;
  requirements: OpportunityRequirement[];
}

export interface ExplainableMatchResult {
  opportunityId: string;
  overallMatchScore: number; // [0, 1]
  verifiedCapabilityScore: number;
  potentialScore: number;
  unverifiedRiskScore: number;
  requirementDetails: RequirementMatchDetail[];
  evaluatedAt: string;
}

export interface SkillGapItem {
  skillId: string;
  skillName: string;
  targetRoleRequirement: string;
  currentCapabilityScore: number;
  requiredCapabilityThreshold: number;
  gapMagnitude: number;
}

export interface SkillImpactScore {
  skillId: string;
  skillName: string;
  targetOpportunityId: string;
  marginalReadinessGain: number; // SIS: delta in match score upon acquisition
  recommendedEvidenceType: string;
}
