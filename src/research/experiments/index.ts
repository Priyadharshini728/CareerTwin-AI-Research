/**
 * CareerTwin AI — Experiment Suite Orchestrator
 */

import { runExperiment1 } from './experiment1_declared_vs_evidenced';
import { runExperiment2 } from './experiment2_weak_vs_strong';
import { runExperiment3 } from './experiment3_temporal_decay';
import { runExperiment4 } from './experiment4_skill_gap';
import { runExperiment5 } from './experiment5_skill_impact';
import { runExperiment6 } from './experiment6_counterfactual';
import { runExperiment7 } from './experiment7_longitudinal';
import {
  CANDIDATE_B_SNAPSHOT_2025,
  CANDIDATE_C_STRONG_EVIDENCE,
  EXPERIMENT_REFERENCE_TIMESTAMP,
  LONGITUDINAL_SNAPSHOT_1_TIMESTAMP,
} from '../fixtures/candidates';
import { OPPORTUNITY_CLOUD_PLATFORM } from '../fixtures/opportunities';
import { getSkillDecayLambdaMap } from '../fixtures/skills';
import { buildCareerTwinFromCandidate } from '../builder';
import { projectCapabilityConfidenceDecay } from '@/lib/twin/confidence';
import type {
  ExperimentAssertionResult,
  ExperimentSuiteReport,
  ExperimentVerification,
} from './types';

export * from './types';
export { runExperiment1 } from './experiment1_declared_vs_evidenced';
export { runExperiment2 } from './experiment2_weak_vs_strong';
export { runExperiment3 } from './experiment3_temporal_decay';
export { runExperiment4 } from './experiment4_skill_gap';
export { runExperiment5 } from './experiment5_skill_impact';
export { runExperiment6 } from './experiment6_counterfactual';
export { runExperiment7 } from './experiment7_longitudinal';

function buildVerification(assertions: ExperimentAssertionResult[]): ExperimentVerification {
  const passedAssertions = assertions.filter((a) => a.passed).length;
  return {
    passed: passedAssertions === assertions.length,
    passedAssertions,
    totalAssertions: assertions.length,
    assertions,
  };
}

/**
 * Runs all 7 research experiments deterministically, evaluates genuine
 * mathematical verification assertions for each experiment, and derives
 * passedCount / failedCount strictly from those assertion outcomes.
 */
