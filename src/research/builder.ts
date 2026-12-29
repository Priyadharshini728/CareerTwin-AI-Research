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
import { getSkillDecayLambdaMap, getSkillMetadataMap } from './fixtures/skills';

export interface TwinBuilderOptions extends ConfidenceCalculationOptions {
  /**
   * Optional map of skillId -> domain-specific decay velocity λ.
   * Defaults to RESEARCH_SKILLS domainSkillVelocityLambda values.
   * Passing options.lambdaDecay explicitly overrides per-skill λ uniformly.
   */
  skillDecayLambdas?: Record<string, number>;
}

/**
 * Builds a deterministic CareerTwinProfile from a ResearchCandidate entity.
 * Uses Path 1 buildDemonstratedCapability to evaluate confidence scores from evidence,
 * respecting skill-specific temporal decay velocities λ when no uniform override is given.
 */
export function buildCareerTwinFromCandidate(
  candidate: ResearchCandidate,
  options: TwinBuilderOptions = {}
): CareerTwinProfile {
  const skillLambdas = options.skillDecayLambdas ?? getSkillDecayLambdaMap();
  const skillMeta = getSkillMetadataMap();

  const resolveOptionsForSkill = (skillId: string): ConfidenceCalculationOptions => {
    if (options.lambdaDecay !== undefined) {
      return options;
    }
    const perSkillLambda = skillLambdas[skillId];
    if (perSkillLambda !== undefined) {
      return { ...options, lambdaDecay: perSkillLambda };
    }
    return options;
  };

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
        resolveOptionsForSkill(declared.id)
      );
      demonstratedCapabilities.push(cap);
    }
  }

  // 2. Process demonstrated capabilities evidenced but not explicitly declared
  for (const [skillId, evidenceItems] of evidenceBySkill.entries()) {
    if (!declaredSkillIds.has(skillId) && evidenceItems.length > 0) {
      const meta = skillMeta[skillId];
      const skillName = meta?.name ?? evidenceItems[0].source.title ?? skillId;
      const category = meta?.category ?? 'unclassified';
      const cap = buildDemonstratedCapability(
        skillId,
        skillName,
        category,
        evidenceItems,
        resolveOptionsForSkill(skillId)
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
