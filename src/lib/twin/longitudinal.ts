/**
 * CareerTwin AI — Core Mathematical Scoring Engine: Longitudinal Snapshot Comparison
 *
 * Implements the mathematical formulations defined in research/CONCEPTS.md:
 *
 *   T(t) = ⟨ C(t), E(t), S(t) ⟩
 *
 * Pure logic for comparing two historical snapshots of a Digital Career Twin,
 * calculating longitudinal capability growth/decay trajectories, gap resolution,
 * and readiness evolution.
 */

import type { CareerTwinProfile, DemonstratedCapability } from '@/types/twin';
import type { TargetOpportunity } from '@/types/scoring';
import type { LongitudinalSnapshot } from '@/types/simulation';
import { calculateCareerReadiness } from './matching';
import { analyzeSkillGaps } from './gaps';

export type CapabilityTrajectoryTrend = 'improved' | 'decayed' | 'stable' | 'new' | 'removed';

export interface CapabilityTrajectoryItem {
  skillId: string;
  skillName: string;
  category: string;
  confidenceBefore: number;
  confidenceAfter: number;
  confidenceDelta: number;
  trend: CapabilityTrajectoryTrend;
  assessedLevelBefore?: string;
  assessedLevelAfter?: string;
}

export interface LongitudinalComparisonResult {
  twinId: string;
  baselineSnapshotId?: string;
  targetSnapshotId?: string;
  timeSpanDays: number;
  capabilitiesCountBefore: number;
  capabilitiesCountAfter: number;
  averageConfidenceBefore: number;
  averageConfidenceAfter: number;
  averageConfidenceDelta: number;
  newCapabilitiesCount: number;
  improvedCapabilitiesCount: number;
  decayedCapabilitiesCount: number;
  stableCapabilitiesCount: number;
  capabilityTrajectories: CapabilityTrajectoryItem[];
  opportunityComparison?: {
    opportunityId: string;
    readinessBefore: number;
    readinessAfter: number;
    readinessDelta: number;
    resolvedGaps: string[];
    newGaps: string[];
    persistentGaps: string[];
  };
  comparedAt: string;
}

/**
 * Normalizes input: handles both raw CareerTwinProfile and LongitudinalSnapshot.
 */
function extractProfile(input: CareerTwinProfile | LongitudinalSnapshot): {
  profile: CareerTwinProfile;
  snapshotId?: string;
  timestamp: string;
} {
  if ('twinProfileState' in input) {
    return {
      profile: input.twinProfileState,
      snapshotId: input.id,
      timestamp: input.snapshotTimestamp,
    };
  }
  return {
    profile: input,
    timestamp: input.updatedAt || input.createdAt,
  };
}

/**
 * Compares two Career Twin states longitudinally to identify capability growth,
 * skill decay, gap evolution, and opportunity readiness shifts.
 */
