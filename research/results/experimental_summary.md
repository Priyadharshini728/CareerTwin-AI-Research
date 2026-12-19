# CareerTwin AI — Experimental Evaluation Summary

> **Benchmark Evaluation Report for IEEE Conference Paper**  
> **Status:** Completed & Mathematically Verified  
> **Evaluation Mode:** Controlled Synthetic Benchmark Fixtures (Deterministic Sensitivity Analysis)

---

## Executive Abstract

Traditional applicant tracking and talent platforms rely predominantly on self-declared keyword matching, failing to differentiate between unverified claims, student-level capstones, production-grade contributions, and chronologically decayed expertise. 

This experimental suite evaluates the **CareerTwin AI** mathematical framework across seven controlled scenarios and compares it against a conventional keyword-matching baseline model:
$$\text{BaselineMatch}(T, O) = \frac{\sum_{r \in \text{DeclaredOverlap}} w_r}{\sum_{r \in \text{Req}(O)} w_r}$$

All experiments are executed deterministically on controlled fixtures (`Candidates A, B, C, D`) across three parameterized opportunity archetypes.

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

* **Research Question (RQ1):** Does the CareerTwin model effectively penalize self-declared claims lacking empirical evidence while rewarding verifiable artifact provenance?
* **Experimental Setup:**
  * **Candidate A:** 5 declared skills, 0 supporting evidence artifacts.
  * **Candidate C:** 5 identical declared skills, supported by 6 verified repository and assessment artifacts ($V \in [0.85, 0.95]$).
  * **Target Opportunity:** Senior Distributed Systems Engineer (Total weight $W = 5.5$).
* **Measured Variables:**
  * Number of demonstrated capability nodes ($|\mathcal{C}|$)
  * Mean Capability Confidence Score ($\bar{\sigma}$)
  * Unverified Risk Score ($\text{Risk}_{\text{unverified}}$)
  * Career Readiness Score ($\mathcal{M}(T, O)$)
* **Observed Results:**
  * **Candidate A:** $|\mathcal{C}| = 0$, $\bar{\sigma} = 0.000$, $\text{Risk} = 0.850$, $\mathcal{M} = 0.000$.
  * **Candidate C:** $|\mathcal{C}| = 4$, $\bar{\sigma} = 0.643$, $\text{Risk} = 0.075$, $\mathcal{M} = 0.517$.
  * **Readiness Delta:** $\Delta\mathcal{M} = +0.517$.
  * **Baseline Comparison:** Conventional keyword baseline rated **both candidates identically at 1.000 (100% match)**.
* **Interpretation:**
  The baseline model exhibits severe keyword-inflation vulnerability, granting a perfect score to Candidate A despite zero verifiable proof. The CareerTwin model detects the absence of empirical evidence, sets demonstrated confidence to zero, applies unverified risk penalties, and reserves high readiness exclusively for Candidate C.
* **Limitations:**
  Candidate A had literally zero evidence. In real-world environments, candidates often possess noisy, fragmented, or ambiguous signals.

---

### Experiment 2: Moderate Evidence Quality vs. Strong Evidence Quality

* **Research Question (RQ2):** How sensitively does the Capability Confidence Score respond to variations in evidence verifiability $V(e)$ and domain relevance $R(e)$?
* **Experimental Setup:**
  * **Candidate B:** 4 introductory capstone artifacts with moderate verifiability ($\bar{V} = 0.550$, $\bar{R} = 0.560$).
  * **Candidate C:** 6 production open-source and benchmark artifacts with high verifiability ($\bar{V} = 0.905$, $\bar{R} = 0.900$).
  * Both candidates have recent evidence ($\Delta t \approx 1$ month).
* **Measured Variables:**
  * Raw support sum ($\sum w V R D$)
  * Calibrated confidence ($\sigma(k) = \Psi(x)$)
  * Role readiness ($\mathcal{M}(T, O)$)
* **Observed Results:**
  * **Candidate B:** Mean CCS $\bar{\sigma} = 0.245$, Readiness $\mathcal{M} = 0.000$ (competencies fell below threshold $\theta \ge 0.60$).
  * **Candidate C:** Mean CCS $\bar{\sigma} = 0.643$, Readiness $\mathcal{M} = 0.517$.
  * **Quality Gains:** $\Delta\bar{\sigma} = +0.398$, $\Delta\mathcal{M} = +0.517$.
* **Interpretation:**
  Because the calibration function $\Psi(x) = 1 - e^{-x/\kappa}$ operates on the product $w \cdot V \cdot R \cdot D$, student capstone evidence accumulates insufficient raw support to cross senior threshold criteria ($\theta = 0.70 - 0.75$). Strong, multi-source evidence successfully clears threshold hurdles.
* **Limitations:**
  Verifiability scores $V(e)$ were parameterized based on artifact tier (e.g. static repo vs. standardized test) rather than automated code analysis metrics.

