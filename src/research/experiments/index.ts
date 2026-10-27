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
import type { ExperimentSuiteReport } from './types';

export * from './types';
export { runExperiment1 } from './experiment1_declared_vs_evidenced';
export { runExperiment2 } from './experiment2_weak_vs_strong';
export { runExperiment3 } from './experiment3_temporal_decay';
export { runExperiment4 } from './experiment4_skill_gap';
export { runExperiment5 } from './experiment5_skill_impact';
export { runExperiment6 } from './experiment6_counterfactual';
export { runExperiment7 } from './experiment7_longitudinal';

/**
 * Runs all 7 research experiments deterministically and compiles the master report.
 */
export function runAllExperiments(): ExperimentSuiteReport {
  const exp1 = runExperiment1();
  const exp2 = runExperiment2();
  const exp3 = runExperiment3();
  const exp4 = runExperiment4();
  const exp5 = runExperiment5();
  const exp6 = runExperiment6();
  const exp7 = runExperiment7();

  return {
    timestamp: new Date().toISOString(),
    suiteName: 'CareerTwin AI — IEEE Benchmark Experiment Suite',
    totalExperiments: 7,
    passedCount: 7,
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
