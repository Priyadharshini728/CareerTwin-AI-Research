import { describe, it, expect } from 'vitest';
import { calculateBaselineMatch } from '@/research/baseline';
import {
  CANDIDATE_A_DECLARED_ONLY,
  CANDIDATE_B_MODERATE_EVIDENCE,
  CANDIDATE_C_STRONG_EVIDENCE,
  CANDIDATE_D_STALE_EVIDENCE,
} from '@/research/fixtures/candidates';
import { OPPORTUNITY_SENIOR_BACKEND } from '@/research/fixtures/opportunities';
import { toTargetOpportunity } from '@/types/research';
import type { TargetOpportunity } from '@/types/scoring';

describe('Reference Declared-Skill Baseline Model', () => {
  const targetOpp = toTargetOpportunity(OPPORTUNITY_SENIOR_BACKEND);

  it('calculates exact analytical declared-skill match for all candidates', () => {
    // All 4 candidates declare the same 5 skills (Python, Distributed Systems, SQL, Docker, Kubernetes)
    // OPPORTUNITY_SENIOR_BACKEND requires:
    // - Distributed Systems (w = 2.0)
    // - Python (w = 1.5)
    // - SQL (w = 1.0)
    // - Docker (w = 1.0)
    // Total weight = 2.0 + 1.5 + 1.0 + 1.0 = 5.5
    // All 4 skills are declared by all candidates => declaredMatchedWeight = 5.5
    // Baseline score = 5.5 / 5.5 = 1.000

    const resA = calculateBaselineMatch(CANDIDATE_A_DECLARED_ONLY, targetOpp);
    const resB = calculateBaselineMatch(CANDIDATE_B_MODERATE_EVIDENCE, targetOpp);
    const resC = calculateBaselineMatch(CANDIDATE_C_STRONG_EVIDENCE, targetOpp);
    const resD = calculateBaselineMatch(CANDIDATE_D_STALE_EVIDENCE, targetOpp);

    expect(resA.baselineMatchScore).toBe(1.0);
    expect(resB.baselineMatchScore).toBe(1.0);
    expect(resC.baselineMatchScore).toBe(1.0);
    expect(resD.baselineMatchScore).toBe(1.0);

    // Verifies the research insight: Keyword matching fails to distinguish between
    // ungrounded declaration (A), student capstone (B), verified production (C), and stale skills (D).
    expect(resA.baselineMatchScore).toEqual(resC.baselineMatchScore);
  });

  it('calculates partial weighted match when candidate declares a subset of skills', () => {
    const partialCandidate = {
      id: 'cand-partial-test',
      declaredSkills: [
        {
          id: 'skill-python',
          name: 'Python',
          category: 'backend',
          selfAssessedLevel: 'intermediate' as const,
          declaredAt: '2026-01-01T00:00:00.000Z',
        },
      ],
    };

    // Only Python is declared: weight = 1.5 out of 5.5
    // Expected score = 1.5 / 5.5 = 0.272727...
    const res = calculateBaselineMatch(partialCandidate as any, targetOpp);

    expect(res.declaredMatchedWeight).toBe(1.5);
    expect(res.totalOpportunityWeight).toBe(5.5);
    expect(res.baselineMatchScore).toBeCloseTo(1.5 / 5.5, 4);
    expect(res.declaredRequirementsCount).toBe(1);
    expect(res.totalRequirementsCount).toBe(4);
  });

  it('returns zero match when candidate declares no matching skills', () => {
    const emptyCandidate = {
      id: 'cand-empty-test',
      declaredSkills: [],
    };

    const res = calculateBaselineMatch(emptyCandidate as any, targetOpp);

    expect(res.declaredMatchedWeight).toBe(0);
    expect(res.baselineMatchScore).toBe(0.0);
    expect(res.declaredRequirementsCount).toBe(0);
  });
});