---

### Experiment 3: Recent Evidence vs. Stale Evidence (Temporal Decay)

* **Research Question (RQ3):** Does exponential decay $D(\Delta t) = e^{-\lambda \Delta t}$ realistically capture skill depreciation over time without confounding variables?
* **Experimental Setup:**
  * **Candidate C:** Recent strong evidence ($\Delta t = 0.083$ years $\approx 1$ month).
  * **Candidate D:** Exact identical evidence artifacts, but recorded $\Delta t = 5.0$ years prior.
  * Decay velocity $\lambda = 0.20$ per year (half-life $t_{1/2} = \ln(2)/0.20 \approx 3.47$ years).
* **Measured Variables:**
  * Theoretical decay multiplier $D(5.0) = e^{-0.20 \times 5.0} = e^{-1.0} \approx 0.3679$
  * Mean CCS ($\bar{\sigma}$)
  * Opportunity Readiness ($\mathcal{M}$)
* **Observed Results:**
  * **Candidate C (Recent):** $\bar{\sigma} = 0.643$, $\mathcal{M} = 0.517$.
  * **Candidate D (Stale):** $\bar{\sigma} = 0.334$, $\mathcal{M} = 0.060$.
  * **Depreciation Losses:** $\Delta\bar{\sigma} = -0.309$ ($-48.1\%$), $\Delta\mathcal{M} = -0.457$ ($-88.4\%$).
  * **Baseline Comparison:** Keyword baseline rated **both candidates identically at 1.000**.
* **Interpretation:**
  Over 5 years without recorded refresh, raw support decays to $36.8\%$ of initial value. This drops capabilities below senior threshold levels, demonstrating how the model protects hiring systems against stale claims.
* **Limitations:**
  Constant decay velocity $\lambda$ was assumed across all skills in this test. In practice, fundamental conceptual skills decay slower than fast-moving framework tools.

---

### Experiment 4: Explainable Skill-Gap Analysis

* **Research Question (RQ4):** Does the gap operator $\mathcal{G}(T, O)$ provide unambiguous, explainable partitioning of competencies?
* **Experimental Setup:**
  * Candidate C evaluated against Cloud Platform Engineer (requires Kubernetes $\ge 0.75$, Docker $\ge 0.70$, Distributed Systems $\ge 0.70$, Python $\ge 0.60$).
  * Candidate C has strong evidence in Docker, Distributed Systems, and Python, but only declared Kubernetes without evidence.
* **Measured Variables:**
  * Requirement match statuses (`fulfilled`, `partially_evidenced`, `unverified`, `missing`)
  * Quantitative gap magnitude $\max(0, \theta_r - \sigma_r)$
* **Observed Results:**
  * **Fulfilled (2):** Distributed Systems ($\sigma = 0.799 \ge 0.700$), Python ($\sigma = 0.781 \ge 0.600$).
  * **Partially Evidenced (1):** Docker ($\sigma = 0.472 < 0.700$, gap $= 0.228$).
  * **Unverified (1):** Kubernetes ($\sigma = 0.000 < 0.750$, gap $= 0.750$).
  * **Missing (0):** None.
  * **Average Gap Magnitude:** $0.244$.
* **Interpretation:**
  The system produces an explainable diagnostic vector isolating exactly which competencies are fulfilled, which require reinforcement (Docker), and which are ungrounded claims (Kubernetes).
* **Limitations:**
  Threshold values $\theta$ were fixed constants rather than dynamic market-calibrated percentiles.

---

### Experiment 5: Skill Impact Score (SIS) Ranking

* **Research Question (RQ5):** Can the marginal readiness derivative $\text{SIS}(k^* \mid T, O) = \mathcal{M}(T \cup \{k^*\}, O) - \mathcal{M}(T, O)$ correctly rank learning priorities by leverage?
* **Experimental Setup:**
  * Candidate C against Cloud Platform Engineer (Baseline readiness $\mathcal{M} = 0.253$).
  * Evaluated interventions: Acquiring Kubernetes ($\theta = 0.75$, weight $w = 2.5$) vs. Reinforcing Docker ($\theta = 0.70$, weight $w = 1.5$).
* **Measured Variables:**
  * Projected readiness $\mathcal{M}'$
  * Marginal gain $\text{SIS}$
  * Verified delta vs. risk reduction
* **Observed Results:**
  1. **Rank 1: Kubernetes Orchestration:**  
     $\text{SIS} = +0.317$, Projected $\mathcal{M}' = 0.570$ ($\Delta\text{Verified} = +0.385$, $\Delta\text{Risk} = -0.385$).
  2. **Rank 2: Docker & Containerization:**  
     $\text{SIS} = +0.130$, Projected $\mathcal{M}' = 0.383$ ($\Delta\text{Verified} = +0.231$, $\Delta\text{Risk} = -0.077$).
