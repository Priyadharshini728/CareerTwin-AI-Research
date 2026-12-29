import { describe, it, expect } from 'vitest';
import {
  calculateTemporalDecay,
  defaultCalibrationFunction,
  invertDefaultCalibrationFunction,
  projectCapabilityConfidenceDecay,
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
          weight: 1.0, // w = 1.0
          relevanceScore: 0.90, // R = 0.90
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
          weight: 1.0,
          relevanceScore: 0.85,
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
          weight: 1.0,
          relevanceScore: 0.85,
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
          weight: 1.0,
          relevanceScore: 0.90,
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
          weight: 0.8,
          relevanceScore: 0.60,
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

  describe('Phase 1: Pre-Calibration Decay Projection & Per-Skill λ', () => {
    it('inverts Ψ(x) = 1 - exp(-x / κ) accurately', () => {
      expect(invertDefaultCalibrationFunction(0, 1.0)).toBe(0);
      for (const x of [0.1, 0.5, 1.0, 2.5, 4.0]) {
        const sigma = defaultCalibrationFunction(x, 1.0);
        expect(invertDefaultCalibrationFunction(sigma, 1.0)).toBeCloseTo(x, 10);
      }
      const sigmaScaled = defaultCalibrationFunction(1.8, 1.5);
      expect(invertDefaultCalibrationFunction(sigmaScaled, 1.5)).toBeCloseTo(1.8, 10);
    });

    it('preserves CCS identically when elapsedYears = 0 (no temporal decay)', () => {
      const item: JoinedEvidenceItem = {
        source: {
          id: 'ev-fresh',
          type: 'code_repository',
          title: 'Fresh Repo',
          verifiabilityScore: 0.9,
          recordedAt: fixedNow,
        },
        link: {
          evidenceId: 'ev-fresh',
          skillId: 'skill-python',
          weight: 1.0,
          relevanceScore: 0.9,
        },
      };

      const cap = buildDemonstratedCapability('skill-python', 'Python', 'Programming Languages', [item], {
        referenceTimestamp: fixedNow,
        lambdaDecay: 0.15,
      });

      const projected = projectCapabilityConfidenceDecay(cap, 0);
      expect(projected.decayMultiplier).toBe(1.0);
      expect(projected.rawSupportAfter).toBeCloseTo(projected.rawSupportBefore, 12);
      expect(projected.confidenceAfter).toBeCloseTo(cap.confidenceScore, 12);
    });

    it('matches re-evaluating underlying evidence at t_ref + Δt (regression against post-calibration decay)', () => {
      const lambda = 0.2;
      const items: JoinedEvidenceItem[] = [
        {
          source: {
            id: 'ev-multi-1',
            type: 'code_repository',
            title: 'Raft Engine',
            verifiabilityScore: 0.95,
            recordedAt: '2025-12-01T00:00:00.000Z',
          },
          link: {
            evidenceId: 'ev-multi-1',
            skillId: 'skill-distributed-systems',
            weight: 1.0,
            relevanceScore: 0.95,
          },
        },
        {
          source: {
            id: 'ev-multi-2',
            type: 'pull_request',
            title: 'Log Replication',
            verifiabilityScore: 0.9,
            recordedAt: '2025-07-01T00:00:00.000Z',
          },
          link: {
            evidenceId: 'ev-multi-2',
            skillId: 'skill-distributed-systems',
            weight: 0.9,
            relevanceScore: 0.9,
          },
        },
      ];

      const capAtT0 = buildDemonstratedCapability(
        'skill-distributed-systems',
        'Distributed Systems',
        'Architecture & Systems',
        items,
        { referenceTimestamp: fixedNow, lambdaDecay: lambda }
      );

      // Advance exactly 0.5 years in milliseconds
      const msInHalfYear = 0.5 * 365.25 * 24 * 3600 * 1000;
      const tPlusHalfYear = new Date(new Date(fixedNow).getTime() + msInHalfYear).toISOString();

      const directReeval = calculateCapabilityConfidence('skill-distributed-systems', items, {
        referenceTimestamp: tPlusHalfYear,
        lambdaDecay: lambda,
      });

      const projected = projectCapabilityConfidenceDecay(capAtT0, 0.5);

      // Must match direct re-evaluation to high precision
      expect(projected.rawSupportAfter).toBeCloseTo(directReeval.rawSupportSum, 10);
      expect(projected.confidenceAfter).toBeCloseTo(directReeval.aggregatedConfidence, 10);

      // REGRESSION GUARD: must strictly exceed naive post-calibration decay σ · exp(-λ · Δt)
      // because Ψ(x) = 1 - exp(-x / κ) is strictly concave for x > 0
      const naivePostCalibrationDecay = capAtT0.confidenceScore * Math.exp(-lambda * 0.5);
      expect(projected.confidenceAfter).toBeGreaterThan(naivePostCalibrationDecay + 0.01);
    });

    it('falls back cleanly via Ψ⁻¹(σ) when rawSupportSum is absent on legacy capabilities', () => {
      const legacyCap = {
        id: 'cap-legacy',
        skillId: 'skill-sql',
        skillName: 'SQL',
        category: 'Data Persistence',
        assessedLevel: 'advanced' as const,
        confidenceScore: 0.80,
        evidenceCount: 2,
        decayLambda: 0.10,
      };

      const projected = projectCapabilityConfidenceDecay(legacyCap, 2.0);
      const expectedRaw = -Math.log(1 - 0.80) * Math.exp(-0.10 * 2.0);
      const expectedCcs = 1 - Math.exp(-expectedRaw);
      expect(projected.confidenceAfter).toBeCloseTo(expectedCcs, 10);
    });

    it('applies distinct per-skill λ values causing faster-decaying skills to depreciate more', () => {
      const baseEvidence: JoinedEvidenceItem = {
        source: {
          id: 'ev-same',
          type: 'code_repository',
          title: 'Same Artifact',
          verifiabilityScore: 0.90,
          recordedAt: fixedNow,
        },
        link: {
          evidenceId: 'ev-same',
          skillId: 'skill-sql',
          weight: 1.0,
          relevanceScore: 0.90,
        },
      };

      const sqlCap = buildDemonstratedCapability('skill-sql', 'SQL', 'Data', [baseEvidence], {
        referenceTimestamp: fixedNow,
        lambdaDecay: 0.10,
      });
      const k8sCap = buildDemonstratedCapability('skill-kubernetes', 'Kubernetes', 'DevOps', [baseEvidence], {
        referenceTimestamp: fixedNow,
        lambdaDecay: 0.30,
      });

      const sqlAfter5yr = projectCapabilityConfidenceDecay(sqlCap, 5.0);
      const k8sAfter5yr = projectCapabilityConfidenceDecay(k8sCap, 5.0);

      expect(sqlAfter5yr.lambdaUsed).toBe(0.10);
      expect(k8sAfter5yr.lambdaUsed).toBe(0.30);
      expect(k8sAfter5yr.decayMultiplier).toBeLessThan(sqlAfter5yr.decayMultiplier);
      expect(k8sAfter5yr.confidenceAfter).toBeLessThan(sqlAfter5yr.confidenceAfter);
    });
  });
});
