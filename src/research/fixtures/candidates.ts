/**
 * CareerTwin AI — Controlled Research Candidate Fixtures
 *
 * CAUTION / DISCLOSURE:
 * These candidates are strictly synthetic, controlled experimental fixtures
 * designed for benchmark evaluation of the CareerTwin mathematical scoring engine.
 * They do NOT represent real individuals or empirical population data.
 */

import type { ResearchCandidate } from '@/types/research';

export const EXPERIMENT_REFERENCE_TIMESTAMP = '2026-06-01T00:00:00.000Z';
export const LONGITUDINAL_SNAPSHOT_1_TIMESTAMP = '2025-06-01T00:00:00.000Z';
const RECENT_EVIDENCE_TIMESTAMP = '2026-05-01T00:00:00.000Z'; // 1 month prior to 2026-06-01
const SNAPSHOT_1_EVIDENCE_TIMESTAMP = '2025-05-01T00:00:00.000Z'; // 1 month prior to 2025-06-01
const STALE_EVIDENCE_TIMESTAMP = '2021-06-01T00:00:00.000Z';  // 5.0 years prior to 2026-06-01

const COMMON_DECLARED_SKILLS = [
  {
    id: 'skill-python',
    name: 'Python',
    category: 'Programming Languages',
    selfAssessedLevel: 'advanced' as const,
    yearsOfExperience: 4,
    declaredAt: '2026-01-01T00:00:00.000Z',
  },
  {
    id: 'skill-distributed-systems',
    name: 'Distributed Systems',
    category: 'Architecture & Systems',
    selfAssessedLevel: 'advanced' as const,
    yearsOfExperience: 3,
    declaredAt: '2026-01-01T00:00:00.000Z',
  },
  {
    id: 'skill-sql',
    name: 'SQL & Relational Databases',
    category: 'Data Persistence',
    selfAssessedLevel: 'intermediate' as const,
    yearsOfExperience: 3,
    declaredAt: '2026-01-01T00:00:00.000Z',
  },
  {
    id: 'skill-docker',
    name: 'Docker & Containerization',
    category: 'DevOps & Infrastructure',
    selfAssessedLevel: 'intermediate' as const,
    yearsOfExperience: 2,
    declaredAt: '2026-01-01T00:00:00.000Z',
  },
  {
    id: 'skill-kubernetes',
    name: 'Kubernetes Orchestration',
    category: 'DevOps & Infrastructure',
    selfAssessedLevel: 'foundational' as const,
    yearsOfExperience: 1,
    declaredAt: '2026-01-01T00:00:00.000Z',
  },
];

/**
 * Candidate A: Controlled baseline representing self-declared claims
 * with virtually zero verifiable artifact backing.
 */
export const CANDIDATE_A_DECLARED_ONLY: ResearchCandidate = {
  id: 'candidate-a-declared-only',
  userId: 'user-cand-a',
  fullName: 'Synthetic Candidate A (Declared Only)',
  headline: 'Backend Developer',
  summary: 'Self-reported proficiency across backend, systems, and cloud technologies.',
  createdAt: '2026-01-01T00:00:00.000Z',
  updatedAt: EXPERIMENT_REFERENCE_TIMESTAMP,
  declaredSkills: COMMON_DECLARED_SKILLS,
  evidenceList: [], // Zero evidence artifacts
  projects: [],
  experiences: [],
  education: [
    {
      id: 'edu-cand-a',
      institution: 'State University',
      degree: 'B.S.',
      fieldOfStudy: 'Computer Science',
      graduationYear: 2024,
    },
  ],
  certifications: [],
  careerGoals: [
    {
      targetRoleTitle: 'Senior Backend Engineer',
      timeHorizonMonths: 6,
      prioritySkillIds: ['skill-distributed-systems', 'skill-python'],
    },
  ],
};

/**
 * Candidate B: Controlled baseline representing moderate evidence
 * (course capstones, basic pull requests, moderate verifiability).
 */
