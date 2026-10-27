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
  weight: number; // [0, 1] - relevance and contribution weight
  relevanceExplanation?: string;
  extractedDepth?: SkillProficiencyLevel;
  confidenceScore: number; // [0, 1]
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
  lastEvidenceTimestamp?: string;
  isDrifting?: boolean;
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
