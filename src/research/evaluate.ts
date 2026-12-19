/**
 * CareerTwin AI — Research Evaluation & Machine-Readable Table Generator
 *
 * Compiles experimental findings into publication-ready evaluation tables and
 * clean structured datasets for figure rendering and paper typesetting.
 *
 * Output:
 *   - research/results/evaluation_tables.json
 *   - research/results/figure_data.json
 */

import fs from 'fs';
import path from 'path';
import { runAllExperiments, type ExperimentSuiteReport } from './experiments';
import { calculateBaselineMatch, type BaselineMatchResult } from './baseline';
import { buildCareerTwinFromCandidate } from './builder';
import { calculateCareerReadiness } from '@/lib/twin/matching';
import {
  CANDIDATE_A_DECLARED_ONLY,
  CANDIDATE_B_MODERATE_EVIDENCE,
  CANDIDATE_C_STRONG_EVIDENCE,
  CANDIDATE_D_STALE_EVIDENCE,
  EXPERIMENT_REFERENCE_TIMESTAMP,
} from './fixtures/candidates';
import {
  OPPORTUNITY_SENIOR_BACKEND,
  OPPORTUNITY_CLOUD_PLATFORM,
  OPPORTUNITY_DATA_SYSTEMS,
} from './fixtures/opportunities';
import { getSkillDecayLambdaMap } from './fixtures/skills';
import { toTargetOpportunity } from '@/types/research';

export interface BaselineVsProposedRow {
  candidateId: string;
  candidateLabel: string;
  opportunityId: string;
  opportunityTitle: string;
  declaredSkillCount: number;
  evidencedSkillCount: number;
  meanCCS: number;
  unverifiedRisk: number;
  baselineMatchScore: number;
  proposedReadinessScore: number;
  scoreDifference: number; // Proposed - Baseline
  scientificNote: string;
}

export interface EvaluationTablesReport {
  generatedAt: string;
  metadata: {
    datasetType: 'Controlled Synthetic Fixture Benchmark';
    mathematicalEngine: 'Path 1 Strict Deterministic Formulations';
    evaluationPurpose: 'Sensitivity Analysis & Model Verification for IEEE Submission';
  };
  tables: {
    tableA_declaredVsEvidenced: Array<{
      candidate: string;
      declaredSkillsCount: number;
      evidenceArtifactsCount: number;
      demonstratedCapabilitiesCount: number;
      meanCCS: number;
      readinessScore: number;
      unverifiedRisk: number;
      readinessDeltaVsDeclaredOnly: number;
    }>;
    tableB_evidenceQuality: Array<{
      candidate: string;
      evidenceTier: string;
      meanVerifiability: number;
      meanRelevance: number;
      meanCCS: number;
      readinessScore: number;
      qualityGainCCS: number;
      qualityGainReadiness: number;
    }>;
    tableC_temporalDecay: Array<{
      candidate: string;
      evidenceAgeYears: number;
      decayLambda: number;
      theoreticalDecayMultiplier: number;
      meanCCS: number;
      readinessScore: number;
      confidenceDepreciation: number;
      readinessDepreciation: number;
    }>;
    tableD_skillGaps: Array<{
      requirementId: string;
      skillName: string;
      requiredThreshold: number;
      weight: number;
      candidateCapabilityScore: number;
      gapMagnitude: number;
      status: string;
      explanation: string;
    }>;
    tableE_skillImpactRanking: Array<{
      rank: number;
      skillId: string;
      skillName: string;
      baselineReadiness: number;
      projectedReadiness: number;
      marginalReadinessGain_SIS: number;
      verifiedScoreDelta: number;
      riskScoreReduction: number;
      recommendedEvidenceType: string;
    }>;
    tableF_counterfactualSimulation: Array<{
      targetOpportunityId: string;
      opportunityTitle: string;
      simulatedIntervention: string;
      timeHorizonMonths: number;
      baselineReadiness: number;
      projectedReadiness: number;
      readinessShiftDelta: number;
      temporalDecayFactorApplied: number;
    }>;
    tableG_longitudinalEvolution: Array<{
      snapshotName: string;
      timestamp: string;
      timeSpanDays: number;
      capabilitiesCount: number;
      meanCCS: number;
      readinessScore: number;
      resolvedGapsCount: number;
      cumulativeReadinessGain: number;
    }>;
    tableH_baselineVsProposed: BaselineVsProposedRow[];
  };
}

