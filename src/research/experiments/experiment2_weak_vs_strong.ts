/**
 * CareerTwin AI — Experiment 2: Weak/Moderate Evidence vs Strong Evidence
 *
 * Research Hypothesis:
 * Holding skill domains and declaration constant, higher verifiability V(e) and relevance R(e)
 * mathematically scale the raw support sum, yielding higher Capability Confidence Scores via Ψ(x)
 * and consequently superior verified match components under M(T, O).
 */

import { buildCareerTwinFromCandidate } from '../builder';
import { calculateCareerReadiness } from '@/lib/twin/matching';
import {
  CANDIDATE_B_MODERATE_EVIDENCE,
  CANDIDATE_C_STRONG_EVIDENCE,
  EXPERIMENT_REFERENCE_TIMESTAMP,
} from '../fixtures/candidates';
import { OPPORTUNITY_SENIOR_BACKEND } from '../fixtures/opportunities';
import { toTargetOpportunity } from '@/types/research';
import type { BaseExperimentResult, Exp2EvidenceStrengthOutput } from './types';

export function runExperiment2(): BaseExperimentResult<any, Exp2EvidenceStrengthOutput> {
  const targetOpp = toTargetOpportunity(OPPORTUNITY_SENIOR_BACKEND);

  const twinB = buildCareerTwinFromCandidate(CANDIDATE_B_MODERATE_EVIDENCE, {
    referenceTimestamp: EXPERIMENT_REFERENCE_TIMESTAMP,
  });

  const twinC = buildCareerTwinFromCandidate(CANDIDATE_C_STRONG_EVIDENCE, {
    referenceTimestamp: EXPERIMENT_REFERENCE_TIMESTAMP,
  });

  const readinessB = calculateCareerReadiness(twinB, targetOpp, {
    evaluatedAt: EXPERIMENT_REFERENCE_TIMESTAMP,
  });

  const readinessC = calculateCareerReadiness(twinC, targetOpp, {
    evaluatedAt: EXPERIMENT_REFERENCE_TIMESTAMP,
  });

  const avgV_B =
    CANDIDATE_B_MODERATE_EVIDENCE.evidenceList.reduce((s, e) => s + e.verifiabilityScore, 0) /
    CANDIDATE_B_MODERATE_EVIDENCE.evidenceList.length;

  const avgV_C =
    CANDIDATE_C_STRONG_EVIDENCE.evidenceList.reduce((s, e) => s + e.verifiabilityScore, 0) /
    CANDIDATE_C_STRONG_EVIDENCE.evidenceList.length;

  const confB_map: Record<string, number> = {};
  for (const c of twinB.demonstratedCapabilities) {
    confB_map[c.skillId] = c.confidenceScore;
  }

  const confC_map: Record<string, number> = {};
  for (const c of twinC.demonstratedCapabilities) {
    confC_map[c.skillId] = c.confidenceScore;
  }

  const avgConfB =
    twinB.demonstratedCapabilities.reduce((s, c) => s + c.confidenceScore, 0) /
    twinB.demonstratedCapabilities.length;

  const avgConfC =
    twinC.demonstratedCapabilities.reduce((s, c) => s + c.confidenceScore, 0) /
    twinC.demonstratedCapabilities.length;

  const outputs: Exp2EvidenceStrengthOutput = {
    candidateBModerate: {
      id: twinB.id,
      averageVerifiability: avgV_B,
      averageConfidence: avgConfB,
      readinessScore: readinessB.overallMatchScore,
      skillConfidences: confB_map,
    },
    candidateCStrong: {
      id: twinC.id,
      averageVerifiability: avgV_C,
      averageConfidence: avgConfC,
      readinessScore: readinessC.overallMatchScore,
      skillConfidences: confC_map,
    },
    confidenceGainFromStrongEvidence: avgConfC - avgConfB,
    readinessGainFromStrongEvidence: readinessC.overallMatchScore - readinessB.overallMatchScore,
  };

  return {
    experimentId: 'EXP-02-EVIDENCE-STRENGTH',
    experimentNumber: 2,
    title: 'Moderate Evidence vs. Strong Evidence Quality',
    hypothesis:
      'Rigorous multi-source evidence (high verifiability and high relevance) compounds raw support non-linearly, elevating capability confidence above operational thresholds.',
    scenarioDescription:
      'Candidate B (moderate capstone evidence, mean V=0.550) vs Candidate C (production repos, assessments, mean V=0.905) evaluated against Senior Distributed Systems Engineer.',
    inputs: {
      candidateBId: CANDIDATE_B_MODERATE_EVIDENCE.id,
      candidateCId: CANDIDATE_C_STRONG_EVIDENCE.id,
      targetOpportunityId: targetOpp.id,
      referenceTimestamp: EXPERIMENT_REFERENCE_TIMESTAMP,
    },
    outputs,
    mathematicalValidationSummary: `Increasing evidence verifiability from ${avgV_B.toFixed(3)} to ${avgV_C.toFixed(3)} increased mean capability confidence from ${avgConfB.toFixed(3)} to ${avgConfC.toFixed(3)} (+${(outputs.confidenceGainFromStrongEvidence * 100).toFixed(1)} percentage points), elevating career readiness from M=${readinessB.overallMatchScore.toFixed(3)} to M=${readinessC.overallMatchScore.toFixed(3)}.`,
    executedAt: new Date().toISOString(),
  };
}
