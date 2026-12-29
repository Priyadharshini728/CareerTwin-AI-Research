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
      // 1. Python capability decays PRE-CALIBRATION:
      //    x0 = -ln(1 - 0.90) = ln(10), x' = x0 * exp(-0.1), σ' = 1 - exp(-x')
      const expectedRawAfter = -Math.log(1 - 0.90) * expectedDecayMultiplier;
      const expectedPythonAfter = 1 - Math.exp(-expectedRawAfter);
      const simulatedPython = result.simulatedCapabilities.find((c) => c.skillId === 'skill-python')!;
      expect(simulatedPython.confidenceScore).toBeCloseTo(expectedPythonAfter, 6);
      // Regression guard: must NOT equal naive post-calibration decay (0.90 * exp(-0.1) ≈ 0.81435)
      expect(simulatedPython.confidenceScore).toBeGreaterThan(0.90 * expectedDecayMultiplier + 0.01);
      // Still ≥ 0.80 threshold, so fulfilled!

      // 2. PyTorch capability added with confidence 0.85 (≥ 0.80 fulfilled)
      const simulatedPyTorch = result.simulatedCapabilities.find((c) => c.skillId === 'skill-pytorch')!;
      expect(simulatedPyTorch.confidenceScore).toBe(0.85);
      expect(simulatedPyTorch.rawSupportSum).toBeCloseTo(-Math.log(1 - 0.85), 6);

      // Projected readiness: Both fulfilled!
      // verified = 1.0, potential = 0.0, risk = 0.0
      // projectedScore = 0.70 * 1.0 = 0.70
      expect(evalItem.projectedScore).toBeCloseTo(0.70, 4);

      // Projected readiness shift: 0.70 - 0.25 = 0.45
      expect(evalItem.difference).toBeCloseTo(0.45, 4);
      expect(result.projectedReadinessShift).toBeCloseTo(0.45, 4);
    });

    it('uses per-skill λ values and real taxonomy metadata for injected skills', () => {
      const twinWithTwoSkills: CareerTwinProfile = {
        ...baselineTwin,
        demonstratedCapabilities: [
          {
            id: 'cap-sql',
            skillId: 'skill-sql',
            skillName: 'SQL & Relational Databases',
            category: 'Data Persistence',
            assessedLevel: 'advanced',
            confidenceScore: 0.70,
            evidenceCount: 1,
            decayLambda: 0.10,
          },
          {
            id: 'cap-docker',
            skillId: 'skill-docker',
            skillName: 'Docker & Containerization',
            category: 'DevOps & Infrastructure',
            assessedLevel: 'advanced',
            confidenceScore: 0.70,
            evidenceCount: 1,
            decayLambda: 0.25,
          },
        ],
      };

      const result = simulateCounterfactualReadiness(
        twinWithTwoSkills,
        {
          skillId: 'skill-kubernetes',
          skillName: 'Kubernetes Orchestration',
          projectedProficiency: 'advanced',
          simulatedEvidenceType: 'code_repository',
          timeHorizonMonths: 24, // 2 years
        },
        [opportunity],
        {
          skillDecayLambdas: {
            'skill-sql': 0.10,
            'skill-docker': 0.25,
            'skill-kubernetes': 0.30,
          },
          skillMetadata: {
            'skill-kubernetes': {
              name: 'Kubernetes Orchestration',
              category: 'DevOps & Infrastructure',
            },
          },
        }
      );

      const sqlAfter = result.simulatedCapabilities.find((c) => c.skillId === 'skill-sql')!;
      const dockerAfter = result.simulatedCapabilities.find((c) => c.skillId === 'skill-docker')!;
      const k8sInjected = result.simulatedCapabilities.find((c) => c.skillId === 'skill-kubernetes')!;

      expect(sqlAfter.decayLambda).toBe(0.10);
      expect(dockerAfter.decayLambda).toBe(0.25);
      expect(dockerAfter.confidenceScore).toBeLessThan(sqlAfter.confidenceScore);
      expect(k8sInjected.category).toBe('DevOps & Infrastructure');
      expect(k8sInjected.decayLambda).toBe(0.30);
    });

    it('marks non-reinforced capabilities as drifting when stale over long horizons', () => {
      const result = simulateCounterfactualReadiness(
        baselineTwin,
        {
          skillId: 'skill-pytorch',
          skillName: 'PyTorch',
          projectedProficiency: 'advanced',
          simulatedEvidenceType: 'code_repository',
          timeHorizonMonths: 60, // 5 years
        },
        [opportunity],
        { lambdaDecay: 0.20 }
      );

      const pythonAfter = result.simulatedCapabilities.find((c) => c.skillId === 'skill-python')!;
      expect(pythonAfter.isDrifting).toBe(true);
      expect(pythonAfter.confidenceScore).toBeLessThan(0.65);
    });
  });
});
