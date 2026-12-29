/**
 * CareerTwin AI — Research Data Accessor & Engine Bindings
 *
 * Integrates:
 * 1. Precomputed JSON benchmark results (evaluation tables, figures, experiment runs)
 * 2. Controlled synthetic research fixtures (Candidates A-D, Opportunities)
 * 3. Exact Path 1 mathematical engine instances for dynamic capability inspection
 */

import evaluationTables from '../../research/results/evaluation_tables.json';
import figureData from '../../research/results/figure_data.json';
import experimentResults from '../../research/results/experiment_results.json';

import {
  CANDIDATE_A_DECLARED_ONLY,
  CANDIDATE_B_MODERATE_EVIDENCE,
  CANDIDATE_B_SNAPSHOT_2025,
  CANDIDATE_C_STRONG_EVIDENCE,
  CANDIDATE_D_STALE_EVIDENCE,
  EXPERIMENT_REFERENCE_TIMESTAMP,
  LONGITUDINAL_SNAPSHOT_1_TIMESTAMP,
} from '@/research/fixtures/candidates';
import {
  OPPORTUNITY_SENIOR_BACKEND,
  OPPORTUNITY_CLOUD_PLATFORM,
  OPPORTUNITY_DATA_SYSTEMS,
} from '@/research/fixtures/opportunities';
import {
  RESEARCH_SKILLS,
  getSkillDecayLambdaMap,
  getSkillMetadataMap,
} from '@/research/fixtures/skills';
import { buildCareerTwinFromCandidate } from '@/research/builder';
import { calculateCareerReadiness } from '@/lib/twin/matching';
import { analyzeSkillGaps } from '@/lib/twin/gaps';
import { calculateBaselineMatch } from '@/research/baseline';
import { toTargetOpportunity } from '@/types/research';
import type { ResearchCandidate, ResearchOpportunity, Skill } from '@/types/research';
import type { CareerTwinProfile } from '@/types/twin';
import type { ExplainableMatchResult } from '@/types/scoring';
import type { DetailedSkillGapAnalysis } from '@/lib/twin/gaps';
import type { BaselineMatchResult } from '@/research/baseline';
import type { LongitudinalSnapshot } from '@/types/simulation';

export const evaluationTablesData = evaluationTables;
export const figureDataJson = figureData;
export const experimentResultsJson = experimentResults;

export { EXPERIMENT_REFERENCE_TIMESTAMP };
export const TAXONOMY_SKILLS: Skill[] = Object.values(RESEARCH_SKILLS);
export const SKILL_DECAY_LAMBDAS: Record<string, number> = getSkillDecayLambdaMap();
export const SKILL_METADATA: Record<string, { name: string; category: string }> = getSkillMetadataMap();

export const EARLIER_SNAPSHOT_TIMESTAMP = LONGITUDINAL_SNAPSHOT_1_TIMESTAMP;
export const UPDATED_SNAPSHOT_TIMESTAMP = EXPERIMENT_REFERENCE_TIMESTAMP;

// Earlier snapshot (Candidate B 2025 counterpart — evidence dated 2025-05-01 <= snapshot date)
const earlierProfile = buildCareerTwinFromCandidate(CANDIDATE_B_SNAPSHOT_2025, {
  referenceTimestamp: EARLIER_SNAPSHOT_TIMESTAMP,
  skillDecayLambdas: SKILL_DECAY_LAMBDAS,
});

export const LONGITUDINAL_SNAPSHOT_1: LongitudinalSnapshot = {
  id: 'snap-2025-mid-level',
  twinId: 'twin-longitudinal-evaluation',
  snapshotTimestamp: EARLIER_SNAPSHOT_TIMESTAMP,
  version: 1,
  capabilitiesCount: earlierProfile.demonstratedCapabilities.length,
  averageConfidenceScore:
    earlierProfile.demonstratedCapabilities.reduce((s, c) => s + c.confidenceScore, 0) /
    earlierProfile.demonstratedCapabilities.length,
  twinProfileState: {
    ...earlierProfile,
    id: 'twin-longitudinal-evaluation',
    updatedAt: EARLIER_SNAPSHOT_TIMESTAMP,
  },
  notes: 'Snapshot 1 (Baseline - Student Capstone)',
};

// Later snapshot (Candidate C representing 12-month post-ingestion production engineer)
const laterProfile = buildCareerTwinFromCandidate(CANDIDATE_C_STRONG_EVIDENCE, {
  referenceTimestamp: UPDATED_SNAPSHOT_TIMESTAMP,
});

