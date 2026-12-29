import { describe, it, expect } from 'vitest';
import {
  runExperiment1,
  runExperiment2,
  runExperiment3,
  runExperiment4,
  runExperiment5,
  runExperiment6,
  runExperiment7,
  runAllExperiments,
} from '@/research/experiments';

describe('Research Experiment Suite Execution & Mathematical Validation', () => {
  describe('Experiment 1: Declared vs Evidenced', () => {
    it('proves that unverified declared skills produce 0 demonstrated confidence and lower readiness', () => {
      const exp1 = runExperiment1();

      expect(exp1.outputs.candidateA.demonstratedCapabilitiesCount).toBe(0);
      expect(exp1.outputs.candidateA.averageConfidenceScore).toBe(0);
      expect(exp1.outputs.candidateC.demonstratedCapabilitiesCount).toBeGreaterThan(0);
      expect(exp1.outputs.candidateC.averageConfidenceScore).toBeGreaterThan(0.5);

      // Candidate C must have strictly higher readiness than Candidate A
      expect(exp1.outputs.readinessDelta).toBeGreaterThan(0.4);
    });
  });

  describe('Experiment 2: Evidence Strength', () => {
    it('proves that higher verifiability evidence increases capability confidence and readiness', () => {
      const exp2 = runExperiment2();

      expect(exp2.outputs.candidateCStrong.averageVerifiability).toBeGreaterThan(
        exp2.outputs.candidateBModerate.averageVerifiability
      );
      expect(exp2.outputs.confidenceGainFromStrongEvidence).toBeGreaterThan(0.3);
      expect(exp2.outputs.readinessGainFromStrongEvidence).toBeGreaterThan(0.4);
    });
  });

  describe('Experiment 3: Temporal Decay', () => {
    it('proves that elapsed time induces exponential confidence depreciation', () => {
      const exp3 = runExperiment3();

      expect(exp3.outputs.elapsedYears).toBeCloseTo(5.0, 1);
      expect(exp3.outputs.averageConfidenceDepreciation).toBeGreaterThan(0.25);
      expect(exp3.outputs.readinessDepreciation).toBeGreaterThan(0.35);

      // Candidate D (stale) must have lower readiness than Candidate C (recent)
      expect(exp3.outputs.candidateDStale.readinessScore).toBeLessThan(
        exp3.outputs.candidateCRecent.readinessScore
      );
      // Verify per-skill taxonomy λ values were applied (not a hardcoded uniform default)
      expect(exp3.outputs.lambdaValuesApplied['skill-python']).toBe(0.15);
      expect(exp3.outputs.lambdaValuesApplied['skill-distributed-systems']).toBe(0.20);
      expect(exp3.outputs.lambdaValuesApplied['skill-sql']).toBe(0.10);
      expect(exp3.outputs.lambdaValuesApplied['skill-docker']).toBe(0.25);
      expect(exp3.outputs.candidateCRecent.averageDecayMultiplier).toBeLessThan(1.0);
    });
  });

  describe('Experiment 4: Skill-Gap Analysis', () => {
    it('accurately identifies fulfilled requirements and unverified declaration gaps', () => {
      const exp4 = runExperiment4();

      expect(exp4.outputs.totalRequirements).toBe(4);
      expect(exp4.outputs.fulfilledRequirements).toBe(2);
      expect(exp4.outputs.partiallyEvidencedRequirements).toBe(1);
      expect(exp4.outputs.unverifiedRequirements).toBe(1); // Kubernetes declared but unverified
      expect(exp4.outputs.missingRequirements).toBe(0);
      expect(exp4.outputs.averageGapMagnitude).toBeGreaterThan(0);

      // Summary text accurately separates fulfilled (2) from partially evidenced (Docker)
      expect(exp4.mathematicalValidationSummary).toContain('2 fulfilled (Distributed Systems, Python)');
      expect(exp4.mathematicalValidationSummary).toContain('1 partially evidenced (Docker & Containerization)');
      expect(exp4.mathematicalValidationSummary).toContain('1 unverified (Kubernetes Orchestration)');

      // Provenance IDs populated for demonstrated requirements
      const reqMap = new Map(exp4.outputs.detailedAnalysis.requirementDetails.map((r) => [r.requirementId, r]));
      expect(reqMap.get('req-cloud-dist-sys')?.linkedEvidenceIds.length).toBeGreaterThan(0);
      expect(reqMap.get('req-cloud-python')?.linkedEvidenceIds.length).toBeGreaterThan(0);
      expect(reqMap.get('req-cloud-docker')?.linkedEvidenceIds.length).toBeGreaterThan(0);
      expect(reqMap.get('req-cloud-k8s')?.linkedEvidenceIds).toEqual([]);
    });
  });

  describe('Experiment 5: Skill Impact Score', () => {
    it('ranks missing skills by marginal readiness gain and identifies highest leverage', () => {
      const exp5 = runExperiment5();

      expect(exp5.outputs.rankedInterventions.length).toBeGreaterThan(0);
      // Top ranked intervention must be Kubernetes Orchestration
      expect(exp5.outputs.highestLeverageSkill).toBe('Kubernetes Orchestration');
      expect(exp5.outputs.highestLeverageGain).toBeGreaterThan(0.2);
    });
  });

  describe('Experiment 6: Counterfactual Simulation', () => {
    it('simulates career readiness shift from hypothetical skill acquisition', () => {
      const exp6 = runExperiment6();

      expect(exp6.outputs.projectedReadiness).toBeGreaterThan(exp6.outputs.baselineReadiness);
      expect(exp6.outputs.readinessShift).toBeGreaterThan(0.2);

      // Verify taxonomy metadata and skill-specific λ on injected Kubernetes skill
      const k8s = exp6.outputs.simulationResult.simulatedCapabilities.find(
        (c) => c.skillId === 'skill-kubernetes'
      );
      expect(k8s?.category).toBe('DevOps & Infrastructure');
      expect(k8s?.decayLambda).toBe(0.30);

      // Verify Senior Backend Dist Sys stays above 0.75 under pre-calibration decay
      const distSys = exp6.outputs.simulationResult.simulatedCapabilities.find(
        (c) => c.skillId === 'skill-distributed-systems'
      );
      expect(distSys!.confidenceScore).toBeGreaterThan(0.75);
    });
  });

  describe('Experiment 7: Longitudinal Snapshot Evolution', () => {
    it('tracks longitudinal capability growth velocity and gap resolution over time', () => {
      const exp7 = runExperiment7();

      expect(exp7.outputs.timeSpanDays).toBeCloseTo(365, 0);
      expect(exp7.outputs.readinessAfter).toBeGreaterThan(exp7.outputs.readinessBefore);
      expect(exp7.outputs.readinessDelta).toBeGreaterThan(0.4);
      expect(exp7.outputs.resolvedGaps.length).toBeGreaterThan(0);

      // Chronology guard: Snapshot 1 mean CCS matches Candidate B (no future-dated evidence clamp to D=1.0)
      const exp2 = runExperiment2();
      expect(exp7.outputs.averageConfidenceBefore).toBeCloseTo(
        exp2.outputs.candidateBModerate.averageConfidence,
        6
      );
    });
  });

  describe('Master Experiment Suite Runner', () => {
    it('executes all 7 experiments deterministically', () => {
      const suite = runAllExperiments();

      expect(suite.totalExperiments).toBe(7);
      expect(suite.passedCount).toBe(7);
      expect(suite.failedCount).toBe(0);
      expect(suite.allPassed).toBe(true);
      for (const exp of Object.values(suite.experiments)) {
        expect(exp.verification?.passed).toBe(true);
        expect(exp.verification?.totalAssertions).toBeGreaterThan(0);
      }
      expect(suite.experiments.experiment1).toBeDefined();
      expect(suite.experiments.experiment7).toBeDefined();
    });
  });
});
