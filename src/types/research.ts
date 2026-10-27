/**
 * CareerTwin AI — Research Data Types
 *
 * Comprehensive entity definitions for the research-first data architecture.
 * Designed to represent candidates, portfolio evidence, projects, career goals,
 * and target opportunities, mapping cleanly to Path 1 mathematical scoring inputs.
 */

import type {
  EvidenceType,
  SkillProficiencyLevel,
  DeclaredSkill,
  DemonstratedCapability,
  CareerTwinProfile,
  EvidenceSource,
  EvidenceLink,
} from './twin';
import type { TargetOpportunity, OpportunityRequirement } from './scoring';
import type { LongitudinalSnapshot } from './simulation';

/** Canonical Taxonomy Skill definition */
export interface Skill {
  id: string;
  name: string;
  category: string;
  description?: string;
  domainSkillVelocityLambda?: number; // Domain-specific temporal decay velocity λ
}

/** Rich Evidence Artifact with provenance and project/experience linkages */
export interface ResearchEvidence {
  id: string;
  type: EvidenceType;
  title: string;
  description?: string;
  uri?: string;
  verifiabilityScore: number; // V(e) ∈ [0, 1]
  relevanceScore: number;     // R(e) ∈ [0, 1] relative to the target skill
  skillId: string;
  weight: number;             // Importance / contribution weight w_j
  recordedAt: string;         // Timestamp of creation or evaluation
  projectId?: string;
  experienceId?: string;
  certificationId?: string;
  verificationSource?: string;
}

/** Project undertaken by candidate providing evidence artifacts */
export interface Project {
  id: string;
  title: string;
  role: string;
  description: string;
  technologiesUsed: string[];
  startDate: string;
  endDate?: string;
  repositoryUri?: string;
  deliverableUri?: string;
  evidenceIds: string[];
}

/** Professional Experience record */
export interface Experience {
  id: string;
  title: string;
  organization: string;
  description: string;
  skillsExercised: string[];
  startDate: string;
  endDate?: string;
  evidenceIds: string[];
}

/** Educational background */
export interface Education {
  id: string;
  institution: string;
  degree: string;
  fieldOfStudy: string;
  graduationYear: number;
  relevantCoursework?: string[];
}

/** Formal credential or verified certificate */
export interface Certification {
  id: string;
  name: string;
  issuingOrganization: string;
  credentialId?: string;
  credentialUri?: string;
  issuedDate: string;
  expiresDate?: string;
  associatedSkillIds: string[];
}

/** Future career aspiration used to target opportunities */
export interface CareerGoal {
  targetRoleTitle: string;
  timeHorizonMonths: number;
  prioritySkillIds: string[];
}

/**
 * Complete Research Candidate representation.
 * Unifies declared qualifications with grounded empirical evidence.
 */
export interface ResearchCandidate {
  id: string;
  userId: string;
  fullName: string;
  headline: string;
  summary: string;
  createdAt: string;
  updatedAt: string;
  declaredSkills: DeclaredSkill[];
  evidenceList: ResearchEvidence[];
  projects: Project[];
  experiences: Experience[];
  education: Education[];
  certifications: Certification[];
  careerGoals: CareerGoal[];
}

/** Target Opportunity with weighted competency requirements */
export interface ResearchOpportunity {
  id: string;
  title: string;
  organization: string;
  domain: string;
  seniorityLevel: string;
  description: string;
  requirements: OpportunityRequirement[];
}

/**
 * Converts a ResearchEvidence entity into Path 1 JoinedEvidenceItem
 */
export function toJoinedEvidenceItem(evidence: ResearchEvidence): {
  source: EvidenceSource;
  link: EvidenceLink;
} {
  return {
    source: {
      id: evidence.id,
      type: evidence.type,
      title: evidence.title,
      uri: evidence.uri,
      description: evidence.description,
      verifiabilityScore: evidence.verifiabilityScore,
      recordedAt: evidence.recordedAt,
    },
    link: {
      evidenceId: evidence.id,
      skillId: evidence.skillId,
      weight: evidence.relevanceScore,
      confidenceScore: evidence.weight,
    },
  };
}

/**
 * Converts a ResearchOpportunity into a Path 1 TargetOpportunity
 */
export function toTargetOpportunity(opp: ResearchOpportunity): TargetOpportunity {
  return {
    id: opp.id,
    title: opp.title,
    description: opp.description,
    requirements: opp.requirements,
  };
}