export function compareLongitudinalSnapshots(
  earlier: CareerTwinProfile | LongitudinalSnapshot,
  later: CareerTwinProfile | LongitudinalSnapshot,
  targetOpportunity?: TargetOpportunity
): LongitudinalComparisonResult {
  const { profile: twinA, snapshotId: idA, timestamp: timeA } = extractProfile(earlier);
  const { profile: twinB, snapshotId: idB, timestamp: timeB } = extractProfile(later);

  const tA = new Date(timeA).getTime();
  const tB = new Date(timeB).getTime();
  const timeSpanDays =
    !isNaN(tA) && !isNaN(tB) ? Math.max(0, (tB - tA) / (1000 * 3600 * 24)) : 0;

  const mapA = new Map<string, DemonstratedCapability>();
  for (const cap of twinA.demonstratedCapabilities) {
    mapA.set(cap.skillId, cap);
  }

  const mapB = new Map<string, DemonstratedCapability>();
  for (const cap of twinB.demonstratedCapabilities) {
    mapB.set(cap.skillId, cap);
  }

  // Collect all unique skill IDs
  const allSkillIds = new Set<string>([...mapA.keys(), ...mapB.keys()]);

  const trajectories: CapabilityTrajectoryItem[] = [];
  let newCount = 0;
  let improvedCount = 0;
  let decayedCount = 0;
  let stableCount = 0;

  for (const skillId of allSkillIds) {
    const capA = mapA.get(skillId);
    const capB = mapB.get(skillId);

    const scoreA = capA?.confidenceScore ?? 0;
    const scoreB = capB?.confidenceScore ?? 0;
    const delta = scoreB - scoreA;

    let trend: CapabilityTrajectoryTrend;
    if (!capA && capB) {
      trend = 'new';
      newCount++;
    } else if (capA && !capB) {
      trend = 'removed';
      decayedCount++;
    } else if (Math.abs(delta) < 0.001) {
      trend = 'stable';
      stableCount++;
    } else if (delta > 0) {
      trend = 'improved';
      improvedCount++;
    } else {
      trend = 'decayed';
      decayedCount++;
    }

    trajectories.push({
      skillId,
      skillName: capB?.skillName ?? capA?.skillName ?? skillId,
      category: capB?.category ?? capA?.category ?? 'general',
      confidenceBefore: scoreA,
      confidenceAfter: scoreB,
      confidenceDelta: delta,
      trend,
      assessedLevelBefore: capA?.assessedLevel,
      assessedLevelAfter: capB?.assessedLevel,
    });
  }

  const avgBefore =
    twinA.demonstratedCapabilities.length > 0
      ? twinA.demonstratedCapabilities.reduce((s, c) => s + c.confidenceScore, 0) /
        twinA.demonstratedCapabilities.length
      : 0;

  const avgAfter =
    twinB.demonstratedCapabilities.length > 0
      ? twinB.demonstratedCapabilities.reduce((s, c) => s + c.confidenceScore, 0) /
        twinB.demonstratedCapabilities.length
      : 0;

  // Optional opportunity comparison
  let opportunityComparison: LongitudinalComparisonResult['opportunityComparison'];
  if (targetOpportunity) {
    const readinessA = calculateCareerReadiness(twinA, targetOpportunity);
    const readinessB = calculateCareerReadiness(twinB, targetOpportunity);

    const gapsA = new Set(analyzeSkillGaps(twinA, targetOpportunity).gapItems.map((g) => g.skillId));
    const gapsB = new Set(analyzeSkillGaps(twinB, targetOpportunity).gapItems.map((g) => g.skillId));

    const resolvedGaps = [...gapsA].filter((id) => !gapsB.has(id));
    const newGaps = [...gapsB].filter((id) => !gapsA.has(id));
    const persistentGaps = [...gapsA].filter((id) => gapsB.has(id));

    opportunityComparison = {
      opportunityId: targetOpportunity.id,
      readinessBefore: readinessA.overallMatchScore,
      readinessAfter: readinessB.overallMatchScore,
      readinessDelta: readinessB.overallMatchScore - readinessA.overallMatchScore,
      resolvedGaps,
      newGaps,
      persistentGaps,
    };
  }

  return {
    twinId: twinA.id,
    baselineSnapshotId: idA,
    targetSnapshotId: idB,
    timeSpanDays,
    capabilitiesCountBefore: twinA.demonstratedCapabilities.length,
    capabilitiesCountAfter: twinB.demonstratedCapabilities.length,
    averageConfidenceBefore: avgBefore,
    averageConfidenceAfter: avgAfter,
    averageConfidenceDelta: avgAfter - avgBefore,
    newCapabilitiesCount: newCount,
    improvedCapabilitiesCount: improvedCount,
    decayedCapabilitiesCount: decayedCount,
    stableCapabilitiesCount: stableCount,
    capabilityTrajectories: trajectories.sort((a, b) => b.confidenceDelta - a.confidenceDelta),
    opportunityComparison,
    comparedAt: new Date().toISOString(),
  };
}
