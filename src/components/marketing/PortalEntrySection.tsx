import React from 'react';
import { Badge, Button, Card, SectionHeading } from '@/components/ui';
import styles from './marketing.module.css';

export function PortalEntrySection() {
  return (
    <section id="portals" className={styles.section} aria-labelledby="portals-heading">
      <div className={styles.container}>
        <SectionHeading
          eyebrow="Explore the Platform"
          eyebrowTone="purple"
          title="Two Workspaces, One Clear Direction"
          subtitle="Try the interactive preview today using sample profiles. Real user accounts, file uploads, and live job listings are not active yet."
          align="center"
        />

        <div className={styles.portalsGrid}>
          {/* Candidate Portal entry card */}
          <Card padding="none" variant="elevated" className={styles.portalCard}>
            <div className={styles.portalMockHeader} aria-hidden="true">
              <div className={styles.portalMockTop}>
                <span className={styles.chromePath}>Candidate Workspace</span>
                <Badge tone="teal">Interactive Demo</Badge>
              </div>
              <div className={styles.portalMockRows}>
                <div className={styles.mockProductRow}>
                  <span className={styles.mockProductLabel}>My Skills</span>
                  <div className={styles.mockPillRow}>
                    <span className={styles.mockChipSuccess}>Strong</span>
                    <span className={styles.mockChipWarn}>Developing</span>
                  </div>
                </div>
                <div className={styles.mockProductRow}>
                  <span className={styles.mockProductLabel}>Next Focus</span>
                  <span className={styles.mockHintText}>Build a hands-on Kubernetes project</span>
                </div>
                <div className={styles.mockProductRow}>
                  <span className={styles.mockProductLabel}>Career Growth</span>
                  <span className={styles.mockChipBrand}>6-month preview</span>
                </div>
              </div>
            </div>

            <div className={styles.portalBody}>
              <div className={styles.portalHeadingRow}>
                <h3 className={styles.portalTitle}>Candidate Portal</h3>
                <Badge tone="warning">No Real Accounts Yet</Badge>
              </div>
              <p className={styles.portalDesc}>
                An interactive preview where students and job seekers explore strengths, skill
                gaps, sample target roles, and learning plans using synthetic profiles.
              </p>
              <ul className={styles.portalList}>
                <li className={styles.portalListItem}><span className={styles.portalBullet} />Explore your strengths</li>
                <li className={styles.portalListItem}><span className={styles.portalBullet} />See missing skills clearly</li>
                <li className={styles.portalListItem}><span className={styles.portalBullet} />Compare target roles</li>
                <li className={styles.portalListItem}><span className={styles.portalBullet} />Plan future progress</li>
              </ul>
              <div className={styles.portalFooter}>
                <span className={styles.portalDisclosure}>
                  Interactive demo only — accounts &amp; uploads coming later
                </span>
                <Button href="/app" variant="primary" size="sm">
                  Open Candidate Preview →
                </Button>
              </div>
            </div>
          </Card>

          {/* Admin Portal entry card */}
          <Card padding="none" variant="elevated" className={styles.portalCard}>
            <div className={styles.portalMockHeader} aria-hidden="true">
              <div className={styles.portalMockTop}>
                <span className={styles.chromePath}>Admin Workspace</span>
                <Badge tone="purple">Planned Preview</Badge>
              </div>
              <div className={styles.portalMockRows}>
                <div className={styles.mockProductRow}>
                  <span className={styles.mockProductLabel}>Career Roles</span>
                  <span className={styles.mockHintText}>Manage role templates &amp; expectations</span>
                </div>
                <div className={styles.mockProductRow}>
                  <span className={styles.mockProductLabel}>Skill Catalog</span>
                  <span className={styles.mockHintText}>Keep categories &amp; skills organized</span>
                </div>
                <div className={styles.mockProductRow}>
                  <span className={styles.mockProductLabel}>Insights</span>
                  <span className={styles.mockChipPurple}>Program overview</span>
                </div>
              </div>
            </div>

            <div className={styles.portalBody}>
              <div className={styles.portalHeadingRow}>
                <h3 className={styles.portalTitle}>Admin Portal</h3>
                <Badge tone="warning">Coming Soon</Badge>
              </div>
              <p className={styles.portalDesc}>
                A planned workspace for career coaches, universities, and program teams to
                organize role frameworks and review readiness insights once accounts launch.
              </p>
              <ul className={styles.portalList}>
                <li className={styles.portalListItem}><span className={styles.portalBullet} />Manage career roles</li>
                <li className={styles.portalListItem}><span className={styles.portalBullet} />Organize skill libraries</li>
                <li className={styles.portalListItem}><span className={styles.portalBullet} />Review sample profiles</li>
                <li className={styles.portalListItem}><span className={styles.portalBullet} />View program insights</li>
              </ul>
              <div className={styles.portalFooter}>
                <span className={styles.portalDisclosure}>
                  Preview page only — accounts &amp; live data not active yet
                </span>
                <Button href="/admin" variant="outline" size="sm">
                  Preview Admin Portal →
                </Button>
              </div>
            </div>
          </Card>
        </div>
      </div>
    </section>
  );
}