export const LONGITUDINAL_SNAPSHOT_2: LongitudinalSnapshot = {
  id: 'snap-2026-senior-ready',
  twinId: 'twin-longitudinal-evaluation',
  snapshotTimestamp: UPDATED_SNAPSHOT_TIMESTAMP,
  version: 2,
  capabilitiesCount: laterProfile.demonstratedCapabilities.length,
  averageConfidenceScore:
    laterProfile.demonstratedCapabilities.reduce((s, c) => s + c.confidenceScore, 0) /
    laterProfile.demonstratedCapabilities.length,
  twinProfileState: {
    ...laterProfile,
    id: 'twin-longitudinal-evaluation',
    updatedAt: UPDATED_SNAPSHOT_TIMESTAMP,
  },
  notes: 'Snapshot 2 (12-Month Post-Ingestion Update)',
};

export interface CandidateResearchWrapper {
  id: string;
  label: string;
  tier: string;
  description: string;
  candidate: ResearchCandidate;
  twin: CareerTwinProfile;
  evaluations: Record<string, {
    opportunity: ResearchOpportunity;
    readiness: ExplainableMatchResult;
    gaps: DetailedSkillGapAnalysis;
    baseline: BaselineMatchResult;
  }>;
}

export const RESEARCH_OPPORTUNITIES: ResearchOpportunity[] = [
  OPPORTUNITY_SENIOR_BACKEND,
  OPPORTUNITY_CLOUD_PLATFORM,
  OPPORTUNITY_DATA_SYSTEMS,
];

function buildCandidateWrapper(
  candidate: ResearchCandidate,
  label: string,
  tier: string,
  description: string
): CandidateResearchWrapper {
  const twin = buildCareerTwinFromCandidate(candidate, {
    referenceTimestamp: EXPERIMENT_REFERENCE_TIMESTAMP,
  });

  const evaluations: CandidateResearchWrapper['evaluations'] = {};

  for (const opp of RESEARCH_OPPORTUNITIES) {
    const targetOpp = toTargetOpportunity(opp);
    const readiness = calculateCareerReadiness(twin, targetOpp, {
      evaluatedAt: EXPERIMENT_REFERENCE_TIMESTAMP,
    });
    const gaps = analyzeSkillGaps(twin, targetOpp);
    const baseline = calculateBaselineMatch(candidate, targetOpp);

    evaluations[opp.id] = {
      opportunity: opp,
      readiness,
      gaps,
      baseline,
    };
  }

  return {
    id: candidate.id,
    label,
    tier,
    description,
    candidate,
    twin,
    evaluations,
  };
}

export const CANDIDATE_WRAPPERS: CandidateResearchWrapper[] = [
  buildCandidateWrapper(
    CANDIDATE_A_DECLARED_ONLY,
    'Candidate A (Declared Only)',
    'Zero Evidence (Claim Inflation Baseline)',
    '5 declared competencies, 0 verifiable artifact backings. Tests resistance to keyword spam.'
  ),
  buildCandidateWrapper(
    CANDIDATE_B_MODERATE_EVIDENCE,
    'Candidate B (Moderate Evidence)',
    'Student Capstone & Introductory PRs',
    '4 introductory project & course evidence items. Moderate verifiability (V ≈ 0.55).'
  ),
  buildCandidateWrapper(
    CANDIDATE_C_STRONG_EVIDENCE,
    'Candidate C (Strong Evidence)',
    'Production Repositories & Hardened PRs',
    `Rigorous multi-source production evidence (unweighted mean V = ${experimentResults.experiments.experiment2.outputs.candidateCStrong.averageVerifiability.toFixed(3)}, recent) clearing senior threshold criteria.`
  ),
  buildCandidateWrapper(
    CANDIDATE_D_STALE_EVIDENCE,
    'Candidate D (Stale Evidence 5yr)',
    'Identical to C, Elapsed Δt = 5.0 Years',
    `Demonstrates per-skill exponential decay (mean D(Δt)=${experimentResults.experiments.experiment3.outputs.candidateDStale.averageDecayMultiplier.toFixed(4)}), separating active capabilities from dormant legacy knowledge.`
  ),
];

export interface ResearchPillarInfo {
  number: string;
  title: string;
  description: string;
  status: 'VERIFIED' | 'COMPLETED' | 'BENCHMARKED';
  equation?: string;
}

