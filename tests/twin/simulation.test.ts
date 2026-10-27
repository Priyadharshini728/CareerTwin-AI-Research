import { describe, it, expect } from 'vitest';
import { simulateCounterfactualReadiness } from '@/lib/twin/simulation';
import type { CareerTwinProfile } from '@/types/twin';
import type { TargetOpportunity } from '@/types/scoring';
import type { CounterfactualHypothesis } from '@/types/simulation';

describe('Counterfactual Simulation Engine', () => {
  const opportunity: TargetOpportunity = {
    id: 'opp-ml-eng',
    title: 'Machine Learning Engineer',
    requirements: [
      {
        id: 'req-python',
        skillId: 'skill-python',
        skillName: 'Python',
        requiredThreshold: 0.80,
      },
      {
        id: 'req-pytorch',
        skillId: 'skill-pytorch',
        skillName: 'PyTorch',
        requiredThreshold: 0.80,
      },
    ],
  };

  const baselineTwin: CareerTwinProfile = {
    id: 'twin-developer',
    userId: 'u1',
    title: 'Software Developer',
    createdAt: '2026-01-01T00:00:00.000Z',
    updatedAt: '2026-01-01T00:00:00.000Z',
    declaredSkills: [],
    demonstratedCapabilities: [
      {
        id: 'cap-python',
        skillId: 'skill-python',
        skillName: 'Python',
        category: 'language',
        assessedLevel: 'expert',
        confidenceScore: 0.90, // Fulfills requirement at baseline
        evidenceCount: 3,
      },
    ],
  };

  describe('Test Requirement G: Counterfactual Simulation', () => {
    it('simulates readiness shift and capability projection over a 6-month horizon', () => {
      const hypothesis: CounterfactualHypothesis = {
        skillId: 'skill-pytorch',
        skillName: 'PyTorch',
        projectedProficiency: 'advanced', // maps to 0.75 benchmark
        simulatedEvidenceType: 'code_repository',
        timeHorizonMonths: 6, // 0.5 years
      };

      const lambda = 0.2;
      const decayHorizonYears = 6 / 12; // 0.5
      const expectedDecayMultiplier = Math.exp(-lambda * decayHorizonYears); // exp(-0.1) ≈ 0.904837

      const result = simulateCounterfactualReadiness(
        baselineTwin,
        hypothesis,
        [opportunity],
        {
          lambdaDecay: lambda,
          overrideProjectedConfidence: 0.85, // Intervene with 0.85 (fulfills req)
          matchingOptions: {
            weights: { alpha: 0.70, beta: 0.30, gamma: 0.20 },
          },
        }
      );

      // Baseline readiness: Python (0.90 ≥ 0.80 fulfilled), PyTorch (missing)
      // verified = 0.50, potential = 0.0, risk = 0.50
      // baselineScore = 0.70 * 0.50 - 0.20 * 0.50 = 0.25
      const evalItem = result.targetOpportunitiesEvaluated[0];
      expect(evalItem.baselineScore).toBeCloseTo(0.25, 4);

      // Check simulated capabilities in T':
      // 1. Python capability decayed: 0.90 * exp(-0.1) = 0.90 * 0.904837 = 0.81435
      const simulatedPython = result.simulatedCapabilities.find((c) => c.skillId === 'skill-python')!;
      expect(simulatedPython.confidenceScore).toBeCloseTo(0.90 * expectedDecayMultiplier, 4);
      // Even decayed, 0.81435 ≥ 0.80 threshold, so still fulfilled!

      // 2. PyTorch capability added with confidence 0.85 (≥ 0.80 fulfilled)
      const simulatedPyTorch = result.simulatedCapabilities.find((c) => c.skillId === 'skill-pytorch')!;
      expect(simulatedPyTorch.confidenceScore).toBe(0.85);

      // Projected readiness: Both fulfilled!
      // verified = 1.0, potential = 0.0, risk = 0.0
      // projectedScore = 0.70 * 1.0 = 0.70
      expect(evalItem.projectedScore).toBeCloseTo(0.70, 4);

      // Projected readiness shift: 0.70 - 0.25 = 0.45
      expect(evalItem.difference).toBeCloseTo(0.45, 4);
      expect(result.projectedReadinessShift).toBeCloseTo(0.45, 4);
    });
  });
});
