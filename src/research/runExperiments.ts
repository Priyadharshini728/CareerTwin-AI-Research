/**
 * CareerTwin AI — Deterministic Experiment Runner
 *
 * Executes the complete suite of 7 research experiments, verifies mathematical integrity,
 * outputs a clean console summary, and writes structured JSON results to disk.
 *
 * Usage:
 *   npm run research:experiments
 */

import fs from 'fs';
import path from 'path';
import { runAllExperiments } from './experiments';
import { generateEvaluationArtifacts } from './evaluate';

function formatNumber(val: number, decimals: number = 3): string {
  return val.toFixed(decimals);
}

function run(): void {
  console.log('='.repeat(80));
  console.log('   CareerTwin AI — IEEE Conference Paper Experiment Runner');
  console.log('   Research Prototype Benchmark Suite (Deterministic Offline Execution)');
  console.log('='.repeat(80));
  console.log(`Execution Timestamp: ${new Date().toISOString()}`);
  console.log('-'.repeat(80));

  const startTime = Date.now();
  const report = runAllExperiments();
  const durationMs = Date.now() - startTime;

  const { experiments } = report;

  const allExps = Object.values(experiments);
  const statusTag = (passed?: boolean) => (passed ? '[PASS]' : '[FAIL]');

  // Experiment 1
  console.log(`\n[EXP-01] ${statusTag(experiments.experiment1.verification?.passed)} ${experiments.experiment1.title}`);
  console.log(`  Hypothesis: ${experiments.experiment1.hypothesis}`);
  console.log(`  Candidate A (Declared only):  Capabilities=${experiments.experiment1.outputs.candidateA.demonstratedCapabilitiesCount}, Mean CCS=${formatNumber(experiments.experiment1.outputs.candidateA.averageConfidenceScore)}, Readiness M=${formatNumber(experiments.experiment1.outputs.candidateA.readinessScore)}`);
  console.log(`  Candidate C (Evidenced):      Capabilities=${experiments.experiment1.outputs.candidateC.demonstratedCapabilitiesCount}, Mean CCS=${formatNumber(experiments.experiment1.outputs.candidateC.averageConfidenceScore)}, Readiness M=${formatNumber(experiments.experiment1.outputs.candidateC.readinessScore)}`);
  console.log(`  Outcome: Readiness Gain ΔM = +${formatNumber(experiments.experiment1.outputs.readinessDelta)}`);

  // Experiment 2
  console.log(`\n[EXP-02] ${statusTag(experiments.experiment2.verification?.passed)} ${experiments.experiment2.title}`);
  console.log(`  Candidate B (Moderate evidence, mean V=${formatNumber(experiments.experiment2.outputs.candidateBModerate.averageVerifiability, 2)}): Mean CCS=${formatNumber(experiments.experiment2.outputs.candidateBModerate.averageConfidence)}, Readiness M=${formatNumber(experiments.experiment2.outputs.candidateBModerate.readinessScore)}`);
  console.log(`  Candidate C (Strong evidence, mean V=${formatNumber(experiments.experiment2.outputs.candidateCStrong.averageVerifiability, 2)}):   Mean CCS=${formatNumber(experiments.experiment2.outputs.candidateCStrong.averageConfidence)}, Readiness M=${formatNumber(experiments.experiment2.outputs.candidateCStrong.readinessScore)}`);
  console.log(`  Outcome: Quality Gain ΔCCS = +${formatNumber(experiments.experiment2.outputs.confidenceGainFromStrongEvidence)}, Readiness Gain ΔM = +${formatNumber(experiments.experiment2.outputs.readinessGainFromStrongEvidence)}`);

  // Experiment 3
  console.log(`\n[EXP-03] ${statusTag(experiments.experiment3.verification?.passed)} ${experiments.experiment3.title}`);
  console.log(`  Candidate C (Recent 1mo): Mean D=${formatNumber(experiments.experiment3.outputs.candidateCRecent.averageDecayMultiplier, 4)}, Mean CCS=${formatNumber(experiments.experiment3.outputs.candidateCRecent.averageConfidence)}, Readiness M=${formatNumber(experiments.experiment3.outputs.candidateCRecent.readinessScore)}`);
  console.log(`  Candidate D (Stale 5yr):  Mean D=${formatNumber(experiments.experiment3.outputs.candidateDStale.averageDecayMultiplier, 4)}, Mean CCS=${formatNumber(experiments.experiment3.outputs.candidateDStale.averageConfidence)}, Readiness M=${formatNumber(experiments.experiment3.outputs.candidateDStale.readinessScore)}`);
  console.log(`  Outcome: Depreciation ΔCCS = -${formatNumber(experiments.experiment3.outputs.averageConfidenceDepreciation)}, Readiness Loss ΔM = -${formatNumber(experiments.experiment3.outputs.readinessDepreciation)}`);

  // Experiment 4
  console.log(`\n[EXP-04] ${statusTag(experiments.experiment4.verification?.passed)} ${experiments.experiment4.title}`);
  console.log(`  Role: ${experiments.experiment4.outputs.targetOpportunityTitle} (${experiments.experiment4.outputs.totalRequirements} requirements)`);
  console.log(`  Fulfilled: ${experiments.experiment4.outputs.fulfilledRequirements}, Partially Evidenced: ${experiments.experiment4.outputs.partiallyEvidencedRequirements}, Unverified: ${experiments.experiment4.outputs.unverifiedRequirements}, Missing: ${experiments.experiment4.outputs.missingRequirements}`);
  console.log(`  Outcome: Average Gap Magnitude = ${formatNumber(experiments.experiment4.outputs.averageGapMagnitude)}`);

  // Experiment 5
  console.log(`\n[EXP-05] ${statusTag(experiments.experiment5.verification?.passed)} ${experiments.experiment5.title}`);
  console.log(`  Baseline Readiness M = ${formatNumber(experiments.experiment5.outputs.baselineReadinessScore)}`);
  console.log(`  Ranked Interventions:`);
  for (const item of experiments.experiment5.outputs.rankedInterventions) {
    console.log(`    - ${item.skillName.padEnd(28)} => SIS: +${formatNumber(item.marginalReadinessGain)} (ΔVer +${formatNumber(item.verifiedScoreDelta)}, ΔPot ${formatNumber(item.potentialScoreDelta)}, RiskRed ${formatNumber(item.riskScoreReduction)}, M'=${formatNumber(item.projectedReadinessScore)})`);
  }
  console.log(`  Outcome: Highest Leverage Skill = '${experiments.experiment5.outputs.highestLeverageSkill}' (Gain: +${formatNumber(experiments.experiment5.outputs.highestLeverageGain)})`);

  // Experiment 6
  console.log(`\n[EXP-06] ${statusTag(experiments.experiment6.verification?.passed)} ${experiments.experiment6.title}`);
  console.log(`  What-If Hypothesis: Acquire '${experiments.experiment6.outputs.hypothesis.skillName}' at '${experiments.experiment6.outputs.hypothesis.projectedProficiency}' level over ${experiments.experiment6.outputs.hypothesis.timeHorizonMonths} months`);
  for (const oppEval of experiments.experiment6.outputs.simulationResult.targetOpportunitiesEvaluated) {
    const sign = oppEval.difference >= 0 ? '+' : '';
    console.log(`  Opportunity ${oppEval.opportunityId}: M=${formatNumber(oppEval.baselineScore)} -> M'=${formatNumber(oppEval.projectedScore)} (${sign}${formatNumber(oppEval.difference)})`);
  }

  // Experiment 7
  console.log(`\n[EXP-07] ${statusTag(experiments.experiment7.verification?.passed)} ${experiments.experiment7.title}`);
  console.log(`  Snapshot 1 (2025): Mean CCS=${formatNumber(experiments.experiment7.outputs.averageConfidenceBefore)}, Readiness M=${formatNumber(experiments.experiment7.outputs.readinessBefore)}`);
  console.log(`  Snapshot 2 (2026): Mean CCS=${formatNumber(experiments.experiment7.outputs.averageConfidenceAfter)}, Readiness M=${formatNumber(experiments.experiment7.outputs.readinessAfter)}`);
  console.log(`  Resolved Gaps: [${experiments.experiment7.outputs.resolvedGaps.join(', ')}]`);
  console.log(`  Outcome: Longitudinal Velocity ΔM = +${formatNumber(experiments.experiment7.outputs.readinessDelta)} over ${experiments.experiment7.outputs.timeSpanDays.toFixed(0)} days`);

  // Print failed assertions clearly if any
  for (const exp of allExps) {
    for (const assertion of exp.verification?.assertions ?? []) {
      if (!assertion.passed) {
        console.error(`  [ASSERTION FAILED] ${exp.experimentId} :: ${assertion.name} — ${assertion.detail}`);
      }
    }
  }

  // Write results to JSON
  const outputDir = path.resolve(import.meta.dirname, '../../research/results');
  if (!fs.existsSync(outputDir)) {
    fs.mkdirSync(outputDir, { recursive: true });
  }

  const outputPath = path.join(outputDir, 'experiment_results.json');
  fs.writeFileSync(outputPath, JSON.stringify(report, null, 2), 'utf-8');

  // Also compile evaluation tables and figure data
  const { tables, figures } = generateEvaluationArtifacts();

  console.log('\n' + '='.repeat(80));
  console.log(`Verification Summary: ${report.passedCount}/${report.totalExperiments} experiments passed (${report.failedCount} failed) in ${durationMs}ms.`);
  console.log(`Structured results saved to:       ${outputPath}`);
  console.log(`Evaluation tables saved to:       ${path.join(outputDir, 'evaluation_tables.json')} (${Object.keys(tables.tables).length} tables)`);
  console.log(`Figure datasets saved to:         ${path.join(outputDir, 'figure_data.json')} (${Object.keys(figures.figures).length} datasets)`);
  console.log('='.repeat(80));

  if (!report.allPassed) {
    process.exitCode = 1;
  }
}

run();
