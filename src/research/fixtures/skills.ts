/**
 * CareerTwin AI — Synthetic Skill Taxonomy Fixtures
 *
 * Controlled taxonomy entries for experimental evaluation.
 * Note: These are synthetic fixtures for model validation.
 */

import type { Skill } from '@/types/research';

export const RESEARCH_SKILLS: Record<string, Skill> = {
  python: {
    id: 'skill-python',
    name: 'Python',
    category: 'Programming Languages',
    description: 'General purpose programming language widely used in backend and data systems.',
    domainSkillVelocityLambda: 0.15,
  },
  distributedSystems: {
    id: 'skill-distributed-systems',
    name: 'Distributed Systems',
    category: 'Architecture & Systems',
    description: 'Design and implementation of resilient, concurrent, distributed consensus algorithms.',
    domainSkillVelocityLambda: 0.20,
  },
  sql: {
    id: 'skill-sql',
    name: 'SQL & Relational Databases',
    category: 'Data Persistence',
    description: 'Relational query design, indexing, transaction isolation, and query optimization.',
    domainSkillVelocityLambda: 0.10,
  },
  docker: {
    id: 'skill-docker',
    name: 'Docker & Containerization',
    category: 'DevOps & Infrastructure',
    description: 'Application containerization, multi-stage builds, and container networking.',
    domainSkillVelocityLambda: 0.25,
  },
  kubernetes: {
    id: 'skill-kubernetes',
    name: 'Kubernetes Orchestration',
    category: 'DevOps & Infrastructure',
    description: 'Cluster management, ingress controllers, pod scheduling, and autoscaling policies.',
    domainSkillVelocityLambda: 0.30,
  },
};
