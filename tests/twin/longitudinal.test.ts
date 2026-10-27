import { describe, it, expect } from 'vitest';
import { compareLongitudinalSnapshots } from '@/lib/twin/longitudinal';
import type { CareerTwinProfile } from '@/types/twin';
import type { TargetOpportunity } from '@/types/scoring';
import type { LongitudinalSnapshot } from '@/types/simulation';

describe('Longitudinal Twin Snapshot Comparison Engine', () => {
  const opportunity: TargetOpportunity = {
    id: 'opp-cloud',
    title: 'Cloud Architect',
    requirements: [
      {
        id: 'req-ts',
        skillId: 'skill-ts',
        skillName: 'TypeScript',
        requiredThreshold: 0.80,
      },
      {
        id: 'req-go',
        skillId: 'skill-go',
        skillName: 'Go',
        requiredThreshold: 0.70,
      },
    ],
  };

  describe('Test Requirement H: Snapshot Comparison', () => {
    it('accurately calculates capability deltas, trends, and opportunity gap evolutions between two snapshots', () => {
      const snapshotA: LongitudinalSnapshot = {
        id: 'snap-2024',
        twinId: 'twin-alex',
        snapshotTimestamp: '2024-01-01T00:00:00.000Z',
        version: 1,
        capabilitiesCount: 2,
        averageConfidenceScore: 0.65,
        twinProfileState: {
          id: 'twin-alex',
          userId: 'user-alex',
          title: 'Software Engineer',
          createdAt: '2024-01-01T00:00:00.000Z',
          updatedAt: '2024-01-01T00:00:00.000Z',
          declaredSkills: [],
          demonstratedCapabilities: [
            {
              id: 'c1',
              skillId: 'skill-ts',
              skillName: 'TypeScript',
              category: 'frontend',
              assessedLevel: 'intermediate',
              confidenceScore: 0.50, // Below threshold 0.80 => gap
              evidenceCount: 1,
            },
            {
              id: 'c2',
              skillId: 'skill-go',
              skillName: 'Go',
              category: 'backend',
              assessedLevel: 'expert',
              confidenceScore: 0.80, // Meets threshold 0.70 => fulfilled
              evidenceCount: 2,
            },
          ],
        },
      };

      const snapshotB: LongitudinalSnapshot = {
        id: 'snap-2025',
        twinId: 'twin-alex',
        snapshotTimestamp: '2025-01-01T00:00:00.000Z', // 366 days later
        version: 2,
        capabilitiesCount: 3,
        averageConfidenceScore: 0.733,
        twinProfileState: {
          id: 'twin-alex',
          userId: 'user-alex',
          title: 'Senior Engineer',
          createdAt: '2024-01-01T00:00:00.000Z',
          updatedAt: '2025-01-01T00:00:00.000Z',
          declaredSkills: [],
          demonstratedCapabilities: [
            {
              id: 'c1-updated',
              skillId: 'skill-ts',
              skillName: 'TypeScript',
              category: 'frontend',
              assessedLevel: 'expert',
              confidenceScore: 0.85, // Improved: 0.50 -> 0.85 (delta: +0.35)
              evidenceCount: 4,
            },
            {
              id: 'c2-decayed',
              skillId: 'skill-go',
              skillName: 'Go',
              category: 'backend',
              assessedLevel: 'intermediate',
              confidenceScore: 0.65, // Decayed: 0.80 -> 0.65 (delta: -0.15)
              evidenceCount: 2,
            },
            {
              id: 'c3-new',
              skillId: 'skill-rust',
              skillName: 'Rust',
              category: 'systems',
              assessedLevel: 'advanced',
              confidenceScore: 0.70, // Brand new capability
              evidenceCount: 2,
            },
          ],
        },
      };

      const comparison = compareLongitudinalSnapshots(snapshotA, snapshotB, opportunity);

      expect(comparison.twinId).toBe('twin-alex');
      expect(comparison.baselineSnapshotId).toBe('snap-2024');
      expect(comparison.targetSnapshotId).toBe('snap-2025');
      expect(comparison.timeSpanDays).toBeCloseTo(366, 0);

      // Counts
      expect(comparison.capabilitiesCountBefore).toBe(2);
      expect(comparison.capabilitiesCountAfter).toBe(3);
      expect(comparison.newCapabilitiesCount).toBe(1);
      expect(comparison.improvedCapabilitiesCount).toBe(1);
      expect(comparison.decayedCapabilitiesCount).toBe(1);

      // Trajectories
      const trajectoryMap = new Map(comparison.capabilityTrajectories.map((t) => [t.skillId, t]));

      const tsTraj = trajectoryMap.get('skill-ts')!;
      expect(tsTraj.trend).toBe('improved');
      expect(tsTraj.confidenceBefore).toBe(0.50);
      expect(tsTraj.confidenceAfter).toBe(0.85);
      expect(tsTraj.confidenceDelta).toBeCloseTo(0.35, 4);

      const goTraj = trajectoryMap.get('skill-go')!;
      expect(goTraj.trend).toBe('decayed');
      expect(goTraj.confidenceBefore).toBe(0.80);
      expect(goTraj.confidenceAfter).toBe(0.65);
      expect(goTraj.confidenceDelta).toBeCloseTo(-0.15, 4);

      const rustTraj = trajectoryMap.get('skill-rust')!;
      expect(rustTraj.trend).toBe('new');
      expect(rustTraj.confidenceBefore).toBe(0.00);
      expect(rustTraj.confidenceAfter).toBe(0.70);
      expect(rustTraj.confidenceDelta).toBeCloseTo(0.70, 4);

      // Opportunity comparison:
      // TypeScript was a gap in 2024 and was resolved in 2025!
      // Go was fulfilled in 2024 and decayed into a new gap in 2025!
      const oppComp = comparison.opportunityComparison!;
      expect(oppComp.resolvedGaps).toContain('skill-ts');
      expect(oppComp.newGaps).toContain('skill-go');
      expect(oppComp.persistentGaps).toHaveLength(0);
    });
  });
});
