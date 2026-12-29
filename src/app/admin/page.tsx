import React from 'react';
import {
  Badge,
  BrandLogo,
  Button,
  Card,
  SectionHeading,
  ThemeToggle,
} from '@/components/ui';

export default function AdminPortalPreviewPage() {
  return (
    <div style={{ minHeight: '100vh', background: 'var(--bg-primary)', color: 'var(--text-primary)' }}>
      <header style={{ borderBottom: '1px solid var(--border)', background: 'var(--surface)' }}>
        <div
          style={{
            maxWidth: '960px',
            margin: '0 auto',
            padding: '0.9rem 1.5rem',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            gap: '1rem',
          }}
        >
          <BrandLogo href="/" />
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
            <Button href="/" variant="ghost" size="sm">← Home</Button>
            <ThemeToggle compact />
          </div>
        </div>
      </header>

      <main style={{ maxWidth: '960px', margin: '0 auto', padding: '4rem 1.5rem' }}>
        <Card padding="lg" variant="elevated">
          <div style={{ display: 'flex', flexDirection: 'column', gap: '1.25rem' }}>
            <div style={{ display: 'flex', gap: '0.5rem', flexWrap: 'wrap' }}>
              <Badge tone="purple">Admin Portal • /admin</Badge>
              <Badge tone="warning">Upcoming Demo Experience</Badge>
            </div>
            <SectionHeading
              as="h1"
              title="Admin Portal Coming Next"
              subtitle="Candidate review queues, skill taxonomy management, opportunity threshold editors, and research analytics governance will be introduced in a subsequent phase. No authentication is active yet."
            />
            <p style={{ color: 'var(--text-secondary)', fontSize: '0.95rem', lineHeight: 1.6 }}>
              In the meantime, all controlled synthetic candidate profiles, opportunity weights,
              and assertion-verified experiment results are available directly in the Research Dashboard.
            </p>
            <div style={{ display: 'flex', gap: '0.75rem', flexWrap: 'wrap', paddingTop: '0.5rem' }}>
              <Button href="/research" variant="primary" size="md">
                Open Research Dashboard
              </Button>
              <Button href="/" variant="secondary" size="md">
                Back to Public Website
              </Button>
            </div>
          </div>
        </Card>
      </main>
    </div>
  );
}
