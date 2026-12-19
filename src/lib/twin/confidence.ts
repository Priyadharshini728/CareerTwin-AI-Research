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
 * Inverse of the default calibration function Ψ(x) = 1 - exp(-x / κ):
 *   Ψ⁻¹(σ) = -κ · ln(1 - σ)
 *
 * Used to recover pre-calibration raw support when projecting decay on
 * legacy DemonstratedCapability records that do not carry rawSupportSum.
 */
export function invertDefaultCalibrationFunction(
  confidence: number,
  scale: number = DEFAULT_CALIBRATION_SCALE
): number {
  if (scale <= 0) {
    throw new Error(`Calibration scale κ must be strictly positive, received: ${scale}`);
  }
  if (confidence <= 0) return 0;
  const safeConfidence = Math.min(1 - Number.EPSILON, confidence);
  return -scale * Math.log(1 - safeConfidence);
}

export interface ProjectedCapabilityDecayResult {
  skillId: string;
  elapsedYears: number;
  lambdaUsed: number;
  calibrationScale: number;
  decayMultiplier: number;
  rawSupportBefore: number;
  rawSupportAfter: number;
  confidenceBefore: number;
  confidenceAfter: number;
  assessedLevelAfter: SkillProficiencyLevel;
}

export interface ProjectCapabilityDecayOptions {
  lambdaDecay?: number;
  calibrationScale?: number;
  calibrationFunction?: (x: number) => number;
}

/**
 * Projects a DemonstratedCapability forward in time by Δt years by applying
 * exponential temporal decay to the PRE-CALIBRATION raw support sum, then
 * re-applying the nonlinear calibration function Ψ(x):
 *
 *   x' = x · exp(-λ · Δt)
 *   σ' = Ψ(x') = 1 - exp(-x' / κ)
 *
 * Because exp(-λ · (a + Δt)) = exp(-λ · Δt) · exp(-λ · a), scaling the
 * aggregated raw support sum is mathematically identical to re-evaluating
 * every underlying evidence item at t_ref + Δt (under that skill's λ).
 */
export function projectCapabilityConfidenceDecay(
  capability: DemonstratedCapability,
  elapsedYears: number,
  options: ProjectCapabilityDecayOptions = {}
): ProjectedCapabilityDecayResult {
  const lambda = options.lambdaDecay ?? capability.decayLambda ?? DEFAULT_LAMBDA_DECAY;
  const scale = options.calibrationScale ?? capability.calibrationScale ?? DEFAULT_CALIBRATION_SCALE;
  const psi = options.calibrationFunction ?? ((x: number) => defaultCalibrationFunction(x, scale));

  const deltaT = Math.max(0, elapsedYears);
  const decayMultiplier = calculateTemporalDecay(deltaT, lambda);

  const rawSupportBefore =
    capability.rawSupportSum !== undefined && Number.isFinite(capability.rawSupportSum)
      ? Math.max(0, capability.rawSupportSum)
      : invertDefaultCalibrationFunction(capability.confidenceScore, scale);

  const rawSupportAfter = rawSupportBefore * decayMultiplier;
  const confidenceAfter = Math.max(0, Math.min(1, psi(rawSupportAfter)));

  return {
    skillId: capability.skillId,
    elapsedYears: deltaT,
    lambdaUsed: lambda,
    calibrationScale: scale,
    decayMultiplier,
    rawSupportBefore,
    rawSupportAfter,
    confidenceBefore: capability.confidenceScore,
    confidenceAfter,
    assessedLevelAfter: confidenceToProficiencyLevel(confidenceAfter),
  };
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

    // Validate and clamp input factors
    const v = Math.max(0, Math.min(1, source.verifiabilityScore));
    const r = Math.max(0, Math.min(1, link.relevanceScore));
    const w = link.weight > 0 ? link.weight : 1.0;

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

  const lambdaUsed = options.lambdaDecay ?? DEFAULT_LAMBDA_DECAY;

  return {
    id: `capability-${skillId}`,
    skillId,
    skillName,
    category,
    assessedLevel: confidenceToProficiencyLevel(result.aggregatedConfidence),
    confidenceScore: result.aggregatedConfidence,
    evidenceCount: result.evidenceSampleCount,
    evidenceIds: evidenceItems.map((e) => e.source.id),
    lastEvidenceTimestamp: lastTimestamp,
    isDrifting: result.temporalDecayFactor < 0.5,
    rawSupportSum: result.rawSupportSum,
    calibrationScale: result.calibrationScale,
    decayLambda: lambdaUsed,
  };
}
