/**
 * CareerTwin AI — Domain Types: Career Twin, Capabilities & Evidence
 *
 * Defines the core contracts for the Digital Career Twin representation,
 * distinguishing declared skills from evidence-backed demonstrated capabilities.
 */

export type SkillProficiencyLevel = 'foundational' | 'intermediate' | 'advanced' | 'expert';

export type EvidenceType =
  | 'code_repository'
  | 'pull_request'
  | 'technical_publication'
  | 'credential_or_certificate'
  | 'project_milestone'
  | 'peer_evaluation'
  | 'assessment_result';

export interface EvidenceSource {
  id: string;
  type: EvidenceType;
  title: string;
  uri?: string;
  description?: string;
  verifiabilityScore: number; // [0, 1] - objective verifiability rating
  recordedAt: string; // ISO 8601 timestamp
  updatedAt?: string;
}

export interface EvidenceLink {
  evidenceId: string;
  skillId: string;
  weight: number;          // > 0 - contribution weight w_j
  relevanceScore: number;  // [0, 1] - semantic alignment / relevance R(e_j)
  relevanceExplanation?: string;
  extractedDepth?: SkillProficiencyLevel;
  confidenceScore?: number; // [0, 1] - optional extraction confidence metadata
}

export interface DeclaredSkill {
  id: string;
  name: string;
  category: string;
  selfAssessedLevel: SkillProficiencyLevel;
  yearsOfExperience?: number;
  declaredAt: string;
}

export interface DemonstratedCapability {
  id: string;
  skillId: string;
  skillName: string;
  category: string;
  assessedLevel: SkillProficiencyLevel;
  confidenceScore: number; // [0, 1] - Capability Confidence Score (CCS)
  evidenceCount: number;
  evidenceIds?: string[];
  lastEvidenceTimestamp?: string;
  isDrifting?: boolean;
  /** Aggregated pre-calibration raw support x = ∑ w_j · V_j · R_j · D(Δt_j) */
  rawSupportSum?: number;
  /** Calibration scale parameter κ used in Ψ(x) = 1 - exp(-x / κ) */
  calibrationScale?: number;
  /** Skill-specific temporal decay velocity λ (per year) used to compute this capability */
  decayLambda?: number;
}

export interface CareerTwinProfile {
  id: string;
  userId: string;
  title: string;
  summary?: string;
  createdAt: string;
  updatedAt: string;
  declaredSkills: DeclaredSkill[];
  demonstratedCapabilities: DemonstratedCapability[];
}
