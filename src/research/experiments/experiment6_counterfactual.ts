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
import { toTargetOpportunity } from '@/types/research';
import type { CounterfactualHypothesis } from '@/types/simulation';
import type { BaseExperimentResult, Exp6CounterfactualOutput } from './types';

export function runExperiment6(): BaseExperimentResult<any, Exp6CounterfactualOutput> {
  const oppCloud = toTargetOpportunity(OPPORTUNITY_CLOUD_PLATFORM);
  const oppBackend = toTargetOpportunity(OPPORTUNITY_SENIOR_BACKEND);

  const twinC = buildCareerTwinFromCandidate(CANDIDATE_C_STRONG_EVIDENCE, {
    referenceTimestamp: EXPERIMENT_REFERENCE_TIMESTAMP,
  });

  const baselineCloud = calculateCareerReadiness(twinC, oppCloud, {
    evaluatedAt: EXPERIMENT_REFERENCE_TIMESTAMP,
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
      lambdaDecay: 0.2,
      simulatedAt: EXPERIMENT_REFERENCE_TIMESTAMP,
      overrideProjectedConfidence: 0.80,
    }
  );

  const cloudEval = simulation.targetOpportunitiesEvaluated.find(
    (e) => e.opportunityId === oppCloud.id
  )!;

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
      'T\' = Simulate(T, ΔC, Δt) simulates acquiring Kubernetes (confidence 0.80) while factoring in 6-month natural decay (exp(-0.2 · 0.5) ≈ 0.905) across existing capabilities.',
    scenarioDescription:
      'Candidate C runs What-If inquiry: "What if I achieve advanced Kubernetes proficiency over 6 months with verified repo evidence?" Evaluated against Cloud Platform Engineer.',
    inputs: {
      candidateId: twinC.id,
      hypothesis,
      targetOpportunities: [oppCloud.id, oppBackend.id],
      timeHorizonMonths: 6,
    },
    outputs,
    mathematicalValidationSummary: `Baseline readiness M=${cloudEval.baselineScore.toFixed(3)}. Projected readiness after 6 months with Kubernetes intervention is M'=${cloudEval.projectedScore.toFixed(3)} (readiness gain ΔM = +${cloudEval.difference.toFixed(3)}), while non-reinforced competencies underwent temporal decay factor D(0.5yr) = 0.9048.`,
    executedAt: new Date().toISOString(),
  };
}
