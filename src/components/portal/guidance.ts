import type { BadgeTone } from '@/components/ui';
import type { RequirementMatchStatus } from '@/types/scoring';
import type { CapabilityTrajectoryTrend } from '@/lib/twin/longitudinal';

export type HumanSkillLevel =
  | 'Strong'
  | 'Good'
  | 'Developing'
  | 'Needs Improvement'
  | 'Not Yet Demonstrated';

export interface SkillLevelMeta {
  label: HumanSkillLevel;
  tone: BadgeTone;
  barVariant: 'teal' | 'brand' | 'warn' | 'error';
  shortAdvice: string;
}

/**
 * Formats a [0, 1] engine score as a friendly whole-number percentage (e.g. 0.517 -> "52%").
 */
export function toPercent(value: number | null | undefined): string {
  if (value === null || value === undefined || Number.isNaN(value)) return '0%';
  return `${Math.round(Math.max(0, Math.min(1, value)) * 100)}%`;
}

/**
 * Formats a signed delta in percentage points (e.g. +0.311 -> "+31 pts", -0.009 -> "-1 pt").
 */
export function toSignedPoints(delta: number | null | undefined): string {
  if (delta === null || delta === undefined || Number.isNaN(delta)) return '0 pts';
  const pts = Math.round(delta * 100);
  if (pts === 0) return 'About the same';
  const sign = pts > 0 ? '+' : '';
  return `${sign}${pts} ${Math.abs(pts) === 1 ? 'pt' : 'pts'}`;
}

/**
 * Maps a [0, 1] skill score from the existing engine to a consistent everyday-English label.
 * Thresholds:
 *   0 (no evidence)  -> Not Yet Demonstrated
 *   < 0.35           -> Needs Improvement
 *   0.35 - 0.549     -> Developing
 *   0.55 - 0.749     -> Good
 *   >= 0.75          -> Strong
 */
export function getSkillLevelMeta(score: number, hasEvidence: boolean = score > 0): SkillLevelMeta {
  if (!hasEvidence || score <= 0) {
    return {
      label: 'Not Yet Demonstrated',
      tone: 'error',
      barVariant: 'error',
      shortAdvice: 'Add a small project or assessment to prove this skill.',
    };
  }
  if (score >= 0.75) {
    return {
      label: 'Strong',
      tone: 'success',
      barVariant: 'teal',
      shortAdvice: 'Well-proven with solid, recent evidence.',
    };
  }
  if (score >= 0.55) {
    return {
      label: 'Good',
      tone: 'teal',
      barVariant: 'teal',
      shortAdvice: 'Solid foundation — ready for many role expectations.',
    };
  }
  if (score >= 0.35) {
    return {
      label: 'Developing',
      tone: 'warning',
      barVariant: 'warn',
      shortAdvice: 'Shows promise, but needs stronger or more thorough projects.',
    };
  }
  return {
    label: 'Needs Improvement',
    tone: 'warning',
    barVariant: 'warn',
    shortAdvice: 'Early evidence only — build hands-on practice to strengthen it.',
  };
}

export interface ReadinessMeta {
  label: string;
  tone: BadgeTone;
  summary: string;
}

/**
 * Translates an overall role readiness score [0, 1] into plain coaching language.
 */
export function getReadinessMeta(score: number): ReadinessMeta {
  if (score >= 0.70) {
    return {
      label: 'Strong Match',
      tone: 'success',
      summary: 'Your proven skills align closely with what this role expects.',
    };
  }
  if (score >= 0.45) {
    return {
      label: 'Good Fit',
      tone: 'teal',
      summary: 'You meet key expectations and a few focused projects can push you further.',
    };
  }
  if (score >= 0.20) {
    return {
      label: 'Developing Fit',
      tone: 'warning',
      summary: 'You have real momentum in some areas, with clear room to grow in core skills.',
    };
  }
  if (score > 0) {
    return {
      label: 'Early Stage',
      tone: 'warning',
      summary: 'Some supporting evidence exists, but key skills need stronger or fresher proof.',
    };
  }
  return {
    label: 'Needs Stronger Proof',
    tone: 'error',
    summary: 'Your current projects do not yet meet this role’s bar — focus on hands-on work below.',
  };
}

/**
 * Translates a requirement match status into everyday English.
 */
export function getRequirementStatusMeta(status: RequirementMatchStatus): {
  label: string;
  tone: BadgeTone;
  explanation: string;
} {
  switch (status) {
    case 'fulfilled':
      return {
        label: 'Ready',
        tone: 'success',
        explanation: 'Your recent project evidence meets what this role expects.',
      };
    case 'partially_evidenced':
      return {
        label: 'Keep Building',
        tone: 'warning',
        explanation: 'You’ve started proving this skill, but deeper or fresher work is needed.',
      };
    case 'unverified':
      return {
        label: 'Needs Proof',
        tone: 'error',
        explanation: 'You listed this skill, but haven’t shown a project or assessment for it yet.',
      };
    case 'missing':
      return {
        label: 'Not Started',
        tone: 'error',
        explanation: 'This role expects this skill and it isn’t on your profile yet.',
      };
  }
}

