'use client';

import React, { createContext, useContext, useMemo, useState } from 'react';
import {
  CANDIDATE_WRAPPERS,
  RESEARCH_OPPORTUNITIES,
  type CandidateResearchWrapper,
} from '@/lib/researchData';
import type { ResearchOpportunity } from '@/types/research';

interface CandidateContextValue {
  candidates: CandidateResearchWrapper[];
  opportunities: ResearchOpportunity[];
  selectedCandidateId: string;
  setSelectedCandidateId: (id: string) => void;
  selectedCandidate: CandidateResearchWrapper;
  selectedOpportunityId: string;
  setSelectedOpportunityId: (id: string) => void;
  selectedOpportunity: ResearchOpportunity;
}

const CandidateContext = createContext<CandidateContextValue | undefined>(undefined);

export function CandidateProvider({ children }: { children: React.ReactNode }) {
  // Default to Candidate C (Strong Evidence) and Senior Distributed Systems Engineer
  const [selectedCandidateId, setSelectedCandidateId] = useState<string>(
    CANDIDATE_WRAPPERS[2].id
  );
  const [selectedOpportunityId, setSelectedOpportunityId] = useState<string>(
    RESEARCH_OPPORTUNITIES[0].id
  );

  const value = useMemo<CandidateContextValue>(() => {
    const selectedCandidate =
      CANDIDATE_WRAPPERS.find((c) => c.id === selectedCandidateId) ?? CANDIDATE_WRAPPERS[0];
    const selectedOpportunity =
      RESEARCH_OPPORTUNITIES.find((o) => o.id === selectedOpportunityId) ??
      RESEARCH_OPPORTUNITIES[0];

    return {
      candidates: CANDIDATE_WRAPPERS,
      opportunities: RESEARCH_OPPORTUNITIES,
      selectedCandidateId: selectedCandidate.id,
      setSelectedCandidateId,
      selectedCandidate,
      selectedOpportunityId: selectedOpportunity.id,
      setSelectedOpportunityId,
      selectedOpportunity,
    };
  }, [selectedCandidateId, selectedOpportunityId]);

  return (
    <CandidateContext.Provider value={value}>
      {children}
    </CandidateContext.Provider>
  );
}

export function useCandidate(): CandidateContextValue {
  const ctx = useContext(CandidateContext);
  if (!ctx) {
    throw new Error('useCandidate must be used within a CandidateProvider.');
  }
  return ctx;
}
