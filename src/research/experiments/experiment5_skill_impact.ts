/**
 * CareerTwin AI — Experiment 5: Skill Impact Score (SIS) & Intervention Ranking
 *
 * Research Hypothesis:
 * The Skill Impact Score SIS(k* | T, O) = M(T ∪ {k*}, O) - M(T, O) quantitatively estimates
 * the marginal readiness gain of acquiring specific missing or weak capabilities, ranking
 * learning objectives by their leverage on opportunity accessibility.
 */

import { buildCareerTwinFromCandidate } from '../builder';
import { calculateCareerReadiness } from '@/lib/twin/matching';
import { calculateSkillImpactScore, rankSkillImpacts } from '@/lib/twin/impact';
import {
  CANDIDATE_C_STRONG_EVIDENCE,
  EXPERIMENT_REFERENCE_TIMESTAMP,
} from '../fixtures/candidates';
import { OPPORTUNITY_CLOUD_PLATFORM } from '../fixtures/opportunities';
import { toTargetOpportunity } from '@/types/research';
import type { BaseExperimentResult, Exp5SkillImpactRankingOutput } from './types';

export function runExperiment5(): BaseExperimentResult<any, Exp5SkillImpactRankingOutput> {
  const targetOpp = toTargetOpportunity(OPPORTUNITY_CLOUD_PLATFORM);

  const twinC = buildCareerTwinFromCandidate(CANDIDATE_C_STRONG_EVIDENCE, {
    referenceTimestamp: EXPERIMENT_REFERENCE_TIMESTAMP,
  });

  const baselineReadiness = calculateCareerReadiness(twinC, targetOpp, {
    evaluatedAt: EXPERIMENT_REFERENCE_TIMESTAMP,
  });

  const rankedInterventions = rankSkillImpacts(twinC, targetOpp, {
    evaluatedAt: EXPERIMENT_REFERENCE_TIMESTAMP,
  });

  const highestLeverage = rankedInterventions[0];

  const outputs: Exp5SkillImpactRankingOutput = {
    targetOpportunityId: targetOpp.id,
    candidateId: twinC.id,
    baselineReadinessScore: baselineReadiness.overallMatchScore,
    rankedInterventions,
    highestLeverageSkill: highestLeverage ? highestLeverage.skillName : 'None',
    highestLeverageGain: highestLeverage ? highestLeverage.marginalReadinessGain : 0,
  };

  return {
    experimentId: 'EXP-05-SKILL-IMPACT-SCORE',
    experimentNumber: 5,
    title: 'Skill Impact Score (SIS) Ranking for Target Opportunity',
    hypothesis:
      'SIS quantitatively computes the marginal readiness delta ΔM, ranking unfulfilled competencies by their weighted leverage on opportunity requirements.',
    scenarioDescription:
      'Evaluating candidate gaps for Cloud Platform Engineer. Determining whether acquiring Kubernetes (threshold 0.75, weight 2.5) yields the highest marginal readiness gain.',
    inputs: {
      candidateId: CANDIDATE_C_STRONG_EVIDENCE.id,
      targetOpportunityId: targetOpp.id,
      baselineScore: baselineReadiness.overallMatchScore,
    },
    outputs,
    mathematicalValidationSummary: `Baseline readiness M=${baselineReadiness.overallMatchScore.toFixed(3)}. Top ranked intervention is '${highestLeverage.skillName}' with marginal readiness gain SIS = +${highestLeverage.marginalReadinessGain.toFixed(3)} (projected readiness M'=${highestLeverage.projectedReadinessScore.toFixed(3)}, verified delta +${highestLeverage.verifiedScoreDelta.toFixed(3)}, risk reduction -${highestLeverage.riskScoreReduction.toFixed(3)}).`,
    executedAt: new Date().toISOString(),
  };
}
