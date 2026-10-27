# CareerTwin AI — Architecture Blueprint

This document details the modular technical architecture designed for the CareerTwin AI research prototype.

```
                     ┌──────────────────────────────────────────────┐
                     │            Client Presentation Layer         │
                     │  Next.js (App Router, Vanilla CSS Modules)   │
                     │  Interactive Twin Explorer & Simulations     │
                     └──────────────────────┬───────────────────────┘
                                            │ HTTP / JSON
                                            ▼
                     ┌──────────────────────────────────────────────┐
                     │            Next.js API & Route Layer         │
                     │   /api/twin/*  /api/simulate/*  /api/drift/* │
                     └──────┬───────────────────────────────┬───────┘
                            │                               │
                            ▼                               ▼
       ┌──────────────────────────────┐   ┌──────────────────────────────┐
       │   Persistence & Vector Layer │   │      AI & NLP Service Layer  │
       │           (Supabase)         │   │   (Gemini 2.5 / Embeddings)  │
       ├──────────────────────────────┤   ├──────────────────────────────┤
       │ • PostgreSQL Schema          │   │ • Evidence Extraction NLP    │
       │ • pgvector Capability Vectors│   │ • Semantic Similarity Match  │
       │ • Row-Level Security (RLS)   │   │ • Explainable Scoring Engine │
       │ • Longitudinal Snapshots     │   │ • Counterfactual Simulator   │
       │ • Supabase Storage (Evidence)│   │ • Market Drift Analyzer      │
       └──────────────────────────────┘   └──────────────────────────────┘
```

---

## 1. Modular Boundaries

1. **`src/types/` (Domain Contracts)**
   - Authoritative TypeScript interfaces representing entities (Twins, Capabilities, Evidence, Simulations, Metrics).
   - Zero runtime dependencies; guarantees cross-tier type safety.

2. **`src/lib/twin/` (Core Scoring & Logic Engine)**
   - Capability Confidence Score algorithms.
   - Skill Impact Score formulations.
   - Counterfactual simulation math and state transition logic.

3. **`src/lib/supabase/` (Data Persistence Layer)**
   - Manages client and server database connections.
   - Maps PostgreSQL tables and pgvector embeddings to TypeScript domain models.
   - Provides isolation so database details do not leak into presentation or research logic.

4. **`src/lib/ai/` (Intelligence & NLP Layer)**
   - Interfaces for LLM inference (Google Gemini API via `@google/genai`).
   - Structured JSON output schemas for evidence extraction and explainability parsing.
   - Embedding generation pipelines for semantic capability matching.

5. **`src/app/` (Application & API Layer)**
   - Next.js server route handlers providing clean REST endpoints.
   - Responsive, accessible web views using Vanilla CSS design tokens.
   - Server-side data fetching keeping secrets and credentials secure.

---

## 2. Supabase Integration Blueprint (Future Phase)

When enabled, Supabase will provide:
- **`profiles`**: High-level candidate identity and preferences.
- **`career_twins`**: Active Career Twin state container.
- **`capabilities`**: Declared vs. demonstrated capabilities, linked with taxonomy identifiers.
- **`evidence_artifacts`**: Raw and processed evidence records (code, documents, citations).
- **`evidence_links`**: Many-to-many relationship linking capabilities to evidence with weight and confidence parameters.
- **`twin_snapshots`**: Immutable historical checkpoints for longitudinal tracking.
- **`market_signals`**: Aggregated market skill demand signals with vector embeddings.

---

## 3. AI / NLP Service Pipeline Blueprint (Future Phase)

- **Stage 1 (Ingestion)**: Extraction of skills, technologies, and depth indicators from unstructured evidence artifacts.
- **Stage 2 (Validation & Scoring)**: Deterministic + probabilistic confidence calculation ($V \times R \times D$).
- **Stage 3 (Alignment & Match)**: Vector cosine similarity paired with rule-based verified capability checks.
- **Stage 4 (Explainability Generation)**: Structured breakdown of matched, unverified, and missing requirements with actionable reasoning.

---

## 4. Research Dataflow & Experimental Pipeline

The end-to-end research data architecture maps continuously across eight distinct stages:

```
[Research Data]
      │ (Candidate profile, projects, experiences, credentials)
      ▼
[Evidence Artifacts]
      │ (Verifiability V, relevance R, recorded timestamp t_rec)
      ▼
[Capability Model]
      │ (CCS: σ(k_i) = Ψ(∑ w_j · V_j · R_j · D(Δt_j)))
      ▼
[Career Readiness]
      │ (M(T, O) = α · Match_verified + β · Match_potential - γ · Risk_unverified)
      ▼
[Skill Intervention]
      │ (Skill Gap G(T, O) & Skill Impact Score SIS(k* | T, O) ranking)
      ▼
[Counterfactual Simulation]
      │ (What-If readiness sandbox: T' = Simulate(T, ΔC, Δt))
      ▼
[Longitudinal Update]
      │ (Continuous snapshot comparison: T(t_2) vs T(t_1) velocity & gap resolution)
      ▼
[Experimental Evaluation]
      │ (Automated IEEE benchmark suite producing structured JSON results)
```

### Controlled / Synthetic Evaluation Dataset Disclosure
The experimental dataset and candidate fixtures (`Candidates A, B, C, D`) established under `src/research/fixtures/` are strictly **synthetic, controlled experimental fixtures** created to test and validate the sensitivity of the mathematical engine under laboratory conditions. They isolate mathematical mechanisms (e.g. zero-evidence penalties, artifact verifiability leverage, and temporal decay velocity) without claiming empirical population performance or demographic representation.

