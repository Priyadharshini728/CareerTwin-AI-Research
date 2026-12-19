import { describe, it, expect } from 'vitest';
import { analyzeSkillGaps } from '@/lib/twin/gaps';
import type { CareerTwinProfile } from '@/types/twin';
import type { TargetOpportunity } from '@/types/scoring';

describe('Skill-Gap Analysis Engine', () => {
  const mockOpportunity: TargetOpportunity = {
    id: 'opp-distributed-lead',
    title: 'Lead Distributed Systems Engineer',
    requirements: [
      {
        id: 'req-dist-sys',
        skillId: 'skill-dist-sys',
        skillName: 'Distributed Systems',
        requiredThreshold: 0.70,
        expectedProficiency: 'advanced',
      },
      {
        id: 'req-k8s',
        skillId: 'skill-k8s',
        skillName: 'Kubernetes',
        requiredThreshold: 0.60,
        expectedProficiency: 'intermediate',
      },
      {
        id: 'req-rust',
        skillId: 'skill-rust',
        skillName: 'Rust',
        requiredThreshold: 0.75,
        expectedProficiency: 'advanced',
      },
      {
        id: 'req-graphql',
        skillId: 'skill-graphql',
        skillName: 'GraphQL',
        requiredThreshold: 0.50,
        expectedProficiency: 'intermediate',
      },
    ],
  };

  describe('Test Requirement E: Skill Gap Classification', () => {
    it('correctly classifies fulfilled, partially_evidenced, unverified, and missing competencies', () => {
      const twin: CareerTwinProfile = {
        id: 'twin-candidate-1',
        userId: 'user-1',
        title: 'Backend Engineer',
        createdAt: '2025-01-01T00:00:00.000Z',
        updatedAt: '2026-01-01T00:00:00.000Z',
        declaredSkills: [
          // Candidate claims Rust in resume without evidence
          {
            id: 'skill-rust',
            name: 'Rust',
            category: 'systems',
            selfAssessedLevel: 'advanced',
            declaredAt: '2025-01-01T00:00:00.000Z',
          },
        ],
        demonstratedCapabilities: [
          // 1. Fulfilled: score 0.85 ≥ threshold 0.70
          {
            id: 'cap-1',
            skillId: 'skill-dist-sys',
            skillName: 'Distributed Systems',
            category: 'backend',
            assessedLevel: 'expert',
            confidenceScore: 0.85,
            evidenceCount: 3,
          },
          // 2. Partial: score 0.40 < threshold 0.60
          {
            id: 'cap-2',
            skillId: 'skill-k8s',
            skillName: 'Kubernetes',
            category: 'devops',
            assessedLevel: 'intermediate',
            confidenceScore: 0.40,
            evidenceCount: 1,
          },
          // 3. Rust has zero demonstrated capability (only declared) => 'unverified'
          // 4. GraphQL is neither demonstrated nor declared => 'missing'
        ],
      };

      const analysis = analyzeSkillGaps(twin, mockOpportunity);

      expect(analysis.totalRequirementsCount).toBe(4);
      expect(analysis.fulfilledCount).toBe(1);
      expect(analysis.partiallyEvidencedCount).toBe(1);
      expect(analysis.unverifiedCount).toBe(1);
      expect(analysis.missingCount).toBe(1);

      // Verify specific details by requirement ID
      const reqMap = new Map(analysis.requirementDetails.map((r) => [r.requirementId, r]));

      // Fulfilled check
      const distReq = reqMap.get('req-dist-sys')!;
      expect(distReq.status).toBe('fulfilled');
      expect(distReq.candidateCapabilityScore).toBe(0.85);

      // Partial check
      const k8sReq = reqMap.get('req-k8s')!;
      expect(k8sReq.status).toBe('partially_evidenced');
      expect(k8sReq.candidateCapabilityScore).toBe(0.40);

      // Unverified check (declared without evidence)
      const rustReq = reqMap.get('req-rust')!;
      expect(rustReq.status).toBe('unverified');
      expect(rustReq.candidateCapabilityScore).toBe(0.00);

      // Missing check (never declared, no evidence)
      const gqlReq = reqMap.get('req-graphql')!;
      expect(gqlReq.status).toBe('missing');
      expect(gqlReq.candidateCapabilityScore).toBe(0.00);

      // Check gap items: only unfulfilled skills should appear in gapItems
      expect(analysis.gapItems).toHaveLength(3);

      const gapMap = new Map(analysis.gapItems.map((g) => [g.skillId, g]));

      // Kubernetes gap: 0.60 - 0.40 = 0.20
      expect(gapMap.get('skill-k8s')?.gapMagnitude).toBeCloseTo(0.20, 4);

      // Rust gap: 0.75 - 0.00 = 0.75
      expect(gapMap.get('skill-rust')?.gapMagnitude).toBeCloseTo(0.75, 4);

      // GraphQL gap: 0.50 - 0.00 = 0.50
      expect(gapMap.get('skill-graphql')?.gapMagnitude).toBeCloseTo(0.50, 4);

      // Overall gap magnitude is average of all requirement gaps: (0 + 0.20 + 0.75 + 0.50) / 4 = 1.45 / 4 = 0.3625
      expect(analysis.overallGapMagnitude).toBeCloseTo(0.3625, 4);
    });

    it('populates linkedEvidenceIds from supporting demonstrated capability provenance', () => {
      const twin: CareerTwinProfile = {
        id: 'twin-provenance',
        userId: 'user-p',
        title: 'Engineer',
        createdAt: '2025-01-01T00:00:00.000Z',
        updatedAt: '2026-01-01T00:00:00.000Z',
        declaredSkills: [],
        demonstratedCapabilities: [
          {
            id: 'cap-dist',
            skillId: 'skill-dist-sys',
            skillName: 'Distributed Systems',
            category: 'backend',
            assessedLevel: 'advanced',
            confidenceScore: 0.82,
            evidenceCount: 2,
            evidenceIds: ['ev-raft-repo', 'ev-log-pr'],
          },
          {
            id: 'cap-k8s',
            skillId: 'skill-k8s',
            skillName: 'Kubernetes',
            category: 'devops',
            assessedLevel: 'intermediate',
            confidenceScore: 0.45,
            evidenceCount: 1,
            evidenceIds: ['ev-helm-chart'],
          },
        ],
      };

      const analysis = analyzeSkillGaps(twin, mockOpportunity);
      const reqMap = new Map(analysis.requirementDetails.map((r) => [r.requirementId, r]));

      expect(reqMap.get('req-dist-sys')?.linkedEvidenceIds).toEqual(['ev-raft-repo', 'ev-log-pr']);
      expect(reqMap.get('req-k8s')?.linkedEvidenceIds).toEqual(['ev-helm-chart']);
      expect(reqMap.get('req-graphql')?.linkedEvidenceIds).toEqual([]);
    });
  });
});
