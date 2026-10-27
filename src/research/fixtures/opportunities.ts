/**
 * CareerTwin AI — Controlled Target Opportunity Fixtures
 *
 * CAUTION / DISCLOSURE:
 * Synthetic opportunity profiles with parameterized skill requirements and weights
 * used for empirical validation of the CareerTwin matching and simulation engines.
 */

import type { ResearchOpportunity } from '@/types/research';

export const OPPORTUNITY_SENIOR_BACKEND: ResearchOpportunity = {
  id: 'opp-senior-backend',
  title: 'Senior Distributed Systems Engineer',
  organization: 'Synthetic Tech Labs',
  domain: 'Infrastructure & High-Throughput Services',
  seniorityLevel: 'Senior',
  description: 'Design, scale, and maintain mission-critical distributed storage and replication clusters.',
  requirements: [
    {
      id: 'req-backend-dist-sys',
      skillId: 'skill-distributed-systems',
      skillName: 'Distributed Systems',
      requiredThreshold: 0.75,
      expectedProficiency: 'advanced',
      weight: 2.0,
      isMandatory: true,
    },
    {
      id: 'req-backend-python',
      skillId: 'skill-python',
      skillName: 'Python',
      requiredThreshold: 0.70,
      expectedProficiency: 'advanced',
      weight: 1.5,
      isMandatory: true,
    },
    {
      id: 'req-backend-sql',
      skillId: 'skill-sql',
      skillName: 'SQL & Relational Databases',
      requiredThreshold: 0.65,
      expectedProficiency: 'intermediate',
      weight: 1.0,
    },
    {
      id: 'req-backend-docker',
      skillId: 'skill-docker',
      skillName: 'Docker & Containerization',
      requiredThreshold: 0.60,
      expectedProficiency: 'intermediate',
      weight: 1.0,
    },
  ],
};

export const OPPORTUNITY_CLOUD_PLATFORM: ResearchOpportunity = {
  id: 'opp-cloud-platform',
  title: 'Cloud Platform & Infrastructure Engineer',
  organization: 'Synthetic Cloud Infrastructure Group',
  domain: 'Cloud Orchestration & Reliability',
  seniorityLevel: 'Senior',
  description: 'Operate enterprise Kubernetes orchestration, ingress, container security, and cloud deployment pipelines.',
  requirements: [
    {
      id: 'req-cloud-k8s',
      skillId: 'skill-kubernetes',
      skillName: 'Kubernetes Orchestration',
      requiredThreshold: 0.75,
      expectedProficiency: 'advanced',
      weight: 2.5, // Dominant requirement
      isMandatory: true,
    },
    {
      id: 'req-cloud-docker',
      skillId: 'skill-docker',
      skillName: 'Docker & Containerization',
      requiredThreshold: 0.70,
      expectedProficiency: 'intermediate',
      weight: 1.5,
    },
    {
      id: 'req-cloud-dist-sys',
      skillId: 'skill-distributed-systems',
      skillName: 'Distributed Systems',
      requiredThreshold: 0.70,
      expectedProficiency: 'intermediate',
      weight: 1.5,
    },
    {
      id: 'req-cloud-python',
      skillId: 'skill-python',
      skillName: 'Python',
      requiredThreshold: 0.60,
      expectedProficiency: 'intermediate',
      weight: 1.0,
    },
  ],
};

export const OPPORTUNITY_DATA_SYSTEMS: ResearchOpportunity = {
  id: 'opp-data-systems',
  title: 'Data Infrastructure Engineer',
  organization: 'Synthetic Analytics Enterprise',
  domain: 'Data Platforms',
  seniorityLevel: 'Senior',
  description: 'Build robust database pipelines, query optimizers, and partitioned transactional storage layers.',
  requirements: [
    {
      id: 'req-data-sql',
      skillId: 'skill-sql',
      skillName: 'SQL & Relational Databases',
      requiredThreshold: 0.80,
      expectedProficiency: 'expert',
      weight: 2.5,
      isMandatory: true,
    },
    {
      id: 'req-data-python',
      skillId: 'skill-python',
      skillName: 'Python',
      requiredThreshold: 0.75,
      expectedProficiency: 'advanced',
      weight: 1.5,
      isMandatory: true,
    },
    {
      id: 'req-data-dist-sys',
      skillId: 'skill-distributed-systems',
      skillName: 'Distributed Systems',
      requiredThreshold: 0.70,
      expectedProficiency: 'intermediate',
      weight: 1.0,
    },
  ],
};
