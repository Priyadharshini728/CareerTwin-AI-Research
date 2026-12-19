/**
 * CareerTwin AI — Experiment 6: Counterfactual / What-If Career Simulation
 *
 * Research Hypothesis:
 * Counterfactual simulation T' = Simulate(T, ΔC, Δt) projects future readiness shifts by
 * compounding hypothetical capability acquisition with natural temporal decay across
 * non-reinforced capabilities over time horizon Δt.
 */

import { buildCareerTwinFromCandidate } from '../builder';
import { calculateCareerReadiness } from '@/lib/twin/matching';
import { simulateCounterfactualReadiness } from '@/lib/twin/simulation';
import {
  CANDIDATE_C_STRONG_EVIDENCE,
  EXPERIMENT_REFERENCE_TIMESTAMP,
} from '../fixtures/candidates';
import { OPPORTUNITY_CLOUD_PLATFORM, OPPORTUNITY_SENIOR_BACKEND } from '../fixtures/opportunities';
import { getSkillDecayLambdaMap, getSkillMetadataMap } from '../fixtures/skills';
import { toTargetOpportunity } from '@/types/research';
import type { CounterfactualHypothesis } from '@/types/simulation';
import type { BaseExperimentResult, Exp6CounterfactualOutput } from './types';

export function runExperiment6(): BaseExperimentResult<any, Exp6CounterfactualOutput> {
  const oppCloud = toTargetOpportunity(OPPORTUNITY_CLOUD_PLATFORM);
  const oppBackend = toTargetOpportunity(OPPORTUNITY_SENIOR_BACKEND);
  const skillLambdas = getSkillDecayLambdaMap();
  const skillMeta = getSkillMetadataMap();

  const twinC = buildCareerTwinFromCandidate(CANDIDATE_C_STRONG_EVIDENCE, {
    referenceTimestamp: EXPERIMENT_REFERENCE_TIMESTAMP,
    skillDecayLambdas: skillLambdas,
  });

  const hypothesis: CounterfactualHypothesis = {
    skillId: 'skill-kubernetes',
    skillName: 'Kubernetes Orchestration',
    projectedProficiency: 'advanced', // benchmark 0.75
    simulatedEvidenceType: 'code_repository',
    timeHorizonMonths: 6,
  };

  const simulation = simulateCounterfactualReadiness(
    twinC,
    hypothesis,
    [oppCloud, oppBackend],
    {
      skillDecayLambdas: skillLambdas,
      skillMetadata: skillMeta,
      simulatedAt: EXPERIMENT_REFERENCE_TIMESTAMP,
      overrideProjectedConfidence: 0.80,
    }
  );

  const cloudEval = simulation.targetOpportunitiesEvaluated.find(
    (e) => e.opportunityId === oppCloud.id
  )!;

  const decaySummary = twinC.demonstratedCapabilities
    .map((cap) => {
      const lam = cap.decayLambda ?? skillLambdas[cap.skillId];
      const mult = Math.exp(-lam * (hypothesis.timeHorizonMonths / 12));
      return `${cap.skillName}: λ=${lam.toFixed(2)}, D=${mult.toFixed(4)}`;
    })
    .join('; ');

  const outputs: Exp6CounterfactualOutput = {
    candidateId: twinC.id,
    targetOpportunityId: oppCloud.id,
    hypothesis: {
      skillId: hypothesis.skillId,
      skillName: hypothesis.skillName,
      projectedProficiency: hypothesis.projectedProficiency,
      timeHorizonMonths: hypothesis.timeHorizonMonths,
    },
    baselineReadiness: cloudEval.baselineScore,
    projectedReadiness: cloudEval.projectedScore,
    readinessShift: cloudEval.difference,
    simulationResult: simulation,
  };

  return {
    experimentId: 'EXP-06-COUNTERFACTUAL-SIMULATION',
    experimentNumber: 6,
    title: 'Counterfactual Career Simulation: Acquisition of Kubernetes over 6 Months',
    hypothesis:
      'T\' = Simulate(T, ΔC, Δt) simulates acquiring Kubernetes (confidence 0.80) while applying pre-calibration temporal decay Ψ(x · exp(-λ_k · Δt)) across existing capabilities using skill-specific λ values.',
    scenarioDescription:
      'Candidate C runs What-If inquiry: "What if I achieve advanced Kubernetes proficiency over 6 months with verified repo evidence?" Evaluated against Cloud Platform Engineer (and Senior Backend).',
    inputs: {
      candidateId: twinC.id,
      hypothesis,
      targetOpportunities: [oppCloud.id, oppBackend.id],
      timeHorizonMonths: 6,
      skillDecayLambdas: skillLambdas,
    },
    outputs,
    mathematicalValidationSummary: `Baseline readiness M=${cloudEval.baselineScore.toFixed(3)}. Projected readiness after 6 months with Kubernetes intervention (confidence 0.80) is M'=${cloudEval.projectedScore.toFixed(3)} (readiness gain ΔM = +${cloudEval.difference.toFixed(3)}). Pre-calibration decay applied per skill (${decaySummary}).`,
    executedAt: new Date().toISOString(),
  };
}