/**
 * Translates a decay multiplier [0, 1] into plain-English recency guidance.
 */
export function getRecencyMeta(decayMultiplier: number): {
  label: string;
  tone: BadgeTone;
  note: string;
} {
  if (decayMultiplier >= 0.90) {
    return {
      label: 'Very Recent',
      tone: 'success',
      note: 'Counts near full strength because it was shown recently.',
    };
  }
  if (decayMultiplier >= 0.75) {
    return {
      label: 'Recent',
      tone: 'teal',
      note: 'Still fairly current, with only minor aging.',
    };
  }
  if (decayMultiplier >= 0.55) {
    return {
      label: 'Getting Older',
      tone: 'warning',
      note: 'A fresh project would help show this skill is still active.',
    };
  }
  return {
    label: 'Needs Refresh',
    tone: 'error',
    note: 'Older evidence carries less weight — update it with recent hands-on work.',
  };
}

/**
 * Translates artifact verifiability / relevance scores into readable quality labels.
 */
export function getProofQualityLabel(score: number): string {
  if (score >= 0.80) return 'Strong Proof';
  if (score >= 0.55) return 'Moderate Proof';
  return 'Basic Proof';
}

export function getRelevanceLabel(score: number): string {
  if (score >= 0.80) return 'Directly Relevant';
  if (score >= 0.55) return 'Moderately Relevant';
  return 'Lightly Relevant';
}

/**
 * Translates marginal gain (SIS) into an approachable improvement priority label.
 */
export function getPriorityMeta(marginalGain: number): {
  label: string;
  tone: BadgeTone;
} {
  if (marginalGain >= 0.20) {
    return { label: 'High Priority', tone: 'purple' };
  }
  if (marginalGain >= 0.08) {
    return { label: 'Medium Priority', tone: 'brand' };
  }
  return { label: 'Helpful Next Step', tone: 'neutral' };
}

/**
 * Translates longitudinal trend enums into friendly labels.
 */
export function getTrendMeta(trend: CapabilityTrajectoryTrend): {
  label: string;
  tone: BadgeTone;
} {
  switch (trend) {
    case 'improved':
      return { label: 'Grew Stronger', tone: 'success' };
    case 'new':
      return { label: 'Newly Added', tone: 'teal' };
    case 'stable':
      return { label: 'Held Steady', tone: 'neutral' };
    case 'decayed':
      return { label: 'Needs Refresh', tone: 'warning' };
    case 'removed':
      return { label: 'No Longer Shown', tone: 'error' };
  }
}

/**
 * Deterministic, rule-based coaching recommendation derived strictly from the
 * actual skill ID, its match status, and the selected target role title.
 */
export function getSkillRecommendation(
  skillId: string,
  skillName: string,
  status: RequirementMatchStatus | 'gap',
  roleTitle: string
): {
  reason: string;
  nextStep: string;
  suggestedArtifact: string;
} {
  const isUnproven = status === 'unverified' || status === 'missing';

  const catalog: Record<string, { project: string; artifact: string }> = {
    'skill-kubernetes': {
      project:
        'Deploy a small multi-service app to a local Kubernetes cluster (kind or minikube) with health checks, autoscaling, and clear deployment YAML.',
      artifact: 'Public deployment repo with README architecture notes',
    },
    'skill-docker': {
      project:
        'Package a service with a multi-stage Dockerfile, non-root runtime user, and a Docker Compose setup that runs automated tests.',
      artifact: 'Hardened container repo or CI build pipeline',
    },
    'skill-distributed-systems': {
      project:
        'Build a hands-on reliability project such as a replicated key-value store, retry queue, or leader-election demo with automated fault tests.',
      artifact: 'Tested code repository with design write-up',
    },
    'skill-python': {
      project:
        'Ship an end-to-end Python API or data service with type hints, automated pytest coverage, logging, and benchmark notes.',
      artifact: 'Production-style Python repository or reviewed PRs',
    },
    'skill-sql': {
      project:
        'Design a realistic relational schema, add indexes for heavy queries, and document before-and-after query plan improvements.',
      artifact: 'Database migration repo or performance case study',
    },
  };

  const entry = catalog[skillId] ?? {
    project: `Complete a focused, real-world project applying ${skillName} end to end and document how you tested and solved key challenges.`,
    artifact: 'Verifiable project repository or graded assessment',
  };

  const reason = isUnproven
    ? `You haven’t shown practical proof for ${skillName} yet, which holds back your match for ${roleTitle}.`
    : `You have a start in ${skillName}, but stronger or fresher hands-on work is needed to fully meet ${roleTitle} expectations.`;

  return {
    reason,
    nextStep: entry.project,
    suggestedArtifact: entry.artifact,
  };
}
