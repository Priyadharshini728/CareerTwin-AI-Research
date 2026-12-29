# CareerTwin AI — Experimental Evaluation Summary

> **Benchmark Evaluation Report for IEEE Conference Paper**  
> **Status:** Assertion-Verified (`7/7` experiments passed automated mathematical checks)  
> **Evaluation Mode:** Controlled Synthetic Benchmark Fixtures (Deterministic Sensitivity Analysis)  
> **Source of Truth:** Regenerated directly from `research/results/experiment_results.json` and `research/results/evaluation_tables.json` (Phase 1B).

---

## Executive Abstract

Traditional applicant tracking and talent platforms rely predominantly on self-declared keyword matching, failing to differentiate between unverified claims, student-level capstones, production-grade contributions, and chronologically decayed expertise.

This experimental suite evaluates the **CareerTwin AI** mathematical framework across seven controlled scenarios and compares it against a conventional keyword-matching baseline model:
$$\text{BaselineMatch}(T, O) = \frac{\sum_{r \in \text{DeclaredOverlap}} w_r}{\sum_{r \in \text{Req}(O)} w_r}$$

All experiments are executed deterministically on controlled synthetic fixtures (`Candidates A, B, C, D`) across three parameterized opportunity archetypes, applying **pre-calibration exponential temporal decay** $D(\Delta t) = e^{-\lambda_k \Delta t}$ with skill-specific taxonomy velocities $\lambda_k$ (`sql: 0.10`, `python: 0.15`, `distributed-systems: 0.20`, `docker: 0.25`, `kubernetes: 0.30`).

---

## Methodological Disclosure & Scientific Validity

> [!IMPORTANT]
> **Controlled Benchmark Disclosure:**  
> The candidates and opportunity profiles in this evaluation are **controlled synthetic research fixtures** designed specifically for mathematical sensitivity analysis and model verification. They are NOT sampled from a real-world human population. Consequently:
> 1. No claims of statistical significance or p-values are made.
> 2. The baseline is a reference heuristic model, not an exhaustive representation of all proprietary commercial ATS implementations.
> 3. Results demonstrate the internal consistency, discriminative capacity, and mathematical feasibility of the CareerTwin formulations.

---

## Detailed Experiment Summaries

### Experiment 1: Declared Skills Only vs. Evidence-Supported Skills

* **Target Opportunity:** Senior Distributed Systems Engineer (Total weight $W = 5.5$).
* **Observed Results (`experiment_results.json`):**
  * **Candidate A (Declared Only, 0 artifacts):** $|\mathcal{C}| = 0$, $\bar{\sigma} = 0.000$, $\text{Risk} = 0.850$, $\mathcal{M} = 0.000$.
  * **Candidate C (Strong Evidence, 6 artifacts):** $|\mathcal{C}| = 4$, $\bar{\sigma} = 0.644$, $\text{Risk} = 0.074$, $\mathcal{M} = 0.517$.
  * **Readiness Delta:** $\Delta\mathcal{M} = +0.517$.
  * **Baseline Comparison:** Conventional keyword baseline rated **both candidates identically at `1.000` (100% match)**.

---

### Experiment 2: Moderate Evidence Quality vs. Strong Evidence Quality

* **Experimental Setup (`evaluation_tables.json`, Table B):**
  * **Candidate B (Moderate):** 4 introductory capstone artifacts ($\bar{V} = 0.550$, $\bar{R} = 0.5625$, $\Delta t = 0.0849$ yr).
  * **Candidate C (Strong):** 6 production/assessment artifacts ($\bar{V} = 0.905$, $\bar{R} = 0.8833$, $\Delta t = 0.0849$ yr).
* **Observed Results:**
  * **Candidate B:** Mean CCS $\bar{\sigma} = 0.246$ (`0.2459`), Readiness $\mathcal{M} = 0.000$ (all competencies fall below role thresholds $\theta \ge 0.60$).
  * **Candidate C:** Mean CCS $\bar{\sigma} = 0.644$ (`0.6439`), Readiness $\mathcal{M} = 0.517$ (`0.5173`).
  * **Quality Gains:** $\Delta\bar{\sigma} = +0.398$ (`+0.3981`), $\Delta\mathcal{M} = +0.517$ (`+0.5173`).

---

### Experiment 3: Recent Evidence vs. Stale Evidence (Per-Skill Temporal Decay)

