import { describe, it, expect } from 'vitest';
import { calculateSkillImpactScore, rankSkillImpacts } from '@/lib/twin/impact';
import type { CareerTwinProfile } from '@/types/twin';
import type { TargetOpportunity } from '@/types/scoring';

describe('Skill Impact Score (SIS) Engine', () => {
  const opportunity: TargetOpportunity = {
    id: 'opp-fullstack',
    title: 'Full Stack Engineer',
    requirements: [
      {
        id: 'req-ts',
        skillId: 'skill-ts',
        skillName: 'TypeScript',
        requiredThreshold: 0.80,
      },
      {
        id: 'req-docker',
        skillId: 'skill-docker',
        skillName: 'Docker',
        requiredThreshold: 0.80,
      },
    ],
  };

  const baselineTwin: CareerTwinProfile = {
    id: 'twin-candidate',
    userId: 'u1',
    title: 'Frontend Dev',
    createdAt: '2026-01-01T00:00:00.000Z',
    updatedAt: '2026-01-01T00:00:00.000Z',
    declaredSkills: [],
    demonstratedCapabilities: [
      {
        id: 'cap-ts',
        skillId: 'skill-ts',
        skillName: 'TypeScript',
        category: 'language',
        assessedLevel: 'expert',
        confidenceScore: 0.90, // Fulfilled (≥ 0.80)
        evidenceCount: 2,
      },
    ],
  };

  describe('Test Requirement F: Skill Impact Score calculation with controlled inputs', () => {
    it('calculates analytical SIS = M(T ∪ {k*}, O) - M(T, O) and breakdown', () => {
      // Baseline calculation:
      // req-ts: verified 1.0, potential 0.0, risk 0.0
      // req-docker: verified 0.0, potential 0.0, risk 1.0
      // Totals: verified = 0.50, potential = 0.0, risk = 0.50
      // Baseline M(T, O) = 0.70 * 0.50 + 0.30 * 0 - 0.20 * 0.50 = 0.35 - 0.10 = 0.25

      // Projected calculation after acquiring Docker at 0.80:
      // Both fulfilled: verified = 1.0, potential = 0.0, risk = 0.0
      // Projected M(T ∪ {k*}, O) = 0.70 * 1.0 = 0.70
      // Marginal gain (SIS) = 0.70 - 0.25 = 0.45

      const impact = calculateSkillImpactScore(
        baselineTwin,
        opportunity,
        {
          skillId: 'skill-docker',
          skillName: 'Docker',
          targetConfidence: 0.80,
        },
        {
          weights: { alpha: 0.70, beta: 0.30, gamma: 0.20 },
        }
      );

      expect(impact.baselineReadinessScore).toBeCloseTo(0.25, 4);
      expect(impact.projectedReadinessScore).toBeCloseTo(0.70, 4);
      expect(impact.marginalReadinessGain).toBeCloseTo(0.45, 4);

      // Verify breakdown components
      expect(impact.verifiedScoreDelta).toBeCloseTo(0.50, 4); // 1.0 - 0.50
      expect(impact.riskScoreReduction).toBeCloseTo(0.50, 4); // 0.50 - 0.0
      expect(impact.calculationBreakdown.marginalDeltaFormula).toContain('SIS = M(T ∪ {Docker}, O) - M(T, O)');
    });

    it('ranks multiple unfulfilled skills by descending marginal gain', () => {
      const complexOpp: TargetOpportunity = {
        id: 'opp-lead',
        title: 'Platform Lead',
        requirements: [
          {
            id: 'req-ts',
            skillId: 'skill-ts',
            skillName: 'TypeScript',
            requiredThreshold: 0.80,
            weight: 1.0,
          },
          {
            id: 'req-docker',
            skillId: 'skill-docker',
            skillName: 'Docker',
            requiredThreshold: 0.80,
            weight: 1.0,
          },
          {
            id: 'req-k8s',
            skillId: 'skill-k8s',
            skillName: 'Kubernetes',
            requiredThreshold: 0.80,
            weight: 2.0, // Higher weight requirement!
          },
        ],
      };

      const ranked = rankSkillImpacts(baselineTwin, complexOpp, {
        weights: { alpha: 0.70, beta: 0.30, gamma: 0.20 },
      });

      // Kubernetes has weight 2.0 while Docker has weight 1.0 => Kubernetes intervention has higher leverage
      expect(ranked).toHaveLength(2);
      expect(ranked[0].skillId).toBe('skill-k8s');
      expect(ranked[1].skillId).toBe('skill-docker');
      expect(ranked[0].marginalReadinessGain).toBeGreaterThan(ranked[1].marginalReadinessGain);
    });
  });
});
