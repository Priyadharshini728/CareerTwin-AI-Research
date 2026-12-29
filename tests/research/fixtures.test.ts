import { describe, it, expect } from 'vitest';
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
import { RESEARCH_SKILLS } from '@/research/fixtures/skills';
import { buildCareerTwinFromCandidate } from '@/research/builder';
import { toJoinedEvidenceItem } from '@/types/research';

describe('Research Fixtures Validation Suite', () => {
  describe('Taxonomy Skills', () => {
    it('defines valid non-negative decay velocity parameters', () => {
      for (const skill of Object.values(RESEARCH_SKILLS)) {
        expect(skill.id).toMatch(/^skill-/);
        expect(skill.name).toBeTruthy();
        expect(skill.domainSkillVelocityLambda).toBeGreaterThan(0);
      }
    });
  });

  describe('Candidate Fixtures', () => {
    it('validates Candidate A (Declared Only): exactly zero evidence artifacts', () => {
      expect(CANDIDATE_A_DECLARED_ONLY.declaredSkills).toHaveLength(5);
      expect(CANDIDATE_A_DECLARED_ONLY.evidenceList).toHaveLength(0);

      const twin = buildCareerTwinFromCandidate(CANDIDATE_A_DECLARED_ONLY, {
        referenceTimestamp: EXPERIMENT_REFERENCE_TIMESTAMP,
      });

      expect(twin.declaredSkills).toHaveLength(5);
      expect(twin.demonstratedCapabilities).toHaveLength(0);
    });

    it('validates Candidate B (Moderate Evidence): intermediate verifiability', () => {
      expect(CANDIDATE_B_MODERATE_EVIDENCE.evidenceList.length).toBeGreaterThan(0);

      for (const ev of CANDIDATE_B_MODERATE_EVIDENCE.evidenceList) {
        expect(ev.verifiabilityScore).toBeGreaterThanOrEqual(0.40);
        expect(ev.verifiabilityScore).toBeLessThanOrEqual(0.75);
      }
    });

    it('validates Candidate C (Strong Evidence): high verifiability artifacts', () => {
      expect(CANDIDATE_C_STRONG_EVIDENCE.evidenceList.length).toBeGreaterThan(0);

      const avgV =
        CANDIDATE_C_STRONG_EVIDENCE.evidenceList.reduce((s, e) => s + e.verifiabilityScore, 0) /
        CANDIDATE_C_STRONG_EVIDENCE.evidenceList.length;

      expect(avgV).toBeGreaterThan(0.85);

      const twinC = buildCareerTwinFromCandidate(CANDIDATE_C_STRONG_EVIDENCE, {
        referenceTimestamp: EXPERIMENT_REFERENCE_TIMESTAMP,
      });

      expect(twinC.demonstratedCapabilities.length).toBe(4);
      for (const cap of twinC.demonstratedCapabilities) {
        expect(cap.confidenceScore).toBeGreaterThan(0.40);
      }
    });

    it('validates Candidate D (Stale Evidence): exact temporal pair of Candidate C', () => {
      expect(CANDIDATE_D_STALE_EVIDENCE.evidenceList).toHaveLength(
        CANDIDATE_C_STRONG_EVIDENCE.evidenceList.length
      );

      // Verify that all evidence in D is exactly 5 years older than reference
      for (const ev of CANDIDATE_D_STALE_EVIDENCE.evidenceList) {
        expect(ev.recordedAt).toBe('2021-06-01T00:00:00.000Z');
      }
    });

    it('validates Candidate B 2025 snapshot fixture has no future-dated evidence', () => {
      const snap1Ms = new Date(LONGITUDINAL_SNAPSHOT_1_TIMESTAMP).getTime();
      expect(CANDIDATE_B_SNAPSHOT_2025.evidenceList).toHaveLength(
        CANDIDATE_B_MODERATE_EVIDENCE.evidenceList.length
      );
      for (const ev of CANDIDATE_B_SNAPSHOT_2025.evidenceList) {
        const recMs = new Date(ev.recordedAt).getTime();
        expect(recMs).toBeLessThanOrEqual(snap1Ms);
      }
      for (const cert of CANDIDATE_B_SNAPSHOT_2025.certifications) {
        expect(new Date(cert.issuedDate).getTime()).toBeLessThanOrEqual(snap1Ms);
      }
    });

    it('maps EvidenceLink weight and relevanceScore without semantic inversion', () => {
      const sample = CANDIDATE_B_MODERATE_EVIDENCE.evidenceList.find(
        (ev) => ev.weight !== ev.relevanceScore
      )!;
      expect(sample).toBeDefined();
      const joined = toJoinedEvidenceItem(sample);
      expect(joined.link.weight).toBe(sample.weight);
      expect(joined.link.relevanceScore).toBe(sample.relevanceScore);
    });
  });

  describe('Target Opportunity Fixtures', () => {
    const opps = [
      OPPORTUNITY_SENIOR_BACKEND,
      OPPORTUNITY_CLOUD_PLATFORM,
      OPPORTUNITY_DATA_SYSTEMS,
    ];

    it('defines valid requirement thresholds in [0, 1] and positive weights', () => {
      for (const opp of opps) {
        expect(opp.id).toMatch(/^opp-/);
        expect(opp.requirements.length).toBeGreaterThan(0);

        for (const req of opp.requirements) {
          expect(req.requiredThreshold).toBeGreaterThan(0);
          expect(req.requiredThreshold).toBeLessThanOrEqual(1);
          expect(req.weight).toBeGreaterThan(0);
        }
      }
    });
  });
});
