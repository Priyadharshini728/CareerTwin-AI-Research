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
import { getSkillDecayLambdaMap } from '../fixtures/skills';
import { toTargetOpportunity } from '@/types/research';
import { calculateElapsedYears, calculateTemporalDecay } from '@/lib/twin/confidence';
import type { BaseExperimentResult, Exp3TemporalDecayOutput } from './types';

export function runExperiment3(): BaseExperimentResult<any, Exp3TemporalDecayOutput> {
  const targetOpp = toTargetOpportunity(OPPORTUNITY_SENIOR_BACKEND);
  const skillLambdas = getSkillDecayLambdaMap();

  const twinC = buildCareerTwinFromCandidate(CANDIDATE_C_STRONG_EVIDENCE, {
    referenceTimestamp: EXPERIMENT_REFERENCE_TIMESTAMP,
    skillDecayLambdas: skillLambdas,
  });

  const twinD = buildCareerTwinFromCandidate(CANDIDATE_D_STALE_EVIDENCE, {
    referenceTimestamp: EXPERIMENT_REFERENCE_TIMESTAMP,
    skillDecayLambdas: skillLambdas,
  });

  const readinessC = calculateCareerReadiness(twinC, targetOpp, {
    evaluatedAt: EXPERIMENT_REFERENCE_TIMESTAMP,
  });

  const readinessD = calculateCareerReadiness(twinD, targetOpp, {
    evaluatedAt: EXPERIMENT_REFERENCE_TIMESTAMP,
  });

  const recentElapsedYears = calculateElapsedYears(
    CANDIDATE_C_STRONG_EVIDENCE.evidenceList[0].recordedAt,
    EXPERIMENT_REFERENCE_TIMESTAMP
  );

  const elapsedYears = calculateElapsedYears(
    CANDIDATE_D_STALE_EVIDENCE.evidenceList[0].recordedAt,
    EXPERIMENT_REFERENCE_TIMESTAMP
  );

  const confC_map: Record<string, number> = {};
  const decayC_values: number[] = [];
  for (const c of twinC.demonstratedCapabilities) {
    confC_map[c.skillId] = c.confidenceScore;
    decayC_values.push(calculateTemporalDecay(recentElapsedYears, c.decayLambda));
  }

  const confD_map: Record<string, number> = {};
  const decayD_values: number[] = [];
  const appliedLambdas: Record<string, number> = {};
  for (const c of twinD.demonstratedCapabilities) {
    confD_map[c.skillId] = c.confidenceScore;
    if (c.decayLambda !== undefined) {
      appliedLambdas[c.skillId] = c.decayLambda;
    }
    decayD_values.push(calculateTemporalDecay(elapsedYears, c.decayLambda));
  }

  const avgConfC =
    twinC.demonstratedCapabilities.reduce((s, c) => s + c.confidenceScore, 0) /
    twinC.demonstratedCapabilities.length;

  const avgConfD =
    twinD.demonstratedCapabilities.reduce((s, c) => s + c.confidenceScore, 0) /
    twinD.demonstratedCapabilities.length;

  const avgDecayC =
    decayC_values.reduce((s, d) => s + d, 0) / decayC_values.length;

  const avgDecayD =
    decayD_values.reduce((s, d) => s + d, 0) / decayD_values.length;

  const outputs: Exp3TemporalDecayOutput = {
    elapsedYears,
    lambdaValuesApplied: appliedLambdas,
    candidateCRecent: {
      id: twinC.id,
      averageDecayMultiplier: avgDecayC,
      averageConfidence: avgConfC,
      readinessScore: readinessC.overallMatchScore,
      skillConfidences: confC_map,
    },
    candidateDStale: {
      id: twinD.id,
      averageDecayMultiplier: avgDecayD,
      averageConfidence: avgConfD,
      readinessScore: readinessD.overallMatchScore,
      skillConfidences: confD_map,
    },
    averageConfidenceDepreciation: avgConfC - avgConfD,
    readinessDepreciation: readinessC.overallMatchScore - readinessD.overallMatchScore,
  };

  const lambdaSummary = Object.entries(appliedLambdas)
    .map(([skillId, l]) => `${skillId}=${l.toFixed(2)}`)
    .join(', ');

  return {
    experimentId: 'EXP-03-TEMPORAL-DECAY',
    experimentNumber: 3,
    title: 'Recent Evidence vs. Stale Evidence (Temporal Decay)',
    hypothesis:
      'Holding artifact quality constant, an elapsed horizon of Δt ≈ 5 years reduces raw capability support by skill-specific D(Δt) = exp(-λ_k · Δt), driving capability confidence down and reducing readiness.',
    scenarioDescription:
      'Candidate C (strong evidence, 1 month old) vs Candidate D (exact identical evidence, 5 years old) evaluated at fixed reference date with per-skill taxonomy λ values.',
    inputs: {
      candidateCId: CANDIDATE_C_STRONG_EVIDENCE.id,
      candidateDId: CANDIDATE_D_STALE_EVIDENCE.id,
      recentElapsedYears,
      elapsedYears,
      lambdaValuesApplied: appliedLambdas,
      targetOpportunityId: targetOpp.id,
      referenceTimestamp: EXPERIMENT_REFERENCE_TIMESTAMP,
    },
    outputs,
    mathematicalValidationSummary: `At Δt=${elapsedYears.toFixed(2)} years with skill-specific λ (${lambdaSummary}), Candidate C mean D(Δt)=${avgDecayC.toFixed(4)} vs Candidate D mean D(Δt)=${avgDecayD.toFixed(4)}. Candidate D confidence depreciated by ${outputs.averageConfidenceDepreciation.toFixed(3)} points, dropping career readiness from M=${readinessC.overallMatchScore.toFixed(3)} to M=${readinessD.overallMatchScore.toFixed(3)} (readiness loss: -${outputs.readinessDepreciation.toFixed(3)}).`,
    executedAt: new Date().toISOString(),
  };
}