export const RESEARCH_PILLARS_DATA: ResearchPillarInfo[] = [
  {
    number: '01',
    title: 'Evidence-Driven Digital Career Twin',
    description: 'Verifiable artifact-linked competence graphs grounded in auditable engineering deliverables.',
    status: 'VERIFIED',
    equation: 'T = (\\mathcal{S}_{\\text{decl}}, \\mathcal{C}_{\\text{demo}}, \\mathcal{E}, \\mathcal{G})',
  },
  {
    number: '02',
    title: 'Declared Skill vs Demonstrated Capability',
    description: 'Formal mathematical separation between self-reported resume claims and artifact-derived capability nodes.',
    status: 'VERIFIED',
    equation: '\\mathcal{S}_{\\text{decl}} \\cap \\mathcal{C}_{\\text{demo}} \\neq \\mathcal{S}_{\\text{decl}}',
  },
  {
    number: '03',
    title: 'Capability Confidence Score (CCS)',
    description: 'Deterministic certainty metric integrating verifiability factor, domain relevance, and exponential recency decay.',
    status: 'BENCHMARKED',
    equation: '\\sigma(k) = 1 - \\exp\\left(-\\frac{1}{\\kappa} \\sum w_j V(e_j) R(e_j) e^{-\\lambda \\Delta t_j}\\right)',
  },
  {
    number: '04',
    title: 'Temporal Skill Decay Modeling',
    description: 'Continuous depreciation operator D(Δt) modeling skill obsolescence without refresh.',
    status: 'BENCHMARKED',
    equation: 'D(\\Delta t) = e^{-\\lambda \\Delta t}, \\quad t_{1/2} = \\frac{\\ln(2)}{\\lambda}',
  },
  {
    number: '05',
    title: 'Explainable Talent–Opportunity Matching',
    description: 'Decomposed readiness matching separating verified mastery, potential transferability, and unverified risk.',
    status: 'BENCHMARKED',
    equation: '\\mathcal{M}(T, O) = \\alpha \\cdot \\text{Match}_{\\text{ver}} + \\beta \\cdot \\text{Match}_{\\text{pot}} - \\gamma \\cdot \\text{Risk}_{\\text{unver}}',
  },
  {
    number: '06',
    title: 'Explainable Skill-Gap Diagnostics',
    description: 'Quantitative difference operator identifying fulfilled, partially evidenced, and unverified competency shortfalls.',
    status: 'BENCHMARKED',
    equation: '\\mathcal{G}(T, O) = \\{ k \\in \\text{Req}(O) \\mid \\sigma_T(k) < \\theta_O(k) \\}',
  },
  {
    number: '07',
    title: 'Skill Impact Score (SIS)',
    description: 'Marginal readiness gain estimating the quantitative leverage of acquiring specific competencies.',
    status: 'BENCHMARKED',
    equation: '\\text{SIS}(k^* \\mid T, O) = \\mathcal{M}(T \\cup \\{k^*\\}, O) - \\mathcal{M}(T, O)',
  },
  {
    number: '08',
    title: 'Counterfactual / What-If Career Simulation',
    description: 'Sandboxed capability projections balancing affirmative acquisition milestones against concurrent background decay.',
    status: 'BENCHMARKED',
    equation: "T' = \\text{Simulate}(T, \\Delta\\mathcal{C}, \\Delta t)",
  },
  {
    number: '09',
    title: 'Longitudinal Career Twin Snapshots',
    description: 'Time-series differential tracking capability velocity and gap resolution over arbitrary temporal spans.',
    status: 'BENCHMARKED',
    equation: '\\Delta\\mathcal{M} = \\mathcal{M}(T(t_2), O) - \\mathcal{M}(T(t_1), O)',
  },
  {
    number: '10',
    title: 'Evidence-Linked Provenance Graph',
    description: 'Every demonstrated capability maps to verifiable repositories, PRs, and psychometric assessments.',
    status: 'COMPLETED',
    equation: '\\mathcal{E}(k) = \\{ e_1, e_2, \\dots, e_m \\}, \\quad V(e) \\in [0, 1]',
  },
  {
    number: '11',
    title: 'Adversarial Keyword Inflation Defense',
    description: 'Mathematical immunity to ungrounded keyword stuffing; penalizes unbacked claims via risk factor.',
    status: 'VERIFIED',
    equation: '\\lim_{|\\mathcal{S}_{\\text{decl}}| \\to \\infty} \\mathcal{M}(T, O) = 0 \\quad (\\text{when } |\\mathcal{E}| = 0)',
  },
];