* **Experimental Setup:**
  * **Candidate C (Recent):** Evidence age $\Delta t = 0.0849$ yr (31 days).
  * **Candidate D (Stale):** Identical artifacts, evidence age $\Delta t = 4.9993$ yr ($\approx 5.0$ yr).
  * **Skill-Specific Decay Velocities $\lambda_k$:** `skill-sql = 0.10`, `skill-python = 0.15`, `skill-distributed-systems = 0.20`, `skill-docker = 0.25` (mean $\bar{\lambda} = 0.175$).
* **Observed Results:**
  * **Candidate C (Recent):** Mean $D(\Delta t) = 0.9853$, $\bar{\sigma} = 0.644$ (`0.6439`), $\mathcal{M} = 0.517$ (`0.5173`).
  * **Candidate D (Stale):** Mean $D(\Delta t) = 0.4334$, $\bar{\sigma} = 0.376$ (`0.3759`), $\mathcal{M} = 0.087$ (`0.0870`).
  * **Depreciation Losses:** $\Delta\bar{\sigma} = -0.268$ (`-41.6%`), $\Delta\mathcal{M} = -0.430$ (`-83.2%`).
  * **Baseline Comparison:** Keyword baseline rated **both candidates identically at `1.000`**.

---

### Experiment 4: Explainable Skill-Gap Analysis

* **Target Opportunity:** Cloud Platform & Infrastructure Engineer (4 requirements: Kubernetes $\theta=0.75, w=2.5$; Docker $\theta=0.70, w=1.5$; Distributed Systems $\theta=0.70, w=1.5$; Python $\theta=0.60, w=1.0$).
* **Observed Results (`tableD_skillGaps`, with populated `linkedEvidenceIds`):**
  * **Fulfilled (2):** Distributed Systems ($\sigma = 0.799 \ge 0.700$), Python ($\sigma = 0.782 \ge 0.600$).
  * **Partially Evidenced (1):** Docker & Containerization ($\sigma = 0.471 < 0.700$, gap $= 0.229$).
  * **Unverified (1):** Kubernetes Orchestration ($\sigma = 0.000 < 0.750$, gap $= 0.750$, declared without evidence).
  * **Missing (0):** None.
  * **Average Gap Magnitude:** `0.245` (`0.2448`).

---

### Experiment 5: Skill Impact Score (SIS) Ranking

* **Target Opportunity:** Cloud Platform & Infrastructure Engineer (Baseline readiness $\mathcal{M} = 0.253$ [`0.2526`], $W = 6.5$).
* **Formula Identity Verified:** $\text{SIS} = 0.70 \cdot \Delta\text{Verified} + 0.30 \cdot \Delta\text{Potential} - 0.20 \cdot \Delta\text{Risk}$
* **Observed Results (`experiment_results.json` & `tableE_skillImpactRanking`):**

| Rank | Skill Intervention | Projected $\mathcal{M}'$ | $\text{SIS}$ ($\Delta\mathcal{M}$) | $\Delta\text{Verified}$ | $\Delta\text{Potential}$ | $\Delta\text{Risk}$ |
|---:|---|---:|---:|---:|---:|---:|
| **1** | **Kubernetes Orchestration** | `0.570` (`0.5699`) | **`+0.317`** (`+0.3173`) | `+0.385` (`+0.3846`) | `-0.058` (`-0.0577`) | **`-0.327`** (`-0.3269`) |
| **2** | **Docker & Containerization** | `0.383` (`0.3827`) | **`+0.130`** (`+0.1301`) | `+0.231` (`+0.2308`) | `-0.155` (`-0.1552`) | **`-0.076`** (`-0.0755`) |

* **Check:**
  * Kubernetes: $0.70(0.384615) + 0.30(-0.057692) - 0.20(-0.326923) = +0.317308$.
  * Docker: $0.70(0.230769) + 0.30(-0.155245) - 0.20(-0.075524) = +0.130070$.
* **Leverage Ratio:** Acquiring Kubernetes yields **$2.44\times$** greater marginal readiness gain than reinforcing Docker.

---

### Experiment 6: Counterfactual What-If Career Simulation

