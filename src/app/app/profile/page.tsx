'use client';

import React from 'react';
import { Badge, Card } from '@/components/ui';
import { useCandidate } from '@/components/portal/CandidateContext';
import { TechnicalDetails } from '@/components/portal/PortalVisuals';
import { getSkillLevelMeta } from '@/components/portal/guidance';
import { formatDate } from '@/lib/dashboardUtils';
import styles from '@/components/portal/portal.module.css';

export default function CandidateProfilePage() {
  const { selectedCandidate } = useCandidate();
  const { candidate, twin } = selectedCandidate;

  return (
    <>
      <div className={styles.pageHeader}>
        <div>
          <div style={{ display: 'flex', gap: '0.5rem', flexWrap: 'wrap', marginBottom: '0.4rem' }}>
            <Badge tone="brand">Sample Profile</Badge>
            <Badge tone="neutral">{selectedCandidate.tier}</Badge>
          </div>
          <h1 className={styles.pageTitle}>{candidate.fullName}</h1>
          <p className={styles.pageSubtitle}>{candidate.summary}</p>
        </div>
      </div>

      <div className={styles.disclosureNote} role="note">
        <span className={styles.disclosureStrong}>Demo Mode:</span>
        <span>
          This is a read-only sample profile used to demonstrate CareerTwin AI. Sign-in, profile
          editing, and saving personal information are not active yet.
        </span>
      </div>

      <div className={styles.grid2}>
        {/* Listed Skills */}
        <Card padding="md" className={styles.stack}>
          <div className={styles.rowBetween}>
            <div>
              <h2 className={styles.cardTitle}>Skills You’ve Listed ({candidate.declaredSkills.length})</h2>
              <p className={styles.cardSubtitle}>Listing a skill helps start your profile — projects prove it</p>
            </div>
          </div>

          <div className={styles.tableWrap}>
            <div className={styles.tableScroll}>
              <table className={styles.table} style={{ minWidth: '400px' }}>
                <thead>
                  <tr>
                    <th>Skill</th>
                    <th>Self-Rated</th>
                    <th>Proof Status</th>
                  </tr>
                </thead>
                <tbody>
                  {candidate.declaredSkills.map((skill) => {
                    const demo = twin.demonstratedCapabilities.find((c) => c.skillId === skill.id);
                    const meta = getSkillLevelMeta(demo?.confidenceScore ?? 0, Boolean(demo));
                    return (
                      <tr key={skill.id}>
                        <td>
                          <div style={{ fontWeight: 600, color: 'var(--text-primary)' }}>{skill.name}</div>
                          {skill.yearsOfExperience !== undefined && (
                            <div style={{ fontSize: '0.72rem', color: 'var(--text-muted)' }}>
                              {skill.yearsOfExperience} {skill.yearsOfExperience === 1 ? 'year' : 'years'} listed
                            </div>
                          )}
                        </td>
                        <td style={{ textTransform: 'capitalize' }}>{skill.selfAssessedLevel}</td>
                        <td>
                          <Badge tone={meta.tone}>{meta.label}</Badge>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </div>
        </Card>

        {/* Career Goal & Education */}
        <div className={styles.stack}>
          <Card padding="md" className={styles.stack}>
            <h2 className={styles.cardTitle}>Career Goal</h2>
            {candidate.careerGoals.length === 0 ? (
              <div className={styles.emptyState}>
                <span>No career goal is set for this sample profile yet.</span>
              </div>
            ) : (
              candidate.careerGoals.map((goal, idx) => (
                <div key={`${goal.targetRoleTitle}-${idx}`} className={styles.stack}>
                  <div className={styles.rowBetween}>
                    <strong style={{ color: 'var(--text-primary)', fontSize: '1rem' }}>
                      {goal.targetRoleTitle}
                    </strong>
                    <Badge tone="purple">Target: {goal.timeHorizonMonths} months</Badge>
                  </div>
                  <p style={{ fontSize: '0.82rem', color: 'var(--text-secondary)' }}>
                    Priority focus areas:
                  </p>
                  <div className={styles.chipList}>
                    {goal.prioritySkillIds.map((id) => (
                      <Badge key={id} tone="brand">
                        {id.replace('skill-', '').replace(/-/g, ' ')}
                      </Badge>
                    ))}
                  </div>
                </div>
              ))
            )}
          </Card>

          <Card padding="md" className={styles.stack}>
            <h2 className={styles.cardTitle}>Education</h2>
            {candidate.education.length === 0 ? (
              <div className={styles.emptyState}>
                <span>No education details are listed yet.</span>
              </div>
            ) : (
              candidate.education.map((edu) => (
                <div key={edu.id}>
                  <div style={{ fontWeight: 700, color: 'var(--text-primary)', fontSize: '0.94rem' }}>
                    {edu.degree} in {edu.fieldOfStudy}
                  </div>
                  <div style={{ fontSize: '0.82rem', color: 'var(--text-secondary)' }}>
                    {edu.institution} • Graduated {edu.graduationYear}
                  </div>
                </div>
              ))
            )}
          </Card>
        </div>
      </div>

      {/* Projects */}
      <Card padding="md" className={styles.stack}>
        <div className={styles.rowBetween}>
          <div>
            <h2 className={styles.cardTitle}>Projects &amp; Practical Work ({candidate.projects.length})</h2>
            <p className={styles.cardSubtitle}>Hands-on projects are the strongest way to prove your skills</p>
          </div>
          <Badge tone="teal">{candidate.evidenceList.length} proof items</Badge>
        </div>
        {candidate.projects.length === 0 ? (
          <div className={styles.emptyState}>
            <span className={styles.emptyTitle}>No projects added yet</span>
            <span>Adding real projects turns listed skills into proven strengths.</span>
          </div>
        ) : (
          <div className={styles.grid2}>
            {candidate.projects.map((proj) => (
              <Card key={proj.id} padding="sm" className={styles.stack}>
                <div className={styles.rowBetween}>
                  <strong style={{ color: 'var(--text-primary)', fontSize: '0.94rem' }}>
                    {proj.title}
                  </strong>
                  <Badge tone="neutral">{proj.role}</Badge>
                </div>
                <p style={{ fontSize: '0.84rem', color: 'var(--text-secondary)', lineHeight: 1.5 }}>
                  {proj.description}
                </p>
                <div className={styles.chipList}>
                  {proj.technologiesUsed.map((tech) => (
                    <Badge key={tech} tone="brand">{tech}</Badge>
                  ))}
                </div>
                <span style={{ fontSize: '0.74rem', color: 'var(--text-muted)' }}>
                  Backed by {proj.evidenceIds.length} supporting{' '}
                  {proj.evidenceIds.length === 1 ? 'artifact' : 'artifacts'}
                </span>
              </Card>
            ))}
          </div>
        )}
      </Card>

      <div className={styles.grid2}>
        <Card padding="md" className={styles.stack}>
          <h2 className={styles.cardTitle}>Certificates ({candidate.certifications.length})</h2>
          {candidate.certifications.length === 0 ? (
            <div className={styles.emptyState}>
              <span className={styles.emptyTitle}>No certificates listed</span>
              <span>Certificates can support your skills alongside real project work.</span>
            </div>
          ) : (
            candidate.certifications.map((cert) => (
              <div key={cert.id}>
                <strong style={{ color: 'var(--text-primary)', fontSize: '0.92rem' }}>
                  {cert.name}
                </strong>
                <div style={{ fontSize: '0.8rem', color: 'var(--text-secondary)' }}>
                  {cert.issuingOrganization} • Earned {formatDate(cert.issuedDate)}
                </div>
              </div>
            ))
          )}
        </Card>

        <Card padding="md" className={styles.stack}>
          <h2 className={styles.cardTitle}>Work Experience</h2>
          <div className={styles.emptyState}>
            <span className={styles.emptyTitle}>No work experience listed</span>
            <span>
              This sample profile focuses on skills and projects only. Real job history is never
              made up.
            </span>
          </div>
        </Card>
      </div>

      <TechnicalDetails>
        <div className={styles.formulaBox}>
          Fixture ID: {candidate.id} • Twin ID: {twin.id} • Updated: {candidate.updatedAt}
        </div>
        {candidate.projects.length > 0 && (
          <div style={{ fontSize: '0.76rem', color: 'var(--text-muted)' }}>
            Project evidence links:{' '}
            {candidate.projects.map((p) => `${p.id} [${p.evidenceIds.join(', ')}]`).join(' • ')}
          </div>
        )}
      </TechnicalDetails>
    </>
  );
}