export interface FigureDatasets {
  metadata: {
    generatedAt: string;
    description: 'Clean datasets derived directly from mathematical model execution for figure plotting.';
  };
  figures: {
    fig1_evidenceQualityVsCCS: {
      x_label: 'Mean Evidence Verifiability V(e)';
      y_label: 'Capability Confidence Score (CCS)';
      series: Array<{ candidate: string; verifiability: number; ccs: number }>;
    };
    fig2_evidenceAgeVsCCS: {
      x_label: 'Elapsed Evidence Age Δt (Years)';
      y_label: 'Mean Capability Confidence Score';
      lambdas: Record<string, number>;
      series: Array<{ candidate: string; ageYears: number; meanCCS: number; decayMultiplier: number }>;
    };
    fig3_baselineVsProposedReadiness: {
      x_label: 'Candidate Profile';
      y_label: 'Readiness / Match Score';
      series: Array<{
        candidate: string;
        baselineKeywordMatch: number;
        proposedEvidenceReadiness: number;
      }>;
    };
    fig4_skillImpactRanking: {
      x_label: 'Skill Intervention';
      y_label: 'Marginal Readiness Gain (SIS)';
      series: Array<{ skillName: string; sis: number; projectedReadiness: number }>;
    };
    fig5_counterfactualComparison: {
      x_label: 'Target Opportunity';
      y_label: 'Career Readiness M(T, O)';
      series: Array<{
        opportunityId: string;
        opportunityTitle: string;
        baselineReadiness: number;
        projectedReadiness: number;
        difference: number;
      }>;
    };
    fig6_longitudinalTrajectory: {
      x_label: 'Timeline';
      y_label: 'Readiness Score';
      series: Array<{ stage: string; timestamp: string; readiness: number; meanCCS: number }>;
    };
    fig7_evidenceQualityVsReadiness: {
      x_label: 'Candidate Condition';
      y_label: 'Career Readiness M(T, O)';
      series: Array<{ condition: string; readiness: number }>;
    };
  };
}

/**
 * Executes evaluation and generates evaluation_tables.json and figure_data.json
 */
