/**
 * CareerTwin AI — Core Mathematical Scoring Engine: Capability Confidence Score (CCS)
 *
 * Implements the mathematical formulations defined in research/CONCEPTS.md:
 *
 *   σ(k_i) = Ψ( ∑_{j=1}^{|E_i|} w_j · V(e_j) · R(e_j) · D(Δt_j) )
 *   D(Δt_j) = exp( -λ · Δt_j )
 *   Ψ(x) = 1 - exp( -x / κ )
 */

import type { EvidenceSource, EvidenceLink, DemonstratedCapability, SkillProficiencyLevel } from '@/types/twin';
import type { CapabilityConfidenceCalculation } from '@/types/scoring';

/** Default domain skill velocity rate λ (per year) */
export const DEFAULT_LAMBDA_DECAY = 0.2;

/** Default calibration scale parameter κ for Ψ(x) */
export const DEFAULT_CALIBRATION_SCALE = 1.0;

export interface EvidenceFactorBreakdown {
  evidenceId: string;
  verifiability: number;      // V(e_j) ∈ [0, 1]
  relevance: number;          // R(e_j) ∈ [0, 1]
  elapsedYears: number;       // Δt_j in years
  decayMultiplier: number;    // D(Δt_j) = exp(-λ · Δt_j)
  weight: number;             // w_j
  rawContribution: number;    // w_j · V · R · D
}

export interface DetailedCapabilityConfidenceResult extends CapabilityConfidenceCalculation {
  rawSupportSum: number;
  calibrationScale: number;
  evidenceBreakdown: EvidenceFactorBreakdown[];
  calculatedAt: string;
}

export interface ConfidenceCalculationOptions {
  lambdaDecay?: number;        // Custom velocity rate λ (default: 0.2)
  calibrationScale?: number;   // Custom calibration scale κ (default: 1.0)
  referenceTimestamp?: string; // Point-in-time timestamp (default: current time)
  calibrationFunction?: (x: number) => number; // Optional custom Ψ(x)
}

/**
 * Calculates temporal decay factor:
 *   D(Δt) = exp( -λ · Δt )
 *
 * @param elapsedYears Δt in years (non-negative)
 * @param lambda Skill velocity rate λ (non-negative)
 * @returns Decay factor in [0, 1]
 */
export function calculateTemporalDecay(elapsedYears: number, lambda: number = DEFAULT_LAMBDA_DECAY): number {
  if (lambda < 0) {
    throw new Error(`Skill velocity decay parameter λ must be non-negative, received: ${lambda}`);
  }
  const deltaT = Math.max(0, elapsedYears);
  return Math.exp(-lambda * deltaT);
}

/**
 * Default calibration function Ψ(x) mapping unbounded non-negative support into [0, 1]:
 *   Ψ(x) = 1 - exp( -x / κ )
 *
 * Properties:
 * - Ψ(0) = 0
 * - Strictly monotonic increasing for x ≥ 0
 * - Diminishing marginal returns (concave)
 * - Range: [0, 1)
 */
export function defaultCalibrationFunction(x: number, scale: number = DEFAULT_CALIBRATION_SCALE): number {
  if (scale <= 0) {
    throw new Error(`Calibration scale κ must be strictly positive, received: ${scale}`);
  }
  if (x <= 0) return 0;
  return 1 - Math.exp(-x / scale);
}

/**
 * Computes elapsed years between two ISO timestamps:
 *   Δt = (t_ref - t_recorded) / (365.25 * 24 * 3600 * 1000)
 */
export function calculateElapsedYears(recordedAt: string, referenceTimestamp?: string): number {
  const refTime = referenceTimestamp ? new Date(referenceTimestamp).getTime() : Date.now();
  const recTime = new Date(recordedAt).getTime();

  if (isNaN(recTime)) {
    throw new Error(`Invalid recordedAt timestamp: ${recordedAt}`);
  }
  if (isNaN(refTime)) {
    throw new Error(`Invalid referenceTimestamp: ${referenceTimestamp}`);
  }

  const diffMs = refTime - recTime;
  const msInYear = 365.25 * 24 * 3600 * 1000;
  return Math.max(0, diffMs / msInYear);
}

export interface JoinedEvidenceItem {
  source: EvidenceSource;
  link: EvidenceLink;
}

/**
 * Calculates the Capability Confidence Score (CCS) for a single skill
 * from its linked evidence artifacts.
 *
 * When no evidence is provided (|E_i| = 0), returns a score of exactly 0.
 */