export const CANDIDATE_B_MODERATE_EVIDENCE: ResearchCandidate = {
  id: 'candidate-b-moderate-evidence',
  userId: 'user-cand-b',
  fullName: 'Synthetic Candidate B (Moderate Evidence)',
  headline: 'Backend Developer',
  summary: 'Software developer with moderate project and credential evidence.',
  createdAt: '2026-01-01T00:00:00.000Z',
  updatedAt: EXPERIMENT_REFERENCE_TIMESTAMP,
  declaredSkills: COMMON_DECLARED_SKILLS,
  evidenceList: [
    {
      id: 'ev-b-python-repo',
      type: 'code_repository',
      title: 'Course Capstone Web API',
      verifiabilityScore: 0.60,
      relevanceScore: 0.65,
      skillId: 'skill-python',
      weight: 1.0,
      recordedAt: RECENT_EVIDENCE_TIMESTAMP,
      projectId: 'proj-b-capstone',
    },
    {
      id: 'ev-b-dist-pr',
      type: 'pull_request',
      title: 'Simple RPC Client Implementation',
      verifiabilityScore: 0.55,
      relevanceScore: 0.50,
      skillId: 'skill-distributed-systems',
      weight: 1.0,
      recordedAt: RECENT_EVIDENCE_TIMESTAMP,
      projectId: 'proj-b-capstone',
    },
    {
      id: 'ev-b-sql-cert',
      type: 'credential_or_certificate',
      title: 'Online Relational Database Certificate',
      verifiabilityScore: 0.50,
      relevanceScore: 0.60,
      skillId: 'skill-sql',
      weight: 0.8,
      recordedAt: RECENT_EVIDENCE_TIMESTAMP,
    },
    {
      id: 'ev-b-docker-file',
      type: 'code_repository',
      title: 'Dockerfile for Capstone Service',
      verifiabilityScore: 0.55,
      relevanceScore: 0.50,
      skillId: 'skill-docker',
      weight: 0.9,
      recordedAt: RECENT_EVIDENCE_TIMESTAMP,
    },
  ],
  projects: [
    {
      id: 'proj-b-capstone',
      title: 'Academic Capstone Service',
      role: 'Student Developer',
      description: 'Microservices prototype built with Python and PostgreSQL.',
      technologiesUsed: ['Python', 'SQL', 'Docker'],
      startDate: '2025-09-01T00:00:00.000Z',
      endDate: '2025-12-15T00:00:00.000Z',
      evidenceIds: ['ev-b-python-repo', 'ev-b-dist-pr', 'ev-b-docker-file'],
    },
  ],
  experiences: [],
  education: [
    {
      id: 'edu-cand-b',
      institution: 'State University',
      degree: 'B.S.',
      fieldOfStudy: 'Computer Science',
      graduationYear: 2024,
    },
  ],
  certifications: [
    {
      id: 'cert-b-sql',
      name: 'Relational Database Design',
      issuingOrganization: 'Online Course Provider',
      issuedDate: RECENT_EVIDENCE_TIMESTAMP,
      associatedSkillIds: ['skill-sql'],
    },
  ],
  careerGoals: [
    {
      targetRoleTitle: 'Senior Backend Engineer',
      timeHorizonMonths: 6,
      prioritySkillIds: ['skill-distributed-systems', 'skill-python'],
    },
  ],
};

/**
 * Candidate C: Controlled baseline representing strong, multi-source evidence
 * (production open-source repos, verified assessments, multi-artifact provenance).
 */