* **Hypothesis:** Acquire `Kubernetes Orchestration` at confidence $\sigma^* = 0.80$ (`advanced` label, taxonomy category `DevOps & Infrastructure`, $\lambda = 0.30$) over a 6-month horizon ($\Delta t = 0.5$ yr) while existing skills undergo **pre-calibration decay** $\Psi(x \cdot e^{-\lambda_k \Delta t})$ (mean background multiplier $D = 0.9166$).
* **Observed Results (`tableF_counterfactualSimulation`, all evaluated roles):**

| Target Opportunity | Baseline $\mathcal{M}$ | Projected $\mathcal{M}'$ | Shift $\Delta\mathcal{M}$ |
|---|---:|---:|---:|
| **Cloud Platform & Infrastructure Engineer** | `0.253` (`0.2526`) | `0.563` (`0.5632`) | **`+0.311`** (`+0.3105`) |
| **Senior Distributed Systems Engineer** | `0.517` (`0.5173`) | `0.509` (`0.5086`) | **`-0.009`** (`-0.0087`) |

* **Key Fix Validated:** Under pre-calibration decay, Distributed Systems decays from `0.799` to `0.766` (remaining **above** the `0.75` Senior Backend threshold), preventing the artificial `-0.166` cliff caused by the earlier post-calibration decay bug.

---

### Experiment 7: Longitudinal Snapshot Evolution

* **Chronology Corrected:** Snapshot 1 (`2025-06-01`, `CANDIDATE_B_SNAPSHOT_2025`) uses evidence recorded on `2025-05-01` (31 days prior — zero future-dated artifacts). Snapshot 2 (`2026-06-01`, `CANDIDATE_C_STRONG_EVIDENCE`) uses evidence recorded on `2026-05-01` (31 days prior).
* **Observed Results (`tableG_longitudinalEvolution`, Senior Distributed Systems Engineer):**
  * Elapsed span: **`365` days**.
  * Mean CCS: `0.246` (`0.2459`, matches EXP-02 Candidate B) $\rightarrow$ `0.644` (`0.6439`, $\Delta\bar{\sigma} = +0.398$).
  * Role readiness: `0.000` $\rightarrow$ `0.517` (`0.5173`, $\Delta\mathcal{M} = +0.517$).
  * Resolved gaps: `[skill-distributed-systems, skill-python]`.

---

## Master Comparison: Keyword Baseline vs. CareerTwin Model (Senior Backend)

| Candidate Condition | Conventional Keyword Baseline | CareerTwin Proposed Model $\mathcal{M}(T, O)$ | Delta ($\Delta$) | Mechanism |
|---|---:|---:|---:|---|
| **Candidate A (Declared Only)** | `1.000` | `0.000` | `-1.000` | Zero evidence penalized by unverified risk (`0.850`) |
| **Candidate B (Moderate Student)** | `1.000` | `0.000` | `-1.000` | Partial capstone evidence below thresholds (raw `< 0`) |
| **Candidate C (Strong Production)** | `1.000` | `0.517` | `-0.483` | Grounded competencies meet core thresholds |
| **Candidate D (Stale 5-Year Evidence)** | `1.000` | `0.087` | `-0.913` | Per-skill temporal decay (mean $D = 0.433$) |

---

## Figures (`research/figures/output/` & `public/figures/`, 300 DPI)

All 7 datasets in `research/results/figure_data.json` map 1-to-1 to generated PNGs:
1. `fig1_evidence_quality_vs_ccs.png` — Evidence Verifiability vs. Calibrated CCS.
2. `fig2_temporal_decay_trajectory.png` — Separate subplots for Per-Skill Decay $D(\Delta t)$ and Mean CCS $\bar{\sigma}$ vs. Age.
3. `fig3_baseline_vs_proposed_readiness.png` — Keyword Baseline vs. CareerTwin Readiness.
4. `fig4_skill_impact_leverage.png` — Skill Impact Score (SIS) Leverage Ranking.
5. `fig5_counterfactual_simulation.png` — 6-Month Counterfactual Simulation across both evaluated roles.
6. `fig6_longitudinal_trajectory.png` — 12-Month Longitudinal Capability & Readiness Evolution.
7. `fig7_evidence_quality_vs_readiness.png` — Evidence Condition vs. Career Readiness (Senior Backend).

---

## Reproducibility

```bash
npm test                     # Vitest unit & integration suite
npm run typecheck            # TypeScript strict check
npm run research:experiments # Runs EXP-01..07 + assertions, writes experiment_results.json, evaluation_tables.json, figure_data.json
npm run research:figures     # Renders all 7 PNG figures at 300 DPI
```