* **Interpretation:**
  Acquiring Kubernetes provides **$2.44\times$ greater leverage** than reinforcing Docker, because Kubernetes satisfies a dominant unfulfilled requirement while simultaneously extinguishing an unverified risk penalty.
* **Limitations:**
  SIS currently computes single-skill marginal utilities; combinatoric interaction effects among co-requisite skill pairs remain future work.

---

### Experiment 6: Counterfactual What-If Career Simulation

* **Research Question (RQ6):** Can the digital twin project readiness over a multi-month horizon while accounting for simultaneous growth and decay?
* **Experimental Setup:**
  * What-If hypothesis: Acquire advanced Kubernetes ($\sigma = 0.80$) over a 6-month horizon ($\Delta t = 0.5$ years).
  * Existing capabilities undergo natural decay $e^{-0.20 \times 0.5} \approx 0.9048$.
* **Measured Variables:**
  * Baseline readiness: $\mathcal{M} = 0.253$.
  * Projected readiness: $\mathcal{M}' = 0.563$.
  * Counterfactual readiness shift: $\Delta\mathcal{M} = +0.310$.
* **Observed Results:**
  Even though non-reinforced capabilities experienced $9.5\%$ decay (e.g. Distributed Systems decayed from $0.799$ to $0.723$, but stayed above the $0.700$ threshold), the acquisition of Kubernetes drove a net readiness increase of $+0.310$.
* **Interpretation:**
  The counterfactual engine accurately balances affirmative skill intervention against ongoing background skill obsolescence.
* **Limitations:**
  The candidate is assumed to successfully achieve the targeted capability level within the 6-month window.

---

### Experiment 7: Longitudinal Snapshot Evolution

* **Research Question (RQ7):** Does longitudinal snapshot comparison $T(t_2)$ vs. $T(t_1)$ capture capability velocity and gap resolution over time?
* **Experimental Setup:**
  * **Snapshot 1 (Year 0):** Early-stage candidate (Candidate B profile, student capstone evidence, mean CCS $= 0.249$).
  * **Snapshot 2 (Year 1):** Later-stage candidate (Candidate C profile, 1 year later, open-source Raft implementation and production PRs, mean CCS $= 0.643$).
  * Opportunity: Senior Distributed Systems Engineer.
* **Measured Variables:**
  * Time elapsed: $365$ days.
  * Capability trajectories ($\Delta\sigma$)
  * Gap resolution list
  * Readiness velocity: $\Delta\mathcal{M}$
* **Observed Results:**
  * Capabilities count increased from $4$ to $4$ with all $4$ capabilities demonstrating positive growth ($\Delta\bar{\sigma} = +0.394$).
  * Gaps resolved: `[skill-distributed-systems, skill-python]`.
  * Role readiness progressed from $\mathcal{M} = 0.000$ to $\mathcal{M}' = 0.517$ ($\Delta\mathcal{M} = +0.517$).
* **Interpretation:**
  The snapshot comparison mechanism provides a rigorous, immutable time-series record of professional capability growth, replacing arbitrary resume revisions with verifiable progress tracking.
* **Limitations:**
  Snapshots were synthetic checkpoints rather than continuous event-stream ingestion.

---

## Master Comparison: Keyword Baseline vs. CareerTwin Model

| Candidate Condition | Conventional Keyword Baseline | CareerTwin Proposed Model $\mathcal{M}(T, O)$ | Model Discrepancy ($\Delta$) | Root Cause / Mechanism |
|---|---|---|---|---|
| **Candidate A (Declared Only)** | **1.000 (100%)** | **0.000 (0%)** | **-1.000** | Keyword inflation penalized by unverified risk factor |
| **Candidate B (Moderate Student)** | **1.000 (100%)** | **0.000 (0%)** | **-1.000** | Capstone evidence fails to meet senior threshold criteria |
| **Candidate C (Strong Production)** | **1.000 (100%)** | **0.517 (52%)** | **-0.483** | Grounded verified capability cleared threshold |
| **Candidate D (Stale 5-Year Evidence)** | **1.000 (100%)** | **0.060 (6%)** | **-0.940** | Temporal decay $D(5\text{yr})=0.368$ detected obsolescence |

---

## Conclusion & IEEE Paper Relevance

1. **Theoretical Soundness:** The mathematical formulas for CCS, temporal decay, explainable matching, and SIS operate deterministically and without numerical instability.
2. **Discriminative Superiority over Keyword Matching:** While conventional keyword matching assigns an invariant $1.000$ score to all four candidates, CareerTwin differentiates between ungrounded claims ($0.000$), unverified student projects ($0.000$), verified production engineering ($0.517$), and stale legacy knowledge ($0.060$).
3. **Reproducibility:** All data, tables, figures, and test suites are reproducible via `npm run research:experiments`, `python research/figures/generate_figures.py`, and `npm test`.
