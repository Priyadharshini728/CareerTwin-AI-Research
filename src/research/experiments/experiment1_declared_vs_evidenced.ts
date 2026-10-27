/**
 * CareerTwin AI — Experiment 1: Declared Skills Only vs Evidence-Supported Skills
 *
 * Research Hypothesis:
 * Self-declared skill claims without empirical artifact backing produce zero demonstrated
 * capability confidence (CCS = 0.0), resulting in low career readiness penalized by unverified
 * risk factors, whereas artifact-grounded evidence produces calibrated capability scores.
 */

import { buildCareerTwinFromCandidate } from '../builder';
import { calculateCareerReadiness } from '@/lib/twin/matching';
import {
  CANDIDATE_A_DECLARED_ONLY,
  CANDIDATE_C_STRONG_EVIDENCE,
  EXPERIMENT_REFERENCE_TIMESTAMP,
} from '../fixtures/candidates';
import { OPPORTUNITY_SENIOR_BACKEND } from '../fixtures/opportunities';
import { toTargetOpportunity } from '@/types/research';
import type { BaseExperimentResult, Exp1DeclaredVsEvidencedOutput } from './types';

export function runExperiment1(): BaseExperimentResult<any, Exp1DeclaredVsEvidencedOutput> {
  const targetOpp = toTargetOpportunity(OPPORTUNITY_SENIOR_BACKEND);

  // Build Career Twins using Path 1 builder at fixed reference time
  const twinA = buildCareerTwinFromCandidate(CANDIDATE_A_DECLARED_ONLY, {
    referenceTimestamp: EXPERIMENT_REFERENCE_TIMESTAMP,
  });

  const twinC = buildCareerTwinFromCandidate(CANDIDATE_C_STRONG_EVIDENCE, {
    referenceTimestamp: EXPERIMENT_REFERENCE_TIMESTAMP,
  });

  // Calculate readiness using Path 1 matching engine M(T, O)
  const readinessA = calculateCareerReadiness(twinA, targetOpp, {
    evaluatedAt: EXPERIMENT_REFERENCE_TIMESTAMP,
  });

  const readinessC = calculateCareerReadiness(twinC, targetOpp, {
    evaluatedAt: EXPERIMENT_REFERENCE_TIMESTAMP,
  });

  const avgConfA =
    twinA.demonstratedCapabilities.length > 0
      ? twinA.demonstratedCapabilities.reduce((s, c) => s + c.confidenceScore, 0) /
        twinA.demonstratedCapabilities.length
      : 0;

  const avgConfC =
    twinC.demonstratedCapabilities.length > 0
      ? twinC.demonstratedCapabilities.reduce((s, c) => s + c.confidenceScore, 0) /
        twinC.demonstratedCapabilities.length
      : 0;

  const outputs: Exp1DeclaredVsEvidencedOutput = {
    declaredSkillsCount: CANDIDATE_A_DECLARED_ONLY.declaredSkills.length,
    candidateA: {
      id: twinA.id,
      demonstratedCapabilitiesCount: twinA.demonstratedCapabilities.length,
      averageConfidenceScore: avgConfA,
      readinessScore: readinessA.overallMatchScore,
    },
    candidateC: {
      id: twinC.id,
      demonstratedCapabilitiesCount: twinC.demonstratedCapabilities.length,
      averageConfidenceScore: avgConfC,
      readinessScore: readinessC.overallMatchScore,
    },
    confidenceInflationDelta: avgConfC - avgConfA,
    readinessDelta: readinessC.overallMatchScore - readinessA.overallMatchScore,
  };

  return {
    experimentId: 'EXP-01-DECLARED-VS-EVIDENCED',
    experimentNumber: 1,
    title: 'Declared Skills Only vs. Evidence-Supported Skills',
    hypothesis:
      'Self-declared competency claims without verifiable artifact grounding receive zero demonstrated confidence, incurring unverified risk penalties under M(T, O).',
    scenarioDescription:
      'Comparing Candidate A (5 declared skills, 0 evidence) against Candidate C (same 5 declared skills, backed by repositories, PRs, and assessments) evaluated against Senior Distributed Systems Engineer.',
    inputs: {
      candidateAId: CANDIDATE_A_DECLARED_ONLY.id,
      candidateCId: CANDIDATE_C_STRONG_EVIDENCE.id,
      targetOpportunityId: targetOpp.id,
      referenceTimestamp: EXPERIMENT_REFERENCE_TIMESTAMP,
    },
    outputs,
    mathematicalValidationSummary: `Candidate A produced 0 demonstrated capabilities (mean CCS: ${avgConfA.toFixed(2)}) yielding readiness M=${readinessA.overallMatchScore.toFixed(3)} (penalized by unverified risk ${readinessA.unverifiedRiskScore.toFixed(2)}). Candidate C produced ${twinC.demonstratedCapabilities.length} evidenced capabilities (mean CCS: ${avgConfC.toFixed(2)}) yielding readiness M=${readinessC.overallMatchScore.toFixed(3)} (ΔM = +${outputs.readinessDelta.toFixed(3)}).`,
    executedAt: new Date().toISOString(),
  };
}