export const CANDIDATE_C_STRONG_EVIDENCE: ResearchCandidate = {
  id: 'candidate-c-strong-evidence',
  userId: 'user-cand-c',
  fullName: 'Synthetic Candidate C (Strong Evidence)',
  headline: 'Backend Systems Engineer',
  summary: 'Systems engineer with rigorous, verifiable open-source and benchmark evidence.',
  createdAt: '2026-01-01T00:00:00.000Z',
  updatedAt: EXPERIMENT_REFERENCE_TIMESTAMP,
  declaredSkills: COMMON_DECLARED_SKILLS,
  evidenceList: [
    // Python: 2 strong items (repo + verified assessment)
    {
      id: 'ev-c-python-repo',
      type: 'code_repository',
      title: 'Async Data Pipeline Framework',
      verifiabilityScore: 0.95,
      relevanceScore: 0.90,
      skillId: 'skill-python',
      weight: 1.0,
      recordedAt: RECENT_EVIDENCE_TIMESTAMP,
      projectId: 'proj-c-pipeline',
    },
    {
      id: 'ev-c-python-assessment',
      type: 'assessment_result',
      title: 'Standardized Advanced Python Evaluation (96th percentile)',
      verifiabilityScore: 0.90,
      relevanceScore: 0.85,
      skillId: 'skill-python',
      weight: 0.9,
      recordedAt: RECENT_EVIDENCE_TIMESTAMP,
    },
    // Distributed Systems: 2 strong items (consensus implementation + peer review)
    {
      id: 'ev-c-dist-raft',
      type: 'code_repository',
      title: 'Raft Consensus Protocol Engine',
      verifiabilityScore: 0.95,
      relevanceScore: 0.95,
      skillId: 'skill-distributed-systems',
      weight: 1.0,
      recordedAt: RECENT_EVIDENCE_TIMESTAMP,
      projectId: 'proj-c-raft',
    },
    {
      id: 'ev-c-dist-pr',
      type: 'pull_request',
      title: 'Distributed Log Replication and Snapshotting',
      verifiabilityScore: 0.90,
      relevanceScore: 0.90,
      skillId: 'skill-distributed-systems',
      weight: 0.9,
      recordedAt: RECENT_EVIDENCE_TIMESTAMP,
      projectId: 'proj-c-raft',
    },
    // SQL: Strong database migration and indexing optimization PR
    {
      id: 'ev-c-sql-optimization',
      type: 'pull_request',
      title: 'High-Throughput Partitioned Ledger Schema & Indices',
      verifiabilityScore: 0.88,
      relevanceScore: 0.85,
      skillId: 'skill-sql',
      weight: 1.0,
      recordedAt: RECENT_EVIDENCE_TIMESTAMP,
      projectId: 'proj-c-pipeline',
    },
    // Docker: Multi-stage hardened production containerization
    {
      id: 'ev-c-docker-prod',
      type: 'code_repository',
      title: 'Production Multi-Arch Container Tooling',
      verifiabilityScore: 0.85,
      relevanceScore: 0.85,
      skillId: 'skill-docker',
      weight: 0.9,
      recordedAt: RECENT_EVIDENCE_TIMESTAMP,
      projectId: 'proj-c-pipeline',
    },
  ],
  projects: [
    {
      id: 'proj-c-raft',
      title: 'Open Source Distributed Consensus Engine',
      role: 'Lead Maintainer',
      description: 'Zero-dependency implementation of Raft consensus protocol with fault-tolerant leader election.',
      technologiesUsed: ['Python', 'Distributed Systems'],
      startDate: '2025-01-01T00:00:00.000Z',
      evidenceIds: ['ev-c-dist-raft', 'ev-c-dist-pr'],
    },
    {
      id: 'proj-c-pipeline',
      title: 'High-Throughput ETL Event Router',
      role: 'Core Contributor',
      description: 'Distributed event ingestion pipeline handling 50k events/sec.',
      technologiesUsed: ['Python', 'SQL', 'Docker'],
      startDate: '2025-06-01T00:00:00.000Z',
      evidenceIds: ['ev-c-python-repo', 'ev-c-sql-optimization', 'ev-c-docker-prod'],
    },
  ],
  experiences: [],
  education: [
    {
      id: 'edu-cand-c',
      institution: 'Top Tech University',
      degree: 'B.S.',
      fieldOfStudy: 'Computer Science',
      graduationYear: 2024,
    },
  ],
  certifications: [],
  careerGoals: [
    {
      targetRoleTitle: 'Senior Backend Engineer',
      timeHorizonMonths: 6,
      prioritySkillIds: ['skill-distributed-systems', 'skill-python'],
    },
  ],
};

