-- ==============================================================================
-- CareerTwin AI — Minimal Research Schema Migration
-- Migration: 20261027000000_research_schema.sql
-- Description: Minimal relational schema to persist Digital Career Twin profiles,
--              taxonomy skills, artifact evidence, projects, opportunities, and
--              longitudinal snapshots for the IEEE research prototype.
-- ==============================================================================

-- 1. Profiles (High-level candidate identity)
CREATE TABLE IF NOT EXISTS public.profiles (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  full_name TEXT NOT NULL,
  headline TEXT,
  summary TEXT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT timezone('utc'::text, now()),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT timezone('utc'::text, now())
);

-- 2. Skills (Canonical taxonomy definitions)
CREATE TABLE IF NOT EXISTS public.skills (
  id TEXT PRIMARY KEY,
  name TEXT NOT NULL,
  category TEXT NOT NULL,
  description TEXT,
  decay_lambda NUMERIC NOT NULL DEFAULT 0.20 CHECK (decay_lambda >= 0),
  created_at TIMESTAMPTZ NOT NULL DEFAULT timezone('utc'::text, now())
);

-- 3. Projects (Candidate projects linked to evidence)
CREATE TABLE IF NOT EXISTS public.projects (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  profile_id UUID NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
  title TEXT NOT NULL,
  role TEXT NOT NULL,
  description TEXT,
  technologies_used TEXT[] NOT NULL DEFAULT '{}',
  start_date DATE NOT NULL,
  end_date DATE,
  repository_uri TEXT,
  deliverable_uri TEXT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT timezone('utc'::text, now())
);

-- 4. Evidence Artifacts (Verifiable empirical contributions)
CREATE TABLE IF NOT EXISTS public.evidence_artifacts (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  profile_id UUID NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
  project_id UUID REFERENCES public.projects(id) ON DELETE SET NULL,
  type TEXT NOT NULL, -- 'code_repository', 'pull_request', 'assessment_result', etc.
  title TEXT NOT NULL,
  description TEXT,
  uri TEXT,
  verifiability_score NUMERIC NOT NULL CHECK (verifiability_score >= 0 AND verifiability_score <= 1),
  recorded_at TIMESTAMPTZ NOT NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT timezone('utc'::text, now())
);

-- 5. Evidence-Skill Provenance Links (Many-to-Many with weight & relevance)
CREATE TABLE IF NOT EXISTS public.evidence_skill_links (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  evidence_id UUID NOT NULL REFERENCES public.evidence_artifacts(id) ON DELETE CASCADE,
  skill_id TEXT NOT NULL REFERENCES public.skills(id) ON DELETE CASCADE,
  weight NUMERIC NOT NULL DEFAULT 1.0 CHECK (weight > 0),
  relevance_score NUMERIC NOT NULL DEFAULT 1.0 CHECK (relevance_score >= 0 AND relevance_score <= 1),
  created_at TIMESTAMPTZ NOT NULL DEFAULT timezone('utc'::text, now()),
  UNIQUE(evidence_id, skill_id)
);

-- 6. Career Twins (Active twin container for candidate)
CREATE TABLE IF NOT EXISTS public.career_twins (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  profile_id UUID NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
  title TEXT NOT NULL,
  summary TEXT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT timezone('utc'::text, now()),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT timezone('utc'::text, now()),
  UNIQUE(profile_id)
);

-- 7. Declared Skills (Self-reported claims)
CREATE TABLE IF NOT EXISTS public.declared_skills (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  twin_id UUID NOT NULL REFERENCES public.career_twins(id) ON DELETE CASCADE,
  skill_id TEXT NOT NULL REFERENCES public.skills(id) ON DELETE CASCADE,
  self_assessed_level TEXT NOT NULL,
  years_of_experience NUMERIC,
  declared_at TIMESTAMPTZ NOT NULL DEFAULT timezone('utc'::text, now()),
  UNIQUE(twin_id, skill_id)
);

