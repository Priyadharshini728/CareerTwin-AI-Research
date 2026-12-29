import React from 'react';
import { Badge, Button } from '@/components/ui';
import { CANDIDATE_WRAPPERS, RESEARCH_OPPORTUNITIES } from '@/lib/researchData';
import { getReadinessMeta, getSkillLevelMeta } from '@/components/portal/guidance';
import styles from './marketing.module.css';

export function HeroSection() {
  // Real deterministic synthetic fixture (Candidate C vs Senior Distributed Systems Engineer)
  const candC = CANDIDATE_WRAPPERS[2];
  const backendOpp = RESEARCH_OPPORTUNITIES[0];
  const evalBackend = candC.evaluations[backendOpp.id];
  const readiness = evalBackend?.readiness.overallMatchScore ?? 0;
  const readinessMeta = getReadinessMeta(readiness);

  const capBySkill = new Map(
    candC.twin.demonstratedCapabilities.map((c) => [c.skillId, c])
  );

  // Derive top skills, demonstrated count, and next improvement area directly from engine outputs
  const skillRows = candC.candidate.declaredSkills
    .map((decl) => {
      const cap = capBySkill.get(decl.id);
      const score = cap?.confidenceScore ?? 0;
      const evidenceCount = cap?.evidenceIds?.length ?? 0;
      const meta = getSkillLevelMeta(score, evidenceCount > 0);
      return {
        id: decl.id,
        name: decl.name,
        score,
        level: meta.label,
        tone: meta.tone,
        barVariant: meta.barVariant,
        evidenceCount,
      };
    })
    .sort((a, b) => b.score - a.score);

  const strongestSkills = skillRows.slice(0, 3);
  const demonstratedCount = skillRows.filter((s) => s.evidenceCount > 0).length;
  const nextGap = skillRows[skillRows.length - 1];

  const radius = 20;
  const circumference = 2 * Math.PI * radius;
  const dashOffset = circumference * (1 - Math.max(0, Math.min(1, readiness)));

  return (
    <section id="top" className={styles.hero} aria-label="Hero">
      <div className={styles.heroGridPattern} aria-hidden="true" />
      <div className={styles.heroBackdrop} aria-hidden="true" />

      <div className={`${styles.container} ${styles.heroGrid}`}>
        <div className={styles.heroCopy}>
          <div className={styles.heroBadgeRow}>
            <span className={styles.heroCredPill}>
              <span className={styles.metaDot} aria-hidden="true" />
              <span>Evidence-Based Career Guidance</span>
            </span>
          </div>

          <h1 className={styles.heroTitle}>
            Your Skills Tell a Story.{' '}
            <span className={styles.heroTitleAccent}>Let&apos;s Show the World.</span>
          </h1>

          <p className={styles.heroSubtitle}>
            CareerTwin AI helps you understand your strengths, prove your capabilities through
            real project evidence, discover the skills you&apos;re missing, and plan your next
            career move.
          </p>

          <div className={styles.heroCtas}>
            <Button href="/app" variant="primary" size="lg">
              Explore Your Career Twin →
            </Button>
            <Button href="#how-it-works" variant="secondary" size="lg">
              Discover How It Works
            </Button>
          </div>

          <div className={styles.heroMetaStrip}>
            <span className={styles.heroMetaItem}>
              <span className={styles.metaDot} aria-hidden="true" />
              Interactive demo using sample profiles
            </span>
            <span className={styles.heroMetaItem}>No sign-up required</span>
            <span className={styles.heroMetaItem}>Accounts &amp; uploads coming later</span>
          </div>
        </div>

        {/* Modern SaaS Career Dashboard Preview (real synthetic Candidate C data) */}
        <aside
          className={styles.heroWindow}
          aria-label="CareerTwin career dashboard preview using a synthetic sample profile"
        >
          <div className={styles.windowChrome}>
            <div className={styles.chromeLeft}>
              <div className={styles.windowDots} aria-hidden="true">
                <span className={styles.dot} />
                <span className={styles.dot} />
                <span className={styles.dot} />
              </div>
              <span className={styles.chromePath}>CareerTwin · Overview</span>
            </div>
            <Badge tone="teal">Sample Profile</Badge>
          </div>

          <div className={styles.heroWindowBody}>
            <div className={styles.miniRail} aria-hidden="true">
              <span className={`${styles.railIcon} ${styles.railIconActive}`}>
                <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                  <rect x="3" y="3" width="7" height="7" rx="1.5" />
                  <rect x="14" y="3" width="7" height="7" rx="1.5" />
                  <rect x="3" y="14" width="7" height="7" rx="1.5" />
                  <rect x="14" y="14" width="7" height="7" rx="1.5" />
                </svg>
              </span>
              <span className={styles.railIcon}>
                <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                  <path d="M12 3l8 4v5c0 5-3.5 8-8 9-4.5-1-8-4-8-9V7l8-4z" />
                </svg>
              </span>
              <span className={styles.railIcon}>
                <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                  <path d="M4 19h16M7 15V9M12 15V5M17 15v-3" />
                </svg>
              </span>
              <span className={styles.railIcon}>
                <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                  <circle cx="12" cy="12" r="9" />
                  <path d="M12 7v5l3 2" />
                </svg>
              </span>
            </div>

            <div className={styles.heroAppMain}>
              {/* Career Direction Header */}
              <div className={styles.heroAppHeader}>
                <div>
                  <span className={styles.previewEyebrow}>Career direction</span>
                  <div className={styles.heroAppTitle}>{backendOpp.title}</div>
                </div>
                <Badge tone={readinessMeta.tone}>{readinessMeta.label}</Badge>
              </div>

              {/* Friendly Summary Row */}
              <div className={styles.heroSummaryRow}>
                <div className={styles.heroGaugeCard}>
                  <svg width="48" height="48" viewBox="0 0 48 48" aria-hidden="true">
                    <circle cx="24" cy="24" r={radius} fill="none" stroke="var(--bg-tertiary)" strokeWidth="4.5" />
                    <circle
                      cx="24"
                      cy="24"
                      r={radius}
                      fill="none"
                      stroke="url(#heroGaugeGrad)"
                      strokeWidth="4.5"
                      strokeLinecap="round"
                      strokeDasharray={circumference}
                      strokeDashoffset={dashOffset}
                      transform="rotate(-90 24 24)"
                    />
                    <defs>
                      <linearGradient id="heroGaugeGrad" x1="0" y1="0" x2="1" y2="1">
                        <stop offset="0%" stopColor="var(--brand-primary)" />
                        <stop offset="100%" stopColor="var(--brand-teal)" />
                      </linearGradient>
                    </defs>
                  </svg>
                  <div>
                    <div className={styles.miniKpiLabel}>Role Readiness</div>
                    <div className={styles.heroFriendlyStat}>{readinessMeta.label}</div>
                    <div className={styles.miniKpiSub}>Strong project backing</div>
                  </div>
                </div>

                <div className={styles.miniKpi}>
                  <span className={styles.miniKpiLabel}>Skills you&apos;ve demonstrated</span>
                  <span className={styles.heroFriendlyStat} style={{ color: 'var(--brand-primary)' }}>
                    {demonstratedCount} of {skillRows.length} proven
                  </span>
                  <span className={styles.miniKpiSub}>
                    {candC.candidate.evidenceList.length} project artifacts linked
                  </span>
                </div>
              </div>

              {/* Strongest Skills */}
              <div className={styles.heroSkillSection}>
                <div className={styles.previewEyebrow}>Your strongest skills</div>
                <div className={styles.skillMeterList}>
                  {strongestSkills.map((skill) => {
                    const fillClass =
                      skill.barVariant === 'teal'
                        ? styles.meterFillTeal
                        : skill.barVariant === 'warn'
                          ? styles.meterFillMuted
                          : styles.meterFillError;
                    return (
                      <div key={skill.id} className={styles.skillMeterRow}>
                        <div className={styles.skillMeterHeader}>
                          <span className={styles.skillMeterName}>{skill.name}</span>
                          <Badge tone={skill.tone}>{skill.level}</Badge>
                        </div>
                        <div className={styles.meterTrack}>
                          <div className={styles.meterClip}>
                            <div
                              className={fillClass}
                              style={{ width: `${Math.max(skill.score > 0 ? 6 : 0, Math.min(100, skill.score * 100))}%` }}
                            />
                          </div>
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>

              {/* Next Improvement Area */}
              {nextGap && (
                <div className={styles.heroNextCard}>
                  <span className={styles.heroNextIcon} aria-hidden="true">
                    <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                      <path d="M12 3l1.9 5.8L20 11l-6.1 2.2L12 19l-1.9-5.8L4 11l6.1-2.2z" />
                    </svg>
                  </span>
                  <div className={styles.heroNextBody}>
                    <span className={styles.previewEyebrow}>Your next improvement area</span>
                    <div className={styles.heroNextTitle}>
                      {nextGap.name} — <span className={styles.heroNextMuted}>{nextGap.level}</span>
                    </div>
                    <p className={styles.heroNextHint}>
                      Add a hands-on project to turn this into a proven strength.
                    </p>
                  </div>
                </div>
              )}

              <div className={styles.previewFooterNote}>
                <span>Interactive preview using a synthetic sample profile</span>
                <span>Not a real user account</span>
              </div>
            </div>
          </div>
        </aside>
      </div>
    </section>
  );
}
