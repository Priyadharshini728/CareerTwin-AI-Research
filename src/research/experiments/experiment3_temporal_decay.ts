/**
 * CareerTwin AI — Experiment 3: Recent Evidence vs Stale Evidence (Temporal Decay)
 *
 * Research Hypothesis:
 * Identical evidence artifacts experience exponential temporal decay D(Δt) = exp(-λ · Δt)
 * as elapsed time increases, diminishing CCS and creating capability depreciation even if
 * historical performance was rigorous.
 */

import { buildCareerTwinFromCandidate } from '../builder';
import { calculateCareerReadiness } from '@/lib/twin/matching';
import {
  CANDIDATE_C_STRONG_EVIDENCE,
  CANDIDATE_D_STALE_EVIDENCE,
  EXPERIMENT_REFERENCE_TIMESTAMP,
} from '../fixtures/candidates';
import { OPPORTUNITY_SENIOR_BACKEND } from '../fixtures/opportunities';
import { toTargetOpportunity } from '@/types/research';
import { calculateElapsedYears } from '@/lib/twin/confidence';
import type { BaseExperimentResult, Exp3TemporalDecayOutput } from './types';

export function runExperiment3(): BaseExperimentResult<any, Exp3TemporalDecayOutput> {
  const targetOpp = toTargetOpportunity(OPPORTUNITY_SENIOR_BACKEND);

  const twinC = buildCareerTwinFromCandidate(CANDIDATE_C_STRONG_EVIDENCE, {
    referenceTimestamp: EXPERIMENT_REFERENCE_TIMESTAMP,
  });

  const twinD = buildCareerTwinFromCandidate(CANDIDATE_D_STALE_EVIDENCE, {
    referenceTimestamp: EXPERIMENT_REFERENCE_TIMESTAMP,
  });

  const readinessC = calculateCareerReadiness(twinC, targetOpp, {
    evaluatedAt: EXPERIMENT_REFERENCE_TIMESTAMP,
  });

  const readinessD = calculateCareerReadiness(twinD, targetOpp, {
    evaluatedAt: EXPERIMENT_REFERENCE_TIMESTAMP,
  });

  const elapsedYears = calculateElapsedYears(
    CANDIDATE_D_STALE_EVIDENCE.evidenceList[0].recordedAt,
    EXPERIMENT_REFERENCE_TIMESTAMP
  );

  const confC_map: Record<string, number> = {};
  for (const c of twinC.demonstratedCapabilities) {
    confC_map[c.skillId] = c.confidenceScore;
  }

  const confD_map: Record<string, number> = {};
  for (const c of twinD.demonstratedCapabilities) {
    confD_map[c.skillId] = c.confidenceScore;
  }

  const avgConfC =
    twinC.demonstratedCapabilities.reduce((s, c) => s + c.confidenceScore, 0) /
    twinC.demonstratedCapabilities.length;

  const avgConfD =
    twinD.demonstratedCapabilities.reduce((s, c) => s + c.confidenceScore, 0) /
    twinD.demonstratedCapabilities.length;

  // Theoretical decay multiplier at 5 years with default lambda = 0.2
  const theoreticalDecay = Math.exp(-0.2 * elapsedYears);

  const outputs: Exp3TemporalDecayOutput = {
    elapsedYears,
    lambdaValuesApplied: { default: 0.2 },
    candidateCRecent: {
      id: twinC.id,
      averageDecayMultiplier: 1.0,
      averageConfidence: avgConfC,
      readinessScore: readinessC.overallMatchScore,
      skillConfidences: confC_map,
    },
    candidateDStale: {
      id: twinD.id,
      averageDecayMultiplier: theoreticalDecay,
      averageConfidence: avgConfD,
      readinessScore: readinessD.overallMatchScore,
      skillConfidences: confD_map,
    },
    averageConfidenceDepreciation: avgConfC - avgConfD,
    readinessDepreciation: readinessC.overallMatchScore - readinessD.overallMatchScore,
  };

  return {
    experimentId: 'EXP-03-TEMPORAL-DECAY',
    experimentNumber: 3,
    title: 'Recent Evidence vs. Stale Evidence (Temporal Decay)',
    hypothesis:
      'Holding artifact quality constant, an elapsed horizon of Δt = 5 years reduces raw capability support by exp(-λ · Δt) ≈ 0.368, driving capability confidence down and reducing readiness.',
    scenarioDescription:
      'Candidate C (strong evidence, 1 month old) vs Candidate D (exact identical evidence, 5 years old) evaluated at fixed reference date.',
    inputs: {
      candidateCId: CANDIDATE_C_STRONG_EVIDENCE.id,
      candidateDId: CANDIDATE_D_STALE_EVIDENCE.id,
      elapsedYears,
      targetOpportunityId: targetOpp.id,
      referenceTimestamp: EXPERIMENT_REFERENCE_TIMESTAMP,
    },
    outputs,
    mathematicalValidationSummary: `At Δt=${elapsedYears.toFixed(1)} years (λ=0.20), decay multiplier D(Δt)=${theoreticalDecay.toFixed(4)}. Candidate D confidence depreciated by ${outputs.averageConfidenceDepreciation.toFixed(3)} points, dropping career readiness from M=${readinessC.overallMatchScore.toFixed(3)} to M=${readinessD.overallMatchScore.toFixed(3)} (readiness loss: -${outputs.readinessDepreciation.toFixed(3)}).`,
    executedAt: new Date().toISOString(),
  };
}