-- 8. Demonstrated Capabilities (Computed empirical capability nodes)
CREATE TABLE IF NOT EXISTS public.demonstrated_capabilities (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  twin_id UUID NOT NULL REFERENCES public.career_twins(id) ON DELETE CASCADE,
  skill_id TEXT NOT NULL REFERENCES public.skills(id) ON DELETE CASCADE,
  confidence_score NUMERIC NOT NULL CHECK (confidence_score >= 0 AND confidence_score <= 1),
  assessed_level TEXT NOT NULL,
  evidence_count INT NOT NULL DEFAULT 0,
  last_evidence_timestamp TIMESTAMPTZ,
  is_drifting BOOLEAN NOT NULL DEFAULT false,
  updated_at TIMESTAMPTZ NOT NULL DEFAULT timezone('utc'::text, now()),
  UNIQUE(twin_id, skill_id)
);

-- 9. Target Opportunities (Benchmark opportunity specifications)
CREATE TABLE IF NOT EXISTS public.opportunities (
  id TEXT PRIMARY KEY,
  title TEXT NOT NULL,
  organization TEXT NOT NULL,
  domain TEXT NOT NULL,
  seniority_level TEXT NOT NULL,
  description TEXT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT timezone('utc'::text, now())
);

-- 10. Opportunity Requirements (Weighted competency thresholds)
CREATE TABLE IF NOT EXISTS public.opportunity_requirements (
  id TEXT PRIMARY KEY,
  opportunity_id TEXT NOT NULL REFERENCES public.opportunities(id) ON DELETE CASCADE,
  skill_id TEXT NOT NULL REFERENCES public.skills(id) ON DELETE CASCADE,
  required_threshold NUMERIC NOT NULL CHECK (required_threshold >= 0 AND required_threshold <= 1),
  expected_proficiency TEXT,
  weight NUMERIC NOT NULL DEFAULT 1.0 CHECK (weight > 0),
  is_mandatory BOOLEAN NOT NULL DEFAULT false,
  UNIQUE(opportunity_id, skill_id)
);

-- 11. Career Twin Longitudinal Snapshots (Immutable historical checkpoints)
CREATE TABLE IF NOT EXISTS public.twin_snapshots (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  twin_id UUID NOT NULL REFERENCES public.career_twins(id) ON DELETE CASCADE,
  version INT NOT NULL DEFAULT 1,
  snapshot_timestamp TIMESTAMPTZ NOT NULL DEFAULT timezone('utc'::text, now()),
  capabilities_count INT NOT NULL,
  average_confidence_score NUMERIC NOT NULL,
  twin_state JSONB NOT NULL,
  notes TEXT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT timezone('utc'::text, now())
);

-- Enable Row Level Security (RLS) on all tables
ALTER TABLE public.profiles ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.skills ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.projects ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.evidence_artifacts ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.evidence_skill_links ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.career_twins ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.declared_skills ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.demonstrated_capabilities ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.opportunities ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.opportunity_requirements ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.twin_snapshots ENABLE ROW LEVEL SECURITY;

-- Read policies for research prototype (allow read for active development)
CREATE POLICY "Public read access for taxonomy skills" ON public.skills FOR SELECT USING (true);
CREATE POLICY "Public read access for opportunities" ON public.opportunities FOR SELECT USING (true);
CREATE POLICY "Public read access for opportunity requirements" ON public.opportunity_requirements FOR SELECT USING (true);
CREATE POLICY "Profiles read access" ON public.profiles FOR SELECT USING (true);
CREATE POLICY "Career twins read access" ON public.career_twins FOR SELECT USING (true);
CREATE POLICY "Demonstrated capabilities read access" ON public.demonstrated_capabilities FOR SELECT USING (true);
CREATE POLICY "Evidence artifacts read access" ON public.evidence_artifacts FOR SELECT USING (true);
CREATE POLICY "Twin snapshots read access" ON public.twin_snapshots FOR SELECT USING (true);
