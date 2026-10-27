import { describe, it, expect } from 'vitest';
import {
  calculateTemporalDecay,
  defaultCalibrationFunction,
  calculateCapabilityConfidence,
  buildDemonstratedCapability,
  calculateElapsedYears,
  DEFAULT_LAMBDA_DECAY,
} from '@/lib/twin/confidence';
import type { JoinedEvidenceItem } from '@/lib/twin/confidence';

describe('Capability Confidence Score (CCS) & Evidence Aggregation', () => {
  // Analytical reference point
  const fixedNow = '2026-01-01T00:00:00.000Z';

  describe('Mathematical Foundation Formulas', () => {
    it('calculates temporal decay D(Δt) = exp(-λ · Δt) analytically', () => {
      const lambda = 0.2;

      // At Δt = 0: exp(0) = 1.0
      expect(calculateTemporalDecay(0, lambda)).toBe(1.0);

      // At Δt = 5 years: exp(-0.2 * 5) = exp(-1.0) = 0.36787944117144233
      const expectedDecayAt5 = Math.exp(-1.0);
      expect(calculateTemporalDecay(5, lambda)).toBeCloseTo(expectedDecayAt5, 8);

      // At Δt = 10 years: exp(-0.2 * 10) = exp(-2.0)
      const expectedDecayAt10 = Math.exp(-2.0);
      expect(calculateTemporalDecay(10, lambda)).toBeCloseTo(expectedDecayAt10, 8);
    });

    it('rejects negative λ parameters', () => {
      expect(() => calculateTemporalDecay(1, -0.1)).toThrow(/must be non-negative/);
    });

    it('calculates calibration function Ψ(x) = 1 - exp(-x / κ) analytically', () => {
      // At x = 0: 1 - exp(0) = 0
      expect(defaultCalibrationFunction(0, 1.0)).toBe(0);

      // For negative x: clamped to 0
      expect(defaultCalibrationFunction(-0.5, 1.0)).toBe(0);

      // At x = 1.0, κ = 1.0: 1 - exp(-1) = 0.6321205588
      expect(defaultCalibrationFunction(1.0, 1.0)).toBeCloseTo(1 - Math.exp(-1), 8);

      // Monotonically increases and asymptotically approaches 1.0
      const at5 = defaultCalibrationFunction(5.0, 1.0);
      expect(at5).toBeGreaterThan(defaultCalibrationFunction(2.0, 1.0));
      expect(at5).toBeLessThan(1.0);
    });
  });

  describe('Test Requirement A: No evidence', () => {
    it('produces exactly zero confidence when no evidence is linked', () => {
      const result = calculateCapabilityConfidence('skill-distributed-systems', [], {
        referenceTimestamp: fixedNow,
      });

      // According to formula: sum = 0, Psi(0) = 0
      expect(result.rawSupportSum).toBe(0);
      expect(result.aggregatedConfidence).toBe(0);
      expect(result.evidenceSampleCount).toBe(0);
      expect(result.verifiabilityFactor).toBe(0);
      expect(result.relevanceFactor).toBe(0);
      expect(result.temporalDecayFactor).toBe(0);
      expect(result.evidenceBreakdown).toHaveLength(0);
    });

    it('builds demonstrated capability with zero score and foundational level when no evidence exists', () => {
      const cap = buildDemonstratedCapability(
        'skill-react',
        'React',
        'frontend',
        [],
        { referenceTimestamp: fixedNow }
      );

      expect(cap.confidenceScore).toBe(0);
      expect(cap.evidenceCount).toBe(0);
      expect(cap.assessedLevel).toBe('foundational');
      expect(cap.lastEvidenceTimestamp).toBeUndefined();
    });
  });

  describe('Test Requirement B: Strong recent evidence', () => {
    it('produces high confidence for verified, highly relevant, brand-new evidence', () => {
      // Strong evidence: recorded at reference time (Δt = 0 => D = 1.0), high verifiability V=0.95, high relevance R=0.90
      const strongItem: JoinedEvidenceItem = {
        source: {
          id: 'ev-repo-1',
          type: 'code_repository',
          title: 'Core Engine Repo',
          verifiabilityScore: 0.95,
          recordedAt: fixedNow, // Δt = 0
        },
        link: {
          evidenceId: 'ev-repo-1',
          skillId: 'skill-distributed-systems',
          weight: 0.90, // R = 0.90
          confidenceScore: 1.0, // w = 1.0
        },
      };

      const result = calculateCapabilityConfidence('skill-distributed-systems', [strongItem], {
        referenceTimestamp: fixedNow,
        lambdaDecay: 0.2,
      });

      // Expected raw contribution: w · V · R · D(0) = 1.0 * 0.95 * 0.90 * 1.0 = 0.855
      const expectedSupport = 1.0 * 0.95 * 0.90 * 1.0;
      expect(result.rawSupportSum).toBeCloseTo(expectedSupport, 6);

      // Expected confidence: Ψ(0.855) = 1 - exp(-0.855)
      const expectedConfidence = 1 - Math.exp(-expectedSupport);
      expect(result.aggregatedConfidence).toBeCloseTo(expectedConfidence, 6);

      // Factors breakdown matches exact inputs
      expect(result.verifiabilityFactor).toBe(0.95);
      expect(result.relevanceFactor).toBe(0.90);
      expect(result.temporalDecayFactor).toBe(1.0);
      expect(result.evidenceSampleCount).toBe(1);
    });
  });

  describe('Test Requirement C: Old evidence and temporal decay', () => {
    it('demonstrates the exact analytical effect of temporal decay D(Δt) = exp(-λ · Δt)', () => {
      const lambda = 0.2;
      // 5 years before fixedNow: 2021-01-01
      const fiveYearsAgo = '2021-01-01T00:00:00.000Z';

      const oldItem: JoinedEvidenceItem = {
        source: {
          id: 'ev-pr-old',
          type: 'pull_request',
          title: 'Legacy PR',
          verifiabilityScore: 0.90,
          recordedAt: fiveYearsAgo,
        },
        link: {
          evidenceId: 'ev-pr-old',
          skillId: 'skill-python',
          weight: 0.85,
          confidenceScore: 1.0,
        },
      };

      const recentItem: JoinedEvidenceItem = {
        source: {
          id: 'ev-pr-recent',
          type: 'pull_request',
          title: 'Recent PR',
          verifiabilityScore: 0.90,
          recordedAt: fixedNow, // Δt = 0
        },
        link: {
          evidenceId: 'ev-pr-recent',
          skillId: 'skill-python',
          weight: 0.85,
          confidenceScore: 1.0,
        },
      };

      const oldResult = calculateCapabilityConfidence('skill-python', [oldItem], {
        referenceTimestamp: fixedNow,
        lambdaDecay: lambda,
      });

      const recentResult = calculateCapabilityConfidence('skill-python', [recentItem], {
        referenceTimestamp: fixedNow,
        lambdaDecay: lambda,
      });

      // Elapsed time should be ~5 years
      expect(oldResult.evidenceBreakdown[0].elapsedYears).toBeCloseTo(5.0, 1);

      // Decay multiplier should be exp(-0.2 * 5) = exp(-1.0) ≈ 0.367879
      const expectedDecay = Math.exp(-lambda * oldResult.evidenceBreakdown[0].elapsedYears);
      expect(oldResult.temporalDecayFactor).toBeCloseTo(expectedDecay, 4);

      // Old confidence must be strictly lower than recent confidence
      expect(oldResult.aggregatedConfidence).toBeLessThan(recentResult.aggregatedConfidence);

      // Analytical ratio of raw support: old / recent == exp(-λ · Δt)
      const ratio = oldResult.rawSupportSum / recentResult.rawSupportSum;
      expect(ratio).toBeCloseTo(expectedDecay, 4);
    });
  });

  describe('Test Requirement D: Multiple evidence items aggregation', () => {
    it('aggregates multiple independent evidence items strictly according to the summation equation', () => {
      const lambda = 0.2;

      const item1: JoinedEvidenceItem = {
        source: {
          id: 'ev-1',
          type: 'code_repository',
          title: 'Repo 1',
          verifiabilityScore: 0.80,
          recordedAt: fixedNow, // D = 1.0
        },
        link: {
          evidenceId: 'ev-1',
          skillId: 'skill-ts',
          weight: 0.90,
          confidenceScore: 1.0,
        },
      };

      const item2: JoinedEvidenceItem = {
        source: {
          id: 'ev-2',
          type: 'credential_or_certificate',
          title: 'Cert 2',
          verifiabilityScore: 0.70,
          recordedAt: fixedNow, // D = 1.0
        },
        link: {
          evidenceId: 'ev-2',
          skillId: 'skill-ts',
          weight: 0.60,
          confidenceScore: 0.8,
        },
      };

      // Raw contributions:
      // c1 = 1.0 * 0.80 * 0.90 * 1.0 = 0.72
      // c2 = 0.8 * 0.70 * 0.60 * 1.0 = 0.336
      const expectedSum = 0.72 + 0.336; // 1.056

      const result = calculateCapabilityConfidence('skill-ts', [item1, item2], {
        referenceTimestamp: fixedNow,
        lambdaDecay: lambda,
      });

      expect(result.evidenceSampleCount).toBe(2);
      expect(result.rawSupportSum).toBeCloseTo(expectedSum, 6);

      // Confidence: Ψ(1.056) = 1 - exp(-1.056)
      const expectedConfidence = 1 - Math.exp(-expectedSum);
      expect(result.aggregatedConfidence).toBeCloseTo(expectedConfidence, 6);

      // Verifies diminishing marginal returns: confidence with both items > confidence with single item
      const single1 = calculateCapabilityConfidence('skill-ts', [item1], { referenceTimestamp: fixedNow });
      const single2 = calculateCapabilityConfidence('skill-ts', [item2], { referenceTimestamp: fixedNow });

      expect(result.aggregatedConfidence).toBeGreaterThan(single1.aggregatedConfidence);
      expect(result.aggregatedConfidence).toBeGreaterThan(single2.aggregatedConfidence);
    });
  });
});
