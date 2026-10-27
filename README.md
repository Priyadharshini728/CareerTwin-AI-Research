# CareerTwin AI — Evidence-Driven Digital Career Twin

> A research-oriented prototype investigating principled, evidence-linked capability modeling, confidence-calibrated talent–opportunity matching, and counterfactual career readiness simulations.

---

## 1. Project Overview

Modern talent platforms and career models are fundamentally limited by **self-declared, keyword-based representations** (resumes, LinkedIn skill tags). These suffer from keyword stuffing, self-assessment inflation, lack of verifiability, and rapid obsolescence.

**CareerTwin AI** explores the paradigm of an **Evidence-Driven Digital Career Twin**: an evolving, artifact-grounded representation of an individual's demonstrated competence that dynamically updates, accounts for skill velocity and decay, and enables explainable readiness evaluation and counterfactual career simulations.

---

## 2. Core Research Pillars

The prototype architecture is designed to support the following 11 research concepts:

| # | Research Concept | Description |
|---|---|---|
| **01** | **Evidence-Driven Digital Career Twin** | Multi-dimensional digital twin grounded in verifiable artifacts (repositories, PRs, technical papers, certifications). |
| **02** | **Declared Skill vs Demonstrated Capability** | Explicit dichotomy between unverified claims ($S_{declared}$) and empirically evidenced capabilities ($\mathcal{C}_i$). |
| **03** | **Capability Confidence Score (CCS)** | Multi-factor certainty metric $\sigma(k_i) \in [0, 1]$ calculated from verifiability ($V$), relevance ($R$), and temporal decay ($D$). |
| **04** | **Evidence-Linked Skills** | Immutable provenance chains linking every capability node to verifiable evidence source nodes. |
| **05** | **Explainable Talent–Opportunity Matching** | Match score decomposition into verified competencies, transferable potential, and unverified risk factors. |
| **06** | **Skill-Gap Analysis** | Quantitative identification of capability deltas relative to target role requirements and competency thresholds. |
| **07** | **Skill Impact Score (SIS)** | Marginal readiness gain calculating which capability investment provides the highest quantitative leverage. |
| **08** | **Counterfactual / What-If Simulation** | Sandboxed simulation predicting readiness shifts given hypothetical evidence acquisition or career milestones. |
| **09** | **Longitudinal Career Twin Snapshots** | Time-series state graph tracking capability retention, growth velocity, and historical confidence trajectories. |
| **10** | **Continuous Capability Updates** | Asynchronous ingestion pipelines updating capability confidence as new evidence artifacts are produced. |
| **11** | **Future Market Drift Detection** | Tracking semantic and demand divergence between candidate capabilities and job market skill dynamics. |

For detailed mathematical formulations and metrics, refer to [`research/CONCEPTS.md`](research/CONCEPTS.md).

---

## 3. Technology Stack

- **Runtime & Language**: Node.js (v24 LTS ready) + TypeScript (Strict mode enabled)
- **Framework**: Next.js 15 (App Router)
  - Full-stack architecture with native API Route Handlers (`/api/*`) and Server Components
  - Secure server boundary for future Supabase service role keys and AI API credentials
- **Styling**: Vanilla CSS Modules with custom Design Tokens (CSS Custom Properties) for research-grade styling without utility framework lock-in
- **Database & Vector Ready**: Structured client abstractions prepared for Supabase (PostgreSQL + `pgvector` + Row-Level Security)
- **AI & NLP Ready**: Client boundary prepared for Google Gemini API (`@google/genai`) and semantic embedding models
- **Architecture Specification**: Detailed in [`research/ARCHITECTURE.md`](research/ARCHITECTURE.md)

---

## 4. Directory Structure

```text
CareerTwin-AI-Research/
├── .env.example                 # Environment variable templates (Supabase, Gemini, etc.)
├── .gitignore                   # Standard ignore patterns for Node, Next.js, and secrets
├── README.md                    # Project documentation & research overview
├── package.json                 # Project dependencies & development scripts
├── tsconfig.json                # TypeScript strict configuration with @/* aliases
├── next.config.ts               # Next.js application configuration
├── public/                      # Static assets
├── research/                    # Research documentation & formal specifications
│   ├── CONCEPTS.md              # Mathematical formulations & research definitions
│   └── ARCHITECTURE.md          # Technical architecture & integration blueprints
└── src/
    ├── app/
    │   ├── globals.css          # Design system tokens (palette, typography, surfaces)
    │   ├── layout.tsx           # Root HTML layout
    │   ├── page.tsx             # Foundation status & research roadmap view
    │   ├── page.module.css      # Scoped styling for entry view
    │   └── api/
    │       └── health/
    │           └── route.ts     # Health-check endpoint
    ├── components/              # UI component library (ready for subsequent phases)
    ├── lib/
    │   ├── ai/
    │   │   └── client.ts        # AI / NLP integration client boundary
    │   ├── supabase/
    │   │   └── client.ts        # Supabase client boundary & config validator
    │   └── twin/                # Future home of core twin calculation algorithms
    └── types/
        ├── twin.ts              # Domain contracts: CareerTwin, Capability, Evidence
        ├── scoring.ts           # Domain contracts: Confidence score, SIS, Matching
        └── simulation.ts        # Domain contracts: Counterfactuals, Drift, Snapshots
```

---

## 5. Getting Started

### Prerequisites
- Node.js `v20+` or `v24+`
- npm `v10+`

### Installation
Install the project dependencies:
```bash
npm install
```

### Verification
Run TypeScript type-checking to verify all domain contracts:
```bash
npm run typecheck
```

### Development Server
Start the local Next.js development server:
```bash
npm run dev
```

Open [http://localhost:3000](http://localhost:3000) to view the foundation status screen, or check [http://localhost:3000/api/health](http://localhost:3000/api/health) to inspect the API health check endpoint.
