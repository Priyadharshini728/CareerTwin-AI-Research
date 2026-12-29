/**
 * CareerTwin AI — Experiment 4: Skill-Gap Analysis for Target Opportunity
 *
 * Research Hypothesis:
 * The skill-gap operator G(T, O) = { k ∈ Req(O) | σ_T(k) < θ_O(k) } rigorously partitions
 * target role requirements into fulfilled competencies, partially evidenced skills,
 * unverified declarations, and missing requirements, identifying exact quantitative deficits.
 */

import { buildCareerTwinFromCandidate } from '../builder';
import { analyzeSkillGaps } from '@/lib/twin/gaps';
import {
  CANDIDATE_C_STRONG_EVIDENCE,
  EXPERIMENT_REFERENCE_TIMESTAMP,
} from '../fixtures/candidates';
import { OPPORTUNITY_CLOUD_PLATFORM } from '../fixtures/opportunities';
import { toTargetOpportunity } from '@/types/research';
import type { BaseExperimentResult, Exp4SkillGapOutput } from './types';

export function runExperiment4(): BaseExperimentResult<any, Exp4SkillGapOutput> {
  const targetOpp = toTargetOpportunity(OPPORTUNITY_CLOUD_PLATFORM);

  const twinC = buildCareerTwinFromCandidate(CANDIDATE_C_STRONG_EVIDENCE, {
    referenceTimestamp: EXPERIMENT_REFERENCE_TIMESTAMP,
  });

  const analysis = analyzeSkillGaps(twinC, targetOpp);

  const outputs: Exp4SkillGapOutput = {
    targetOpportunityId: targetOpp.id,
    targetOpportunityTitle: targetOpp.title,
    candidateId: twinC.id,
    totalRequirements: analysis.totalRequirementsCount,
    fulfilledRequirements: analysis.fulfilledCount,
    partiallyEvidencedRequirements: analysis.partiallyEvidencedCount,
    unverifiedRequirements: analysis.unverifiedCount,
    missingRequirements: analysis.missingCount,
    averageGapMagnitude: analysis.overallGapMagnitude,
    detailedAnalysis: analysis,
  };

  const byStatus = (status: string) =>
    analysis.requirementDetails
      .filter((r) => r.status === status)
      .map((r) => r.skillName);

  const fulfilledNames = byStatus('fulfilled');
  const partialNames = byStatus('partially_evidenced');
  const unverifiedNames = byStatus('unverified');
  const missingNames = byStatus('missing');

  const formatList = (names: string[]) => (names.length > 0 ? names.join(', ') : 'None');

  return {
    experimentId: 'EXP-04-SKILL-GAP-ANALYSIS',
    experimentNumber: 4,
    title: 'Explainable Skill-Gap Analysis for Cloud Platform Role',
    hypothesis:
      'G(T, O) rigorously maps candidate capability scores σ_T(k) against required thresholds θ_O(k), partitioning requirements into fulfilled, partially evidenced, unverified, and missing competencies.',
    scenarioDescription:
      'Candidate C evaluated against Cloud Platform Engineer (requires Kubernetes ≥ 0.75, Docker ≥ 0.70, Distributed Systems ≥ 0.70, Python ≥ 0.60).',
    inputs: {
      candidateId: CANDIDATE_C_STRONG_EVIDENCE.id,
      targetOpportunityId: targetOpp.id,
      requirementsCount: targetOpp.requirements.length,
    },
    outputs,
    mathematicalValidationSummary: `Of ${analysis.totalRequirementsCount} requirements, ${analysis.fulfilledCount} fulfilled (${formatList(fulfilledNames)}), ${analysis.partiallyEvidencedCount} partially evidenced (${formatList(partialNames)}), ${analysis.unverifiedCount} unverified (${formatList(unverifiedNames)}), and ${analysis.missingCount} missing (${formatList(missingNames)}), yielding average gap magnitude = ${analysis.overallGapMagnitude.toFixed(3)}.`,
    executedAt: new Date().toISOString(),
  };
}
