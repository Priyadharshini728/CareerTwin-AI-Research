import React from 'react';
import { CandidateProvider } from '@/components/portal/CandidateContext';
import { PortalShell } from '@/components/portal/PortalShell';

export default function CandidatePortalLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <CandidateProvider>
      <PortalShell>{children}</PortalShell>
    </CandidateProvider>
  );
}