export function calculateCapabilityConfidence(
  skillId: string,
  evidenceItems: JoinedEvidenceItem[],
  options: ConfidenceCalculationOptions = {}
): DetailedCapabilityConfidenceResult {
  const lambda = options.lambdaDecay ?? DEFAULT_LAMBDA_DECAY;
  const scale = options.calibrationScale ?? DEFAULT_CALIBRATION_SCALE;
  const refTime = options.referenceTimestamp ?? new Date().toISOString();
  const psi = options.calibrationFunction ?? ((x: number) => defaultCalibrationFunction(x, scale));

  if (!evidenceItems || evidenceItems.length === 0) {
    return {
      skillId,
      verifiabilityFactor: 0,
      relevanceFactor: 0,
      temporalDecayFactor: 0,
      rawSupportSum: 0,
      aggregatedConfidence: 0,
      evidenceSampleCount: 0,
      calibrationScale: scale,
      evidenceBreakdown: [],
      calculatedAt: refTime,
    };
  }

  let totalWeight = 0;
  let weightedVerifiabilitySum = 0;
  let weightedRelevanceSum = 0;
  let weightedDecaySum = 0;
  let rawSupportSum = 0;

  const evidenceBreakdown: EvidenceFactorBreakdown[] = [];

  for (const item of evidenceItems) {
    const { source, link } = item;

    // Validate and clamp input factors into [0, 1]
    const v = Math.max(0, Math.min(1, source.verifiabilityScore));
    const r = Math.max(0, Math.min(1, link.weight));
    const w = link.confidenceScore > 0 ? link.confidenceScore : 1.0;

    const elapsedYears = calculateElapsedYears(source.recordedAt, refTime);
    const decay = calculateTemporalDecay(elapsedYears, lambda);

    const rawContribution = w * v * r * decay;
    rawSupportSum += rawContribution;

    totalWeight += w;
    weightedVerifiabilitySum += w * v;
    weightedRelevanceSum += w * r;
    weightedDecaySum += w * decay;

    evidenceBreakdown.push({
      evidenceId: source.id,
      verifiability: v,
      relevance: r,
      elapsedYears,
      decayMultiplier: decay,
      weight: w,
      rawContribution,
    });
  }

  const aggregatedConfidence = psi(rawSupportSum);

  const avgVerifiability = totalWeight > 0 ? weightedVerifiabilitySum / totalWeight : 0;
  const avgRelevance = totalWeight > 0 ? weightedRelevanceSum / totalWeight : 0;
  const avgDecay = totalWeight > 0 ? weightedDecaySum / totalWeight : 0;

  return {
    skillId,
    verifiabilityFactor: avgVerifiability,
    relevanceFactor: avgRelevance,
    temporalDecayFactor: avgDecay,
    rawSupportSum,
    aggregatedConfidence: Math.max(0, Math.min(1, aggregatedConfidence)),
    evidenceSampleCount: evidenceItems.length,
    calibrationScale: scale,
    evidenceBreakdown,
    calculatedAt: refTime,
  };
}

/**
 * Maps a numerical confidence score to a discrete proficiency level.
 */
export function confidenceToProficiencyLevel(confidence: number): SkillProficiencyLevel {
  if (confidence >= 0.85) return 'expert';
  if (confidence >= 0.65) return 'advanced';
  if (confidence >= 0.40) return 'intermediate';
  return 'foundational';
}

/**
 * Builds demonstrated capability objects from declared skills and evidence links.
 * A skill declared without evidence is NOT promoted to a demonstrated capability.
 */
export function buildDemonstratedCapability(
  skillId: string,
  skillName: string,
  category: string,
  evidenceItems: JoinedEvidenceItem[],
  options: ConfidenceCalculationOptions = {}
): DemonstratedCapability {
  const result = calculateCapabilityConfidence(skillId, evidenceItems, options);

  let lastTimestamp: string | undefined;
  if (evidenceItems.length > 0) {
    const timestamps = evidenceItems
      .map((e) => new Date(e.source.recordedAt).getTime())
      .filter((t) => !isNaN(t));
    if (timestamps.length > 0) {
      lastTimestamp = new Date(Math.max(...timestamps)).toISOString();
    }
  }

  return {
    id: `capability-${skillId}`,
    skillId,
    skillName,
    category,
    assessedLevel: confidenceToProficiencyLevel(result.aggregatedConfidence),
    confidenceScore: result.aggregatedConfidence,
    evidenceCount: result.evidenceSampleCount,
    lastEvidenceTimestamp: lastTimestamp,
    isDrifting: result.temporalDecayFactor < 0.5,
  };
}
