import { describe, it, expect } from 'vitest';
import { calculateCareerReadiness } from '@/lib/twin/matching';
import type { CareerTwinProfile } from '@/types/twin';
import type { TargetOpportunity } from '@/types/scoring';

describe('Career Readiness & Explainable Matching M(T, O)', () => {
  const opportunity: TargetOpportunity = {
    id: 'opp-backend',
    title: 'Senior Backend Engineer',
    requirements: [
      {
        id: 'req-node',
        skillId: 'skill-node',
        skillName: 'Node.js',
        requiredThreshold: 0.80,
      },
      {
        id: 'req-sql',
        skillId: 'skill-sql',
        skillName: 'PostgreSQL',
        requiredThreshold: 0.80,
      },
    ],
  };

  it('calculates analytical readiness for a candidate with all requirements fulfilled', () => {
    const twin: CareerTwinProfile = {
      id: 'twin-expert',
      userId: 'u1',
      title: 'Full Stack',
      createdAt: '2026-01-01T00:00:00.000Z',
      updatedAt: '2026-01-01T00:00:00.000Z',
      declaredSkills: [],
      demonstratedCapabilities: [
        {
          id: 'c1',
          skillId: 'skill-node',
          skillName: 'Node.js',
          category: 'backend',
          assessedLevel: 'expert',
          confidenceScore: 0.90, // ≥ 0.80 threshold
          evidenceCount: 2,
        },
        {
          id: 'c2',
          skillId: 'skill-sql',
          skillName: 'PostgreSQL',
          category: 'db',
          assessedLevel: 'expert',
          confidenceScore: 0.85, // ≥ 0.80 threshold
          evidenceCount: 2,
        },
      ],
    };

    // α = 0.7, β = 0.3, γ = 0.2
    const result = calculateCareerReadiness(twin, opportunity, {
      weights: { alpha: 0.70, beta: 0.30, gamma: 0.20 },
    });

    // Both fulfilled: verifiedScore = 1.0, potentialScore = 0.0, riskScore = 0.0
    expect(result.verifiedCapabilityScore).toBe(1.0);
    expect(result.potentialScore).toBe(0.0);
    expect(result.unverifiedRiskScore).toBe(0.0);

    // M(T, O) = 0.70 * 1.0 + 0.30 * 0.0 - 0.20 * 0.0 = 0.70
    expect(result.overallMatchScore).toBeCloseTo(0.70, 6);
  });

  it('calculates analytical readiness for a candidate with zero demonstrated evidence', () => {
    const twin: CareerTwinProfile = {
      id: 'twin-empty',
      userId: 'u2',
      title: 'Student',
      createdAt: '2026-01-01T00:00:00.000Z',
      updatedAt: '2026-01-01T00:00:00.000Z',
      declaredSkills: [],
      demonstratedCapabilities: [],
    };

    const result = calculateCareerReadiness(twin, opportunity, {
      weights: { alpha: 0.70, beta: 0.30, gamma: 0.20 },
    });

    // Both missing: verifiedScore = 0.0, potentialScore = 0.0, riskScore = 1.0
    expect(result.verifiedCapabilityScore).toBe(0.0);
    expect(result.potentialScore).toBe(0.0);
    expect(result.unverifiedRiskScore).toBe(1.0);

    // Raw score = 0.7*0 + 0.3*0 - 0.2*1.0 = -0.20 => clamped to 0.0
    expect(result.rawDecomposedScore).toBeCloseTo(-0.20, 6);
    expect(result.overallMatchScore).toBe(0.0);
  });

  it('correctly incorporates external semantic transferability without fabricating embeddings', () => {
    const twin: CareerTwinProfile = {
      id: 'twin-partial',
      userId: 'u3',
      title: 'Developer',
      createdAt: '2026-01-01T00:00:00.000Z',
      updatedAt: '2026-01-01T00:00:00.000Z',
      declaredSkills: [],
      demonstratedCapabilities: [
        {
          id: 'c1',
          skillId: 'skill-node',
          skillName: 'Node.js',
          category: 'backend',
          assessedLevel: 'expert',
          confidenceScore: 0.85, // Fulfilled
          evidenceCount: 1,
        },
      ],
    };

    // External NLP service informs that the candidate's related background has 0.40 transferability to PostgreSQL
    const result = calculateCareerReadiness(twin, opportunity, {
      weights: { alpha: 0.70, beta: 0.30, gamma: 0.20 },
      semanticTransferScores: {
        'skill-sql': 0.40,
      },
    });

    // req-node: fulfilled (weight 1) -> verified 1.0, potential 0.0, risk 0.0
    // req-sql: transfer score 0.40 -> potential 0.40, risk (1 - 0.40) = 0.60
    // Total reqs: 2
    // verifiedScore = (1.0 + 0.0) / 2 = 0.50
    // potentialScore = (0.0 + 0.40) / 2 = 0.20
    // riskScore = (0.0 + 0.60) / 2 = 0.30

    expect(result.verifiedCapabilityScore).toBeCloseTo(0.50, 4);
    expect(result.potentialScore).toBeCloseTo(0.20, 4);
    expect(result.unverifiedRiskScore).toBeCloseTo(0.30, 4);

    // M = 0.70 * 0.50 + 0.30 * 0.20 - 0.20 * 0.30 = 0.35 + 0.06 - 0.06 = 0.35
    expect(result.overallMatchScore).toBeCloseTo(0.35, 4);
  });
});
