'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { BrandLogo, ThemeToggle } from '@/components/ui';
import { useCandidate } from './CandidateContext';
import styles from './portal.module.css';

interface NavItem {
  href: string;
  label: string;
  exact?: boolean;
  icon: React.ReactNode;
}

const PORTAL_NAV: NavItem[] = [
  {
    href: '/app',
    label: 'Overview',
    exact: true,
    icon: (
      <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
        <rect x="3" y="3" width="7" height="7" rx="1.5" />
        <rect x="14" y="3" width="7" height="7" rx="1.5" />
        <rect x="3" y="14" width="7" height="7" rx="1.5" />
        <rect x="14" y="14" width="7" height="7" rx="1.5" />
      </svg>
    ),
  },
  {
    href: '/app/profile',
    label: 'My Profile',
    icon: (
      <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
        <circle cx="12" cy="8" r="4" />
        <path d="M5 20a7 7 0 0 1 14 0" />
      </svg>
    ),
  },
  {
    href: '/app/capabilities',
    label: 'My Skills',
    icon: (
      <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
        <path d="M12 3l8 4v5c0 5-3.5 8-8 9-4.5-1-8-4-8-9V7l8-4z" />
        <path d="M9 12l2 2 4-4" />
      </svg>
    ),
  },
  {
    href: '/app/gaps',
    label: 'Skill Gaps',
    icon: (
      <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
        <path d="M4 19h16M7 15V9M12 15V5M17 15v-3" />
      </svg>
    ),
  },
  {
    href: '/app/opportunities',
    label: 'Opportunities',
    icon: (
      <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
        <circle cx="7" cy="7" r="3" />
        <circle cx="17" cy="17" r="3" />
        <path d="M9.5 9.5l5 5M14 7h3v3" />
      </svg>
    ),
  },
  {
    href: '/app/simulator',
    label: 'What-If Planner',
    icon: (
      <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
        <path d="M12 3l1.9 5.8L20 11l-6.1 2.2L12 19l-1.9-5.8L4 11l6.1-2.2z" />
      </svg>
    ),
  },
  {
    href: '/app/history',
    label: 'My Progress',
    icon: (
      <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
        <circle cx="12" cy="12" r="9" />
        <path d="M12 7v5l3 2" />
      </svg>
    ),
  },
];

export function PortalShell({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const [drawerOpen, setDrawerOpen] = useState(false);

  const {
    candidates,
    opportunities,
    selectedCandidateId,
    setSelectedCandidateId,
    selectedOpportunityId,
    setSelectedOpportunityId,
  } = useCandidate();

  const isActive = (item: NavItem) =>
    item.exact ? pathname === item.href : pathname === item.href || pathname.startsWith(`${item.href}/`);

  const renderNavItems = (onNavigate?: () => void) => (
    <div>
      <div className={styles.navSectionLabel}>Career Guide</div>
      <ul className={styles.navList}>
        {PORTAL_NAV.map((item) => {
          const active = isActive(item);
          return (
            <li key={item.href}>
              <Link
                href={item.href}
                className={`${styles.navLink} ${active ? styles.navLinkActive : ''}`}
                aria-current={active ? 'page' : undefined}
                onClick={onNavigate}
              >
                {item.icon}
                <span>{item.label}</span>
              </Link>
            </li>
          );
        })}
      </ul>
    </div>
  );

  const renderFooterLinks = (onNavigate?: () => void) => (
    <div className={styles.sidebarFooter}>
      <Link href="/research" className={styles.utilityLink} onClick={onNavigate}>
        <span>Research Dashboard</span>
        <span aria-hidden="true">↗</span>
      </Link>
      <Link href="/" className={styles.utilityLink} onClick={onNavigate}>
        <span>Public Website</span>
        <span aria-hidden="true">←</span>
      </Link>
    </div>
  );

  return (
    <div className={styles.shell}>
      {/* Desktop Sidebar */}
      <aside className={styles.sidebar} aria-label="Candidate portal navigation">
        <div className={styles.sidebarBrand}>
          <BrandLogo href="/" size="sm" />
          <span className={styles.demoBanner}>
            <span className={styles.demoDot} aria-hidden="true" />
            Research Demo — Synthetic Data
          </span>
        </div>
        {renderNavItems()}
        {renderFooterLinks()}
      </aside>

      {/* Mobile Drawer */}
      <div
        className={`${styles.drawerOverlay} ${drawerOpen ? styles.drawerOverlayOpen : ''}`}
        onClick={() => setDrawerOpen(false)}
        aria-hidden={!drawerOpen}
      >
        <div
          className={styles.drawerPanel}
          role="dialog"
          aria-modal="true"
          aria-label="Portal navigation drawer"
          onClick={(e) => e.stopPropagation()}
        >
          <div className={styles.drawerHeader}>
            <BrandLogo href="/" size="sm" />
            <button
              type="button"
              className={styles.drawerCloseBtn}
              aria-label="Close navigation menu"
              onClick={() => setDrawerOpen(false)}
            >
              ✕
            </button>
          </div>
          <span className={styles.demoBanner}>
            <span className={styles.demoDot} aria-hidden="true" />
            Research Demo — Synthetic Data
          </span>
          {renderNavItems(() => setDrawerOpen(false))}
          {renderFooterLinks(() => setDrawerOpen(false))}
        </div>
      </div>

      {/* Main Column */}
      <div className={styles.mainColumn}>
        <header className={styles.topbar}>
          <div className={styles.topbarLeft}>
            <button
              type="button"
              className={styles.mobileMenuBtn}
              aria-label="Open navigation menu"
              onClick={() => setDrawerOpen(true)}
            >
              <svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" aria-hidden="true">
                <path d="M4 7h16M4 12h16M4 17h16" />
              </svg>
            </button>

            <div className={styles.topbarSelectors}>
              <label className={styles.selectWrap}>
                <span className={styles.selectLabel}>Demo Profile</span>
                <select
                  className={styles.selectInput}
                  value={selectedCandidateId}
                  onChange={(e) => setSelectedCandidateId(e.target.value)}
                  aria-label="Select synthetic demo profile"
                >
                  {candidates.map((cand) => (
                    <option key={cand.id} value={cand.id}>
                      {cand.label}
                    </option>
                  ))}
                </select>
              </label>

              <label className={styles.selectWrap}>
                <span className={styles.selectLabel}>Target Role</span>
                <select
                  className={styles.selectInput}
                  value={selectedOpportunityId}
                  onChange={(e) => setSelectedOpportunityId(e.target.value)}
                  aria-label="Select target career role"
                >
                  {opportunities.map((opp) => (
                    <option key={opp.id} value={opp.id}>
                      {opp.title}
                    </option>
                  ))}
                </select>
              </label>
            </div>
          </div>

          <div className={styles.topbarRight}>
            <ThemeToggle compact />
          </div>
        </header>

        <main className={styles.content}>{children}</main>
      </div>
    </div>
  );
}
