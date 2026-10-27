/**
 * CareerTwin AI — Research Twin Profile Builder
 *
 * Deterministically constructs a CareerTwinProfile from a ResearchCandidate,
 * using the Path 1 scoring engine to compute DemonstratedCapability nodes
 * from empirical evidence items.
 */

import type { CareerTwinProfile, DemonstratedCapability, DeclaredSkill } from '@/types/twin';
import type { ResearchCandidate, ResearchEvidence } from '@/types/research';
import { toJoinedEvidenceItem } from '@/types/research';
import {
  buildDemonstratedCapability,
  type JoinedEvidenceItem,
  type ConfidenceCalculationOptions,
} from '@/lib/twin/confidence';

/**
 * Builds a deterministic CareerTwinProfile from a ResearchCandidate entity.
 * Uses Path 1 buildDemonstratedCapability to evaluate confidence scores from evidence.
 */
export function buildCareerTwinFromCandidate(
  candidate: ResearchCandidate,
  options: ConfidenceCalculationOptions = {}
): CareerTwinProfile {
  // Group evidence by skillId
  const evidenceBySkill = new Map<string, JoinedEvidenceItem[]>();
  for (const ev of candidate.evidenceList) {
    const joined = toJoinedEvidenceItem(ev);
    const existing = evidenceBySkill.get(ev.skillId) ?? [];
    existing.push(joined);
    evidenceBySkill.set(ev.skillId, existing);
  }

  // Create demonstrated capabilities only for skills that have evidence
  const demonstratedCapabilities: DemonstratedCapability[] = [];

  // 1. Process skills declared by candidate
  const declaredSkillIds = new Set(candidate.declaredSkills.map((s) => s.id));

  for (const declared of candidate.declaredSkills) {
    const evidenceItems = evidenceBySkill.get(declared.id);
    if (evidenceItems && evidenceItems.length > 0) {
      const cap = buildDemonstratedCapability(
        declared.id,
        declared.name,
        declared.category,
        evidenceItems,
        options
      );
      demonstratedCapabilities.push(cap);
    }
  }

  // 2. Process demonstrated capabilities evidenced but not explicitly declared
  for (const [skillId, evidenceItems] of evidenceBySkill.entries()) {
    if (!declaredSkillIds.has(skillId) && evidenceItems.length > 0) {
      const skillName = evidenceItems[0].source.title || skillId;
      const cap = buildDemonstratedCapability(
        skillId,
        skillName,
        'unclassified',
        evidenceItems,
        options
      );
      demonstratedCapabilities.push(cap);
    }
  }

  return {
    id: candidate.id,
    userId: candidate.userId,
    title: candidate.headline,
    summary: candidate.summary,
    createdAt: candidate.createdAt,
    updatedAt: candidate.updatedAt,
    declaredSkills: [...candidate.declaredSkills],
    demonstratedCapabilities,
  };
}