/**
 * Candidate D: Controlled temporal counterpart to Candidate C.
 * Identical declared skills and evidence artifacts, but recorded exactly 5 years prior.
 * This isolates the pure mathematical effect of temporal decay D(Δt) = exp(-λ · Δt).
 */
export const CANDIDATE_D_STALE_EVIDENCE: ResearchCandidate = {
  id: 'candidate-d-stale-evidence',
  userId: 'user-cand-d',
  fullName: 'Synthetic Candidate D (Stale Evidence 5yr)',
  headline: 'Former Systems Engineer',
  summary: 'Systems engineer with strong historical evidence that has not been refreshed for 5 years.',
  createdAt: '2021-01-01T00:00:00.000Z',
  updatedAt: EXPERIMENT_REFERENCE_TIMESTAMP,
  declaredSkills: COMMON_DECLARED_SKILLS,
  evidenceList: CANDIDATE_C_STRONG_EVIDENCE.evidenceList.map((ev) => ({
    ...ev,
    id: ev.id.replace('ev-c-', 'ev-d-'),
    recordedAt: STALE_EVIDENCE_TIMESTAMP,
  })),
  projects: CANDIDATE_C_STRONG_EVIDENCE.projects.map((p) => ({
    ...p,
    id: p.id.replace('proj-c-', 'proj-d-'),
    startDate: '2020-01-01T00:00:00.000Z',
    endDate: '2021-05-30T00:00:00.000Z',
  })),
  experiences: [],
  education: CANDIDATE_C_STRONG_EVIDENCE.education,
  certifications: [],
  careerGoals: CANDIDATE_C_STRONG_EVIDENCE.careerGoals,
};

/**
 * Candidate B (2025 Longitudinal Snapshot 1):
 * Chronologically aligned counterpart to CANDIDATE_B_MODERATE_EVIDENCE
 * evaluated at LONGITUDINAL_SNAPSHOT_1_TIMESTAMP (2025-06-01).
 * All evidence artifacts are dated 2025-05-01 (31 days prior to the snapshot),
 * eliminating future-dated evidence while preserving identical evidence quality
 * and age parity with Snapshot 2 (Candidate C at 2026-06-01).
 */
export const CANDIDATE_B_SNAPSHOT_2025: ResearchCandidate = {
  ...CANDIDATE_B_MODERATE_EVIDENCE,
  id: 'candidate-b-snapshot-2025',
  createdAt: '2025-01-01T00:00:00.000Z',
  updatedAt: LONGITUDINAL_SNAPSHOT_1_TIMESTAMP,
  declaredSkills: COMMON_DECLARED_SKILLS.map((s) => ({
    ...s,
    declaredAt: '2025-01-01T00:00:00.000Z',
  })),
  evidenceList: CANDIDATE_B_MODERATE_EVIDENCE.evidenceList.map((ev) => ({
    ...ev,
    id: ev.id.replace('ev-b-', 'ev-b-2025-'),
    recordedAt: SNAPSHOT_1_EVIDENCE_TIMESTAMP,
  })),
  projects: CANDIDATE_B_MODERATE_EVIDENCE.projects.map((p) => ({
    ...p,
    id: p.id.replace('proj-b-', 'proj-b-2025-'),
    startDate: '2024-09-01T00:00:00.000Z',
    endDate: '2025-04-15T00:00:00.000Z',
    evidenceIds: p.evidenceIds.map((id) => id.replace('ev-b-', 'ev-b-2025-')),
  })),
  certifications: CANDIDATE_B_MODERATE_EVIDENCE.certifications.map((c) => ({
    ...c,
    id: c.id.replace('cert-b-', 'cert-b-2025-'),
    issuedDate: SNAPSHOT_1_EVIDENCE_TIMESTAMP,
  })),
};