export function runAllExperiments(): ExperimentSuiteReport {
  const exp1 = runExperiment1();
  const exp2 = runExperiment2();
  const exp3 = runExperiment3();
  const exp4 = runExperiment4();
  const exp5 = runExperiment5();
  const exp6 = runExperiment6();
  const exp7 = runExperiment7();

  // EXP-01 Assertions
  exp1.verification = buildVerification([
    {
      name: 'zero_evidence_zero_capabilities',
      passed: exp1.outputs.candidateA.demonstratedCapabilitiesCount === 0,
      detail: `Cand A capabilities=${exp1.outputs.candidateA.demonstratedCapabilitiesCount} (expected 0)`,
    },
    {
      name: 'zero_evidence_zero_ccs',
      passed: exp1.outputs.candidateA.averageConfidenceScore === 0,
      detail: `Cand A mean CCS=${exp1.outputs.candidateA.averageConfidenceScore.toFixed(4)} (expected 0)`,
    },
    {
      name: 'evidenced_higher_readiness',
      passed: exp1.outputs.readinessDelta > 0 && exp1.outputs.candidateC.readinessScore > exp1.outputs.candidateA.readinessScore,
      detail: `ΔM=${exp1.outputs.readinessDelta.toFixed(4)} (expected > 0)`,
    },
  ]);

  // EXP-02 Assertions
  exp2.verification = buildVerification([
    {
      name: 'stronger_verifiability_input',
      passed: exp2.outputs.candidateCStrong.averageVerifiability > exp2.outputs.candidateBModerate.averageVerifiability,
      detail: `V_C=${exp2.outputs.candidateCStrong.averageVerifiability.toFixed(3)} > V_B=${exp2.outputs.candidateBModerate.averageVerifiability.toFixed(3)}`,
    },
    {
      name: 'positive_ccs_gain',
      passed: exp2.outputs.confidenceGainFromStrongEvidence > 0,
      detail: `ΔCCS=${exp2.outputs.confidenceGainFromStrongEvidence.toFixed(4)} (expected > 0)`,
    },
    {
      name: 'positive_readiness_gain',
      passed: exp2.outputs.readinessGainFromStrongEvidence > 0,
      detail: `ΔM=${exp2.outputs.readinessGainFromStrongEvidence.toFixed(4)} (expected > 0)`,
    },
  ]);

  // EXP-03 Assertions
  const taxonomyLambdas = getSkillDecayLambdaMap();
  const exp3LambdasMatch = Object.entries(exp3.outputs.lambdaValuesApplied).every(
    ([skillId, val]) => taxonomyLambdas[skillId] === undefined || Math.abs(taxonomyLambdas[skillId] - val) < 1e-12
  );
  exp3.verification = buildVerification([
    {
      name: 'per_skill_lambdas_match_taxonomy',
      passed: exp3LambdasMatch && Object.keys(exp3.outputs.lambdaValuesApplied).length >= 4,
      detail: `Applied λ keys: ${Object.keys(exp3.outputs.lambdaValuesApplied).join(', ')}`,
    },
    {
      name: 'decay_reduces_ccs_and_readiness',
      passed:
        exp3.outputs.averageConfidenceDepreciation > 0 &&
        exp3.outputs.readinessDepreciation > 0 &&
        exp3.outputs.candidateDStale.averageDecayMultiplier < exp3.outputs.candidateCRecent.averageDecayMultiplier,
      detail: `ΔCCS=${(-exp3.outputs.averageConfidenceDepreciation).toFixed(4)}, ΔM=${(-exp3.outputs.readinessDepreciation).toFixed(4)}`,
    },
    {
      name: 'recent_decay_computed_not_hardcoded_one',
      passed: exp3.outputs.candidateCRecent.averageDecayMultiplier < 1.0 && exp3.outputs.candidateCRecent.averageDecayMultiplier > 0.9,
      detail: `Cand C mean D(Δt)=${exp3.outputs.candidateCRecent.averageDecayMultiplier.toFixed(4)}`,
    },
  ]);

  // EXP-04 Assertions
  const sumCounts =
    exp4.outputs.fulfilledRequirements +
    exp4.outputs.partiallyEvidencedRequirements +
    exp4.outputs.unverifiedRequirements +
    exp4.outputs.missingRequirements;
  const reqDetails = exp4.outputs.detailedAnalysis.requirementDetails;
  const everyDemonstratedHasEvidenceIds = reqDetails
    .filter((r) => (r.candidateCapabilityScore ?? 0) > 0)
    .every((r) => r.linkedEvidenceIds.length > 0);
  exp4.verification = buildVerification([
    {
      name: 'status_counts_partition_total',
      passed: sumCounts === exp4.outputs.totalRequirements && exp4.outputs.totalRequirements === OPPORTUNITY_CLOUD_PLATFORM.requirements.length,
      detail: `${exp4.outputs.fulfilledRequirements}+${exp4.outputs.partiallyEvidencedRequirements}+${exp4.outputs.unverifiedRequirements}+${exp4.outputs.missingRequirements}=${sumCounts}`,
    },
    {
      name: 'exact_expected_classification_counts',
      passed:
        exp4.outputs.fulfilledRequirements === 2 &&
        exp4.outputs.partiallyEvidencedRequirements === 1 &&
        exp4.outputs.unverifiedRequirements === 1 &&
        exp4.outputs.missingRequirements === 0,
      detail: `fulfilled=${exp4.outputs.fulfilledRequirements}, partial=${exp4.outputs.partiallyEvidencedRequirements}, unverified=${exp4.outputs.unverifiedRequirements}, missing=${exp4.outputs.missingRequirements}`,
    },
    {
      name: 'evidenced_requirements_have_provenance_ids',
      passed: everyDemonstratedHasEvidenceIds,
      detail: `Provenance IDs populated for all demonstrated skills: ${everyDemonstratedHasEvidenceIds}`,
    },
  ]);

  // EXP-05 Assertions
  const ranked = exp5.outputs.rankedInterventions;
  const isDescending = ranked.every(
    (item, idx) => idx === 0 || ranked[idx - 1].marginalReadinessGain >= item.marginalReadinessGain
  );
  const decompositionMatches = ranked.every((item) => {
    const reconstructed =
      0.70 * item.verifiedScoreDelta +
      0.30 * item.potentialScoreDelta -
      0.20 * -item.riskScoreReduction;
    return Math.abs(reconstructed - item.marginalReadinessGain) < 1e-6;
  });
  exp5.verification = buildVerification([
    {
      name: 'ranked_descending_by_sis',
      passed: ranked.length >= 2 && isDescending,
      detail: `Count=${ranked.length}, descending=${isDescending}`,
    },
    {
      name: 'sis_decomposition_identity',
      passed: decompositionMatches,
      detail: `0.70·ΔVer + 0.30·ΔPot - 0.20·ΔRisk == SIS for all interventions: ${decompositionMatches}`,
    },
    {
      name: 'kubernetes_highest_leverage',
      passed: exp5.outputs.highestLeverageSkill === 'Kubernetes Orchestration' && exp5.outputs.highestLeverageGain > 0,
      detail: `Top='${exp5.outputs.highestLeverageSkill}', SIS=+${exp5.outputs.highestLeverageGain.toFixed(4)}`,
    },
  ]);

  // EXP-06 Assertions (including pre-calibration decay regression check!)
  const baseTwinC = buildCareerTwinFromCandidate(CANDIDATE_C_STRONG_EVIDENCE, {
    referenceTimestamp: EXPERIMENT_REFERENCE_TIMESTAMP,
    skillDecayLambdas: taxonomyLambdas,
  });
  const baseDist = baseTwinC.demonstratedCapabilities.find((c) => c.skillId === 'skill-distributed-systems')!;
  const simDist = exp6.outputs.simulationResult.simulatedCapabilities.find((c) => c.skillId === 'skill-distributed-systems')!;
  const expectedSimDist = projectCapabilityConfidenceDecay(baseDist, exp6.outputs.hypothesis.timeHorizonMonths / 12, {
    lambdaDecay: taxonomyLambdas['skill-distributed-systems'],
  });
  const simK8s = exp6.outputs.simulationResult.simulatedCapabilities.find((c) => c.skillId === 'skill-kubernetes')!;
  exp6.verification = buildVerification([
    {
      name: 'pre_calibration_decay_applied',
      passed:
        Math.abs(simDist.confidenceScore - expectedSimDist.confidenceAfter) < 1e-9 &&
        simDist.confidenceScore > baseDist.confidenceScore * Math.exp(-0.20 * 0.5) + 0.01,
      detail: `Dist Sys sim=${simDist.confidenceScore.toFixed(6)}, expected=${expectedSimDist.confidenceAfter.toFixed(6)}`,
    },
    {
      name: 'injected_skill_taxonomy_metadata',
      passed: simK8s?.category === 'DevOps & Infrastructure' && simK8s?.decayLambda === 0.30,
      detail: `category='${simK8s?.category}', λ=${simK8s?.decayLambda}`,
    },
    {
      name: 'positive_cloud_readiness_shift',
      passed: exp6.outputs.projectedReadiness > exp6.outputs.baselineReadiness && exp6.outputs.simulationResult.targetOpportunitiesEvaluated.length === 2,
      detail: `Cloud ΔM=+${exp6.outputs.readinessShift.toFixed(4)}, opps evaluated=${exp6.outputs.simulationResult.targetOpportunitiesEvaluated.length}`,
    },
  ]);

  // EXP-07 Assertions (including chronology check!)
  const snap1Ms = new Date(LONGITUDINAL_SNAPSHOT_1_TIMESTAMP).getTime();
  const snap1NoFutureEvidence = CANDIDATE_B_SNAPSHOT_2025.evidenceList.every(
    (ev) => new Date(ev.recordedAt).getTime() <= snap1Ms
  );
  exp7.verification = buildVerification([
    {
      name: 'snapshot_1_no_future_evidence',
      passed: snap1NoFutureEvidence,
      detail: `All Snapshot 1 evidence <= ${LONGITUDINAL_SNAPSHOT_1_TIMESTAMP}: ${snap1NoFutureEvidence}`,
    },
    {
      name: 'one_year_span_and_positive_growth',
      passed:
        Math.abs(exp7.outputs.timeSpanDays - 365) < 1 &&
        exp7.outputs.readinessDelta > 0 &&
        exp7.outputs.resolvedGaps.length > 0,
      detail: `days=${exp7.outputs.timeSpanDays}, ΔM=+${exp7.outputs.readinessDelta.toFixed(4)}, resolved=${exp7.outputs.resolvedGaps.length}`,
    },
    {
      name: 'snapshot_1_matches_exp2_candidate_b',
      passed: Math.abs(exp7.outputs.averageConfidenceBefore - exp2.outputs.candidateBModerate.averageConfidence) < 1e-9,
      detail: `Snap 1 CCS=${exp7.outputs.averageConfidenceBefore.toFixed(6)}, EXP-02 Cand B CCS=${exp2.outputs.candidateBModerate.averageConfidence.toFixed(6)}`,
    },
  ]);

  const allExps = [exp1, exp2, exp3, exp4, exp5, exp6, exp7];
  const passedCount = allExps.filter((e) => e.verification?.passed === true).length;
  const failedCount = allExps.length - passedCount;

  return {
    timestamp: new Date().toISOString(),
    suiteName: 'CareerTwin AI — IEEE Benchmark Experiment Suite',
    totalExperiments: allExps.length,
    passedCount,
    failedCount,
    allPassed: failedCount === 0,
    experiments: {
      experiment1: exp1,
      experiment2: exp2,
      experiment3: exp3,
      experiment4: exp4,
      experiment5: exp5,
      experiment6: exp6,
      experiment7: exp7,
    },
  };
}
