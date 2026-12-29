/**
 * CareerTwin AI — Interactive Research Dashboard Engine Tests
 *
 * Validates that all interactive controls (counterfactual simulation,
 * longitudinal snapshot comparison, live SIS ranking, and matching weights)
 * operate correctly using the pure Path 1 mathematical engine.
 */

import { describe, it, expect } from 'vitest';
import {
  CANDIDATE_WRAPPERS,
  RESEARCH_OPPORTUNITIES,
  SKILL_DECAY_LAMBDAS,
  SKILL_METADATA,
  LONGITUDINAL_SNAPSHOT_1,
  LONGITUDINAL_SNAPSHOT_2,
} from '@/lib/researchData';
import { simulateCounterfactualReadiness } from '@/lib/twin/simulation';
import { projectCapabilityConfidenceDecay } from '@/lib/twin/confidence';
import { compareLongitudinalSnapshots } from '@/lib/twin/longitudinal';
import { rankSkillImpacts, calculateSkillImpactScore } from '@/lib/twin/impact';
import { calculateCareerReadiness } from '@/lib/twin/matching';
import { toTargetOpportunity } from '@/types/research';

describe('Interactive Dashboard Mathematical Engine Bindings', () => {
  const candidateC = CANDIDATE_WRAPPERS[2];
  const cloudPlatformOpp = toTargetOpportunity(RESEARCH_OPPORTUNITIES[1]);
  const seniorBackendOpp = toTargetOpportunity(RESEARCH_OPPORTUNITIES[0]);

  describe('Interactive Counterfactual Simulation', () => {
    it('accurately projects readiness improvement when acquiring Kubernetes', () => {
      const result = simulateCounterfactualReadiness(
        candidateC.twin,
        {
          skillId: 'skill-kubernetes',
          skillName: 'Kubernetes Orchestration',
          projectedProficiency: 'advanced',
          simulatedEvidenceType: 'code_repository',
          timeHorizonMonths: 6,
        },
        [cloudPlatformOpp],
        { lambdaDecay: 0.20, overrideProjectedConfidence: 0.80 }
      );

      expect(result.targetOpportunitiesEvaluated).toHaveLength(1);
      const evalCloud = result.targetOpportunitiesEvaluated[0];
      expect(evalCloud.baselineScore).toBeCloseTo(0.2528, 3);
      expect(evalCloud.projectedScore).toBeGreaterThan(evalCloud.baselineScore);
      expect(evalCloud.difference).toBeGreaterThan(0.30); // ~+0.310 readiness gain
    });

    it('simulates natural pre-calibration background decay on unreinforced skills concurrently', () => {
      const result = simulateCounterfactualReadiness(
        candidateC.twin,
        {
          skillId: 'skill-kubernetes',
          skillName: 'Kubernetes Orchestration',
          projectedProficiency: 'advanced',
          simulatedEvidenceType: 'code_repository',
          timeHorizonMonths: 12, // 1 year
        },
        [cloudPlatformOpp],
        {
          skillDecayLambdas: SKILL_DECAY_LAMBDAS,
          skillMetadata: SKILL_METADATA,
          overrideProjectedConfidence: 0.80,
        }
      );

      // Existing skill: Distributed Systems (λ = 0.20)
      const baseDistSys = candidateC.twin.demonstratedCapabilities.find(
        (c) => c.skillId === 'skill-distributed-systems'
      )!;
      const expectedDistSys = projectCapabilityConfidenceDecay(baseDistSys, 1.0, {
        lambdaDecay: SKILL_DECAY_LAMBDAS['skill-distributed-systems'],
      });
      const distSys = result.simulatedCapabilities.find((c) => c.skillId === 'skill-distributed-systems')!;
      expect(distSys.confidenceScore).toBeCloseTo(expectedDistSys.confidenceAfter, 6);
      expect(distSys.confidenceScore).toBeGreaterThan(
        baseDistSys.confidenceScore * Math.exp(-0.20 * 1.0) + 0.01
      );

      // Injected skill uses taxonomy metadata and λ = 0.30
      const k8s = result.simulatedCapabilities.find((c) => c.skillId === 'skill-kubernetes')!;
      expect(k8s.category).toBe('DevOps & Infrastructure');
      expect(k8s.decayLambda).toBe(0.30);
    });
  });

  describe('Interactive Longitudinal Snapshot Comparison', () => {
    it('compares Year 0 and Year 1 snapshots across target opportunity', () => {
      const result = compareLongitudinalSnapshots(
        LONGITUDINAL_SNAPSHOT_1,
        LONGITUDINAL_SNAPSHOT_2,
        seniorBackendOpp
      );

      expect(result.timeSpanDays).toBe(365);
      expect(result.averageConfidenceDelta).toBeGreaterThan(0.35); // +0.394 mean CCS gain
      expect(result.opportunityComparison).toBeDefined();

      const oppComp = result.opportunityComparison!;
      expect(oppComp.readinessBefore).toBe(0);
      expect(oppComp.readinessAfter).toBeCloseTo(0.517, 3);
      expect(oppComp.readinessDelta).toBeCloseTo(0.517, 3);

      // Verify resolved gaps
      expect(oppComp.resolvedGaps).toContain('skill-distributed-systems');
      expect(oppComp.resolvedGaps).toContain('skill-python');

      // Verify persistent gaps
      expect(oppComp.persistentGaps).toContain('skill-sql');
      expect(oppComp.persistentGaps).toContain('skill-docker');
    });
  });

  describe('Interactive Live SIS Intervention Ranker', () => {
    it('ranks Kubernetes ahead of Docker for Candidate C against Cloud Platform', () => {
      const ranked = rankSkillImpacts(candidateC.twin, cloudPlatformOpp);

      expect(ranked.length).toBeGreaterThanOrEqual(2);
      expect(ranked[0].skillId).toBe('skill-kubernetes');
      expect(ranked[0].marginalReadinessGain).toBeGreaterThan(ranked[1].marginalReadinessGain);
      expect(ranked[0].marginalReadinessGain).toBeCloseTo(0.317, 3);
    });
  });

  describe('Interactive Matching Weights Sensitivity', () => {
    it('dynamically responds to customized alpha, beta, and gamma weights', () => {
      const candA = CANDIDATE_WRAPPERS[0]; // Declared only, unverified risk = 0.85

      // Benchmark default: gamma = 0.20 -> readiness clamped to 0.00
      const defaultEval = calculateCareerReadiness(candA.twin, seniorBackendOpp, {
        weights: { alpha: 0.70, beta: 0.30, gamma: 0.20 },
      });
      expect(defaultEval.overallMatchScore).toBe(0);

      // If risk penalty gamma is set to 0.00, candidate receives declared potential match:
      const zeroRiskEval = calculateCareerReadiness(candA.twin, seniorBackendOpp, {
        weights: { alpha: 0.70, beta: 0.30, gamma: 0.00 },
      });
      expect(zeroRiskEval.overallMatchScore).toBeGreaterThan(0);
      expect(zeroRiskEval.unverifiedRiskScore).toBe(0.85);
    });
  });
});