export function generateEvaluationArtifacts(): {
  tables: EvaluationTablesReport;
  figures: FigureDatasets;
} {
  const expReport: ExperimentSuiteReport = runAllExperiments();
  const { experiments } = expReport;

  const targetBackend = toTargetOpportunity(OPPORTUNITY_SENIOR_BACKEND);
  const targetCloud = toTargetOpportunity(OPPORTUNITY_CLOUD_PLATFORM);
  const targetData = toTargetOpportunity(OPPORTUNITY_DATA_SYSTEMS);

  const candidates = [
    { cand: CANDIDATE_A_DECLARED_ONLY, label: 'Candidate A (Declared Only)' },
    { cand: CANDIDATE_B_MODERATE_EVIDENCE, label: 'Candidate B (Moderate Evidence)' },
    { cand: CANDIDATE_C_STRONG_EVIDENCE, label: 'Candidate C (Strong Evidence)' },
    { cand: CANDIDATE_D_STALE_EVIDENCE, label: 'Candidate D (Stale Evidence 5yr)' },
  ];

  const opportunities = [
    { opp: targetBackend, title: OPPORTUNITY_SENIOR_BACKEND.title },
    { opp: targetCloud, title: OPPORTUNITY_CLOUD_PLATFORM.title },
    { opp: targetData, title: OPPORTUNITY_DATA_SYSTEMS.title },
  ];

  // Table H: Baseline vs Proposed Matrix
  const tableH: BaselineVsProposedRow[] = [];

  for (const { cand, label } of candidates) {
    const twin = buildCareerTwinFromCandidate(cand, {
      referenceTimestamp: EXPERIMENT_REFERENCE_TIMESTAMP,
    });

    const meanCCS =
      twin.demonstratedCapabilities.length > 0
        ? twin.demonstratedCapabilities.reduce((s, c) => s + c.confidenceScore, 0) /
          twin.demonstratedCapabilities.length
        : 0;

    for (const { opp, title } of opportunities) {
      const baseResult = calculateBaselineMatch(cand, opp);
      const propResult = calculateCareerReadiness(twin, opp, {
        evaluatedAt: EXPERIMENT_REFERENCE_TIMESTAMP,
      });

      const diff = propResult.overallMatchScore - baseResult.baselineMatchScore;

      let note = '';
      if (cand.id === CANDIDATE_A_DECLARED_ONLY.id) {
        note = 'Baseline over-rates ungrounded claims (100% keyword match); Proposed detects 0 evidence and applies unverified risk penalty.';
      } else if (cand.id === CANDIDATE_D_STALE_EVIDENCE.id) {
        const dDecay = experiments.experiment3.outputs.candidateDStale.averageDecayMultiplier;
        note = `Baseline ignores 5-year staleness; Proposed applies per-skill temporal decay (mean D(Δt)=${dDecay.toFixed(3)}).`;
      } else if (cand.id === CANDIDATE_B_MODERATE_EVIDENCE.id) {
        note = 'Baseline grants full match; Proposed requires threshold mastery, identifying partial evidence.';
      } else {
        note = 'Proposed reflects verified artifact-grounded competence.';
      }

      tableH.push({
        candidateId: cand.id,
        candidateLabel: label,
        opportunityId: opp.id,
        opportunityTitle: title,
        declaredSkillCount: cand.declaredSkills.length,
        evidencedSkillCount: twin.demonstratedCapabilities.length,
        meanCCS,
        unverifiedRisk: propResult.unverifiedRiskScore,
        baselineMatchScore: baseResult.baselineMatchScore,
        proposedReadinessScore: propResult.overallMatchScore,
        scoreDifference: diff,
        scientificNote: note,
      });
    }
  }

  // Table A: Declared vs Evidenced
  const e1 = experiments.experiment1.outputs;
  const twinA = buildCareerTwinFromCandidate(CANDIDATE_A_DECLARED_ONLY, {
    referenceTimestamp: EXPERIMENT_REFERENCE_TIMESTAMP,
  });
  const twinC = buildCareerTwinFromCandidate(CANDIDATE_C_STRONG_EVIDENCE, {
    referenceTimestamp: EXPERIMENT_REFERENCE_TIMESTAMP,
  });
  const readA = calculateCareerReadiness(twinA, targetBackend, {
    evaluatedAt: EXPERIMENT_REFERENCE_TIMESTAMP,
  });
  const readC = calculateCareerReadiness(twinC, targetBackend, {
    evaluatedAt: EXPERIMENT_REFERENCE_TIMESTAMP,
  });

  const tableA = [
    {
      candidate: 'Candidate A (Declared Only)',
      declaredSkillsCount: e1.declaredSkillsCount,
      evidenceArtifactsCount: 0,
      demonstratedCapabilitiesCount: e1.candidateA.demonstratedCapabilitiesCount,
      meanCCS: e1.candidateA.averageConfidenceScore,
      readinessScore: e1.candidateA.readinessScore,
      unverifiedRisk: readA.unverifiedRiskScore,
      readinessDeltaVsDeclaredOnly: 0.0,
    },
    {
      candidate: 'Candidate C (Strong Evidence)',
      declaredSkillsCount: e1.declaredSkillsCount,
      evidenceArtifactsCount: CANDIDATE_C_STRONG_EVIDENCE.evidenceList.length,
      demonstratedCapabilitiesCount: e1.candidateC.demonstratedCapabilitiesCount,
      meanCCS: e1.candidateC.averageConfidenceScore,
      readinessScore: e1.candidateC.readinessScore,
      unverifiedRisk: readC.unverifiedRiskScore,
      readinessDeltaVsDeclaredOnly: e1.readinessDelta,
    },
  ];

  // Table B: Evidence Quality (all metrics dynamically computed from fixtures)
  const e2 = experiments.experiment2.outputs;
  const meanRelB =
    CANDIDATE_B_MODERATE_EVIDENCE.evidenceList.reduce((s, e) => s + e.relevanceScore, 0) /
    CANDIDATE_B_MODERATE_EVIDENCE.evidenceList.length;
  const meanRelC =
    CANDIDATE_C_STRONG_EVIDENCE.evidenceList.reduce((s, e) => s + e.relevanceScore, 0) /
    CANDIDATE_C_STRONG_EVIDENCE.evidenceList.length;

  const tableB = [
    {
      candidate: 'Candidate B (Moderate Evidence)',
      evidenceTier: 'Course Capstone & Introductory PRs',
      meanVerifiability: e2.candidateBModerate.averageVerifiability,
      meanRelevance: meanRelB,
      meanCCS: e2.candidateBModerate.averageConfidence,
      readinessScore: e2.candidateBModerate.readinessScore,
      qualityGainCCS: 0.0,
      qualityGainReadiness: 0.0,
    },
    {
      candidate: 'Candidate C (Strong Evidence)',
      evidenceTier: 'Production Repositories, Hardened PRs & Benchmarks',
      meanVerifiability: e2.candidateCStrong.averageVerifiability,
      meanRelevance: meanRelC,
      meanCCS: e2.candidateCStrong.averageConfidence,
      readinessScore: e2.candidateCStrong.readinessScore,
      qualityGainCCS: e2.confidenceGainFromStrongEvidence,
      qualityGainReadiness: e2.readinessGainFromStrongEvidence,
    },
  ];

  // Table C: Temporal Decay
  const e3 = experiments.experiment3.outputs;
  const e3LambdaValues = Object.values(e3.lambdaValuesApplied);
  const e3MeanLambda =
    e3LambdaValues.length > 0
      ? e3LambdaValues.reduce((s, v) => s + v, 0) / e3LambdaValues.length
      : 0.2;
  const e3RecentAge =
    (experiments.experiment3.inputs as { recentElapsedYears?: number }).recentElapsedYears ?? 0.0849;
  const tableC = [
    {
      candidate: 'Candidate C (Recent Evidence)',
      evidenceAgeYears: e3RecentAge,
      decayLambda: e3MeanLambda,
      theoreticalDecayMultiplier: e3.candidateCRecent.averageDecayMultiplier,
      meanCCS: e3.candidateCRecent.averageConfidence,
      readinessScore: e3.candidateCRecent.readinessScore,
      confidenceDepreciation: 0.0,
      readinessDepreciation: 0.0,
    },
    {
      candidate: 'Candidate D (Stale Evidence 5yr)',
      evidenceAgeYears: e3.elapsedYears,
      decayLambda: e3MeanLambda,
      theoreticalDecayMultiplier: e3.candidateDStale.averageDecayMultiplier,
      meanCCS: e3.candidateDStale.averageConfidence,
      readinessScore: e3.candidateDStale.readinessScore,
      confidenceDepreciation: e3.averageConfidenceDepreciation,
      readinessDepreciation: e3.readinessDepreciation,
    },
  ];

  // Table D: Skill Gaps (uses actual requirement threshold and weight from fixture)
  const e4 = experiments.experiment4.outputs.detailedAnalysis;
  const cloudReqById = new Map(
    OPPORTUNITY_CLOUD_PLATFORM.requirements.map((r) => [r.id, r])
  );
  const tableD = e4.requirementDetails.map((req) => {
    const gapItem = e4.gapItems.find((g) => g.skillName === req.skillName);
    const fixtureReq = cloudReqById.get(req.requirementId);
    return {
      requirementId: req.requirementId,
      skillName: req.skillName,
      requiredThreshold: fixtureReq?.requiredThreshold ?? gapItem?.requiredCapabilityThreshold ?? 0,
      weight: fixtureReq?.weight ?? 1.0,
      candidateCapabilityScore: req.candidateCapabilityScore ?? 0,
      gapMagnitude: gapItem ? gapItem.gapMagnitude : 0,
      status: req.status,
      explanation: req.explanation,
    };
  });

  // Table E: Skill Impact Ranking
  const e5 = experiments.experiment5.outputs;
  const tableE = e5.rankedInterventions.map((item, idx) => ({
    rank: idx + 1,
    skillId: item.skillId,
    skillName: item.skillName,
    baselineReadiness: item.baselineReadinessScore,
    projectedReadiness: item.projectedReadinessScore,
    marginalReadinessGain_SIS: item.marginalReadinessGain,
    verifiedScoreDelta: item.verifiedScoreDelta,
    riskScoreReduction: item.riskScoreReduction,
    recommendedEvidenceType: item.recommendedEvidenceType,
  }));

  // Table F: Counterfactual Simulation (includes ALL evaluated target opportunities)
  const e6 = experiments.experiment6.outputs;
  const oppTitleById = new Map(opportunities.map((o) => [o.opp.id, o.title]));
  const e6NonTargetCaps = e6.simulationResult.simulatedCapabilities.filter(
    (c) => c.skillId !== e6.hypothesis.skillId && c.decayLambda !== undefined
  );
  const e6MeanDecayMultiplier =
    e6NonTargetCaps.length > 0
      ? e6NonTargetCaps.reduce(
          (s, c) => s + Math.exp(-(c.decayLambda ?? 0.2) * (e6.hypothesis.timeHorizonMonths / 12)),
          0
        ) / e6NonTargetCaps.length
      : Math.exp(-0.2 * (e6.hypothesis.timeHorizonMonths / 12));
  const tableF = e6.simulationResult.targetOpportunitiesEvaluated.map((oppEval) => ({
    targetOpportunityId: oppEval.opportunityId,
    opportunityTitle: oppTitleById.get(oppEval.opportunityId) ?? oppEval.opportunityId,
    simulatedIntervention: `${e6.hypothesis.skillName} (${e6.hypothesis.projectedProficiency})`,
    timeHorizonMonths: e6.hypothesis.timeHorizonMonths,
    baselineReadiness: oppEval.baselineScore,
    projectedReadiness: oppEval.projectedScore,
    readinessShiftDelta: oppEval.difference,
    temporalDecayFactorApplied: e6MeanDecayMultiplier,
  }));

  // Table G: Longitudinal Evolution
  const e7 = experiments.experiment7.outputs;
  const tableG = [
    {
      snapshotName: 'Snapshot 1 (Baseline - Student Capstone)',
      timestamp: e7.baselineSnapshotTimestamp,
      timeSpanDays: 0,
      capabilitiesCount: e7.capabilitiesCountBefore,
      meanCCS: e7.averageConfidenceBefore,
      readinessScore: e7.readinessBefore,
      resolvedGapsCount: 0,
      cumulativeReadinessGain: 0.0,
    },
    {
      snapshotName: 'Snapshot 2 (12-Month Post-Ingestion Update)',
      timestamp: e7.updatedSnapshotTimestamp,
      timeSpanDays: e7.timeSpanDays,
      capabilitiesCount: e7.capabilitiesCountAfter,
      meanCCS: e7.averageConfidenceAfter,
      readinessScore: e7.readinessAfter,
      resolvedGapsCount: e7.resolvedGaps.length,
      cumulativeReadinessGain: e7.readinessDelta,
    },
  ];

  const tables: EvaluationTablesReport = {
    generatedAt: new Date().toISOString(),
    metadata: {
      datasetType: 'Controlled Synthetic Fixture Benchmark',
      mathematicalEngine: 'Path 1 Strict Deterministic Formulations',
      evaluationPurpose: 'Sensitivity Analysis & Model Verification for IEEE Submission',
    },
    tables: {
      tableA_declaredVsEvidenced: tableA,
      tableB_evidenceQuality: tableB,
      tableC_temporalDecay: tableC,
      tableD_skillGaps: tableD,
      tableE_skillImpactRanking: tableE,
      tableF_counterfactualSimulation: tableF,
      tableG_longitudinalEvolution: tableG,
      tableH_baselineVsProposed: tableH,
    },
  };

  // Prepare Figure Datasets
  const backendRowA = tableH.find(
    (r) => r.candidateId === CANDIDATE_A_DECLARED_ONLY.id && r.opportunityId === targetBackend.id
  )!;
  const backendRowB = tableH.find(
    (r) => r.candidateId === CANDIDATE_B_MODERATE_EVIDENCE.id && r.opportunityId === targetBackend.id
  )!;
  const backendRowC = tableH.find(
    (r) => r.candidateId === CANDIDATE_C_STRONG_EVIDENCE.id && r.opportunityId === targetBackend.id
  )!;
  const backendRowD = tableH.find(
    (r) => r.candidateId === CANDIDATE_D_STALE_EVIDENCE.id && r.opportunityId === targetBackend.id
  )!;

  const figures: FigureDatasets = {
    metadata: {
      generatedAt: new Date().toISOString(),
      description: 'Clean datasets derived directly from mathematical model execution for figure plotting.',
    },
    figures: {
      fig1_evidenceQualityVsCCS: {
        x_label: 'Mean Evidence Verifiability V(e)',
        y_label: 'Capability Confidence Score (CCS)',
        series: [
          { candidate: 'Candidate A', verifiability: 0.0, ccs: e1.candidateA.averageConfidenceScore },
          { candidate: 'Candidate B', verifiability: e2.candidateBModerate.averageVerifiability, ccs: e2.candidateBModerate.averageConfidence },
          { candidate: 'Candidate C', verifiability: e2.candidateCStrong.averageVerifiability, ccs: e2.candidateCStrong.averageConfidence },
        ],
      },
      fig2_evidenceAgeVsCCS: {
        x_label: 'Elapsed Evidence Age Δt (Years)',
        y_label: 'Mean Capability Confidence Score',
        lambdas: e3.lambdaValuesApplied,
        series: [
          {
            candidate: 'Candidate C (Recent)',
            ageYears: e3RecentAge,
            meanCCS: e3.candidateCRecent.averageConfidence,
            decayMultiplier: e3.candidateCRecent.averageDecayMultiplier,
          },
          {
            candidate: 'Candidate D (Stale 5yr)',
            ageYears: e3.elapsedYears,
            meanCCS: e3.candidateDStale.averageConfidence,
            decayMultiplier: e3.candidateDStale.averageDecayMultiplier,
          },
        ],
      },
      fig3_baselineVsProposedReadiness: {
        x_label: 'Candidate Profile',
        y_label: 'Readiness / Match Score',
        series: [
          {
            candidate: 'Candidate A (Declared)',
            baselineKeywordMatch: backendRowA.baselineMatchScore,
            proposedEvidenceReadiness: backendRowA.proposedReadinessScore,
          },
          {
            candidate: 'Candidate B (Moderate)',
            baselineKeywordMatch: backendRowB.baselineMatchScore,
            proposedEvidenceReadiness: backendRowB.proposedReadinessScore,
          },
          {
            candidate: 'Candidate C (Strong)',
            baselineKeywordMatch: backendRowC.baselineMatchScore,
            proposedEvidenceReadiness: backendRowC.proposedReadinessScore,
          },
          {
            candidate: 'Candidate D (Stale 5yr)',
            baselineKeywordMatch: backendRowD.baselineMatchScore,
            proposedEvidenceReadiness: backendRowD.proposedReadinessScore,
          },
        ],
      },
      fig4_skillImpactRanking: {
        x_label: 'Skill Intervention',
        y_label: 'Marginal Readiness Gain (SIS)',
        series: e5.rankedInterventions.map((item) => ({
          skillName: item.skillName,
          sis: item.marginalReadinessGain,
          projectedReadiness: item.projectedReadinessScore,
        })),
      },
      fig5_counterfactualComparison: {
        x_label: 'Target Opportunity',
        y_label: 'Career Readiness M(T, O)',
        series: e6.simulationResult.targetOpportunitiesEvaluated.map((oppEval) => ({
          opportunityId: oppEval.opportunityId,
          opportunityTitle: oppTitleById.get(oppEval.opportunityId) ?? oppEval.opportunityId,
          baselineReadiness: oppEval.baselineScore,
          projectedReadiness: oppEval.projectedScore,
          difference: oppEval.difference,
        })),
      },
      fig6_longitudinalTrajectory: {
        x_label: 'Timeline',
        y_label: 'Readiness Score',
        series: [
          {
            stage: 'Snapshot 1 (Year 0)',
            timestamp: e7.baselineSnapshotTimestamp,
            readiness: e7.readinessBefore,
            meanCCS: e7.averageConfidenceBefore,
          },
          {
            stage: 'Snapshot 2 (Year 1)',
            timestamp: e7.updatedSnapshotTimestamp,
            readiness: e7.readinessAfter,
            meanCCS: e7.averageConfidenceAfter,
          },
        ],
      },
      fig7_evidenceQualityVsReadiness: {
        x_label: 'Candidate Condition',
        y_label: 'Career Readiness M(T, O)',
        series: [
          { condition: 'Declared Only (A)', readiness: backendRowA.proposedReadinessScore },
          { condition: 'Moderate Evidence (B)', readiness: backendRowB.proposedReadinessScore },
          { condition: 'Strong Evidence (C)', readiness: backendRowC.proposedReadinessScore },
          { condition: 'Stale 5yr (D)', readiness: backendRowD.proposedReadinessScore },
        ],
      },
    },
  };

  // Write evaluation tables and figure data to disk
  const resultsDir = path.resolve(import.meta.dirname, '../../research/results');
  if (!fs.existsSync(resultsDir)) {
    fs.mkdirSync(resultsDir, { recursive: true });
  }

  fs.writeFileSync(
    path.join(resultsDir, 'evaluation_tables.json'),
    JSON.stringify(tables, null, 2),
    'utf-8'
  );

  fs.writeFileSync(
    path.join(resultsDir, 'figure_data.json'),
    JSON.stringify(figures, null, 2),
    'utf-8'
  );

  return { tables, figures };
}

// Auto-run when executed directly via tsx
if (process.argv[1]?.endsWith('evaluate.ts')) {
  console.log('Generating research evaluation tables and figure data...');
  const { tables, figures } = generateEvaluationArtifacts();
  console.log(`Generated ${Object.keys(tables.tables).length} evaluation tables in research/results/evaluation_tables.json`);
  console.log(`Generated ${Object.keys(figures.figures).length} figure datasets in research/results/figure_data.json`);
}
