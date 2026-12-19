# CareerTwin AI — Research Concepts & Mathematical Formulations

This document formalizes the theoretical foundations of the **CareerTwin AI — Evidence-Driven Digital Career Twin** research prototype.

---

## 1. Core Paradigm: Declared Skill vs. Demonstrated Capability

Traditional career platforms rely heavily on **self-declared keywords** (e.g., resumes, LinkedIn skill tags). This introduces two major failure modes:
1. **Inflation Bias**: Users claim expertise without verifiable grounding.
2. **Hidden Competence**: Tangible contributions (code, publications, pull requests, project milestones) are decoupled from skill profiles.

**CareerTwin AI** inverts this relationship:
* A **Declared Skill** is a hypothesis: $S_{declared} = \{k_i \mid k_i \in \text{SkillTaxonomy}\}$.
* A **Demonstrated Capability** is an empirically grounded assertion backed by verifiable artifacts:
  $$\mathcal{C}_i = \langle k_i, \mathcal{E}_i, \sigma_i, \tau_i \rangle$$
  where:
  - $k_i$ is the skill identifier.
  - $\mathcal{E}_i = \{e_1, e_2, \dots, e_m\}$ is the set of linked evidence artifacts.
  - $\sigma_i \in [0, 1]$ is the Capability Confidence Score.
  - $\tau_i$ is the recency/temporal decay vector.

---

## 2. Capability Confidence Score (CCS)

The **Capability Confidence Score** ($\sigma_i$) quantifies the probabilistic certainty that a candidate possesses a declared capability at an operational level.

It is computed as a multi-factor evidence aggregation:
$$\sigma(k_i) = \Psi\left(\sum_{j=1}^{|\mathcal{E}_i|} w_j \cdot V(e_j) \cdot R(e_j) \cdot D(\Delta t_j)\right)$$

Where:
- $V(e_j) \in [0, 1]$: **Evidence Verifiability** (e.g., automated repo analysis > peer-reviewed citation > verified assessment > self-reported project summary).
- $R(e_j) \in [0, 1]$: **Evidence Relevance / Depth** (semantic alignment between artifact content and target capability domain).
- $D(\Delta t_j) = e^{-\lambda \Delta t_j}$: **Temporal Recency Decay**, where $\lambda$ is domain-specific skill velocity and $\Delta t$ is elapsed time since artifact creation or update.
- $\Psi(\cdot)$: Calibration function mapping unbounded support into $[0, 1]$.

---

## 3. Evidence-Linked Skills

Every capability stored in the Career Twin must maintain an explicit, auditable chain of provenance:
```
[Declared Skill]
       ↓ (provenance link)
[Evidence Nodes: Git Commits, PRs, Technical Reports, Certifications, Peer Evaluations]
       ↓ (NLP / LLM extraction & verification)
[Demonstrated Capability Node with Confidence Interval]
```

Evidence nodes contain:
- Source URI / cryptographic hash / reference ID
- Extraction metadata (model used, confidence of extraction)
- Contextual snippet / evidence payload
- Timestamp & verification state

---

## 4. Explainable Talent–Opportunity Matching

Instead of black-box vector similarity, match scores $\mathcal{M}(T, O)$ between a Career Twin $T$ and an Opportunity $O$ are decomposed into explainable sub-components:

$$\mathcal{M}(T, O) = \alpha \cdot \text{Match}_{\text{verified}} + \beta \cdot \text{Match}_{\text{potential}} - \gamma \cdot \text{Risk}_{\text{unverified}}$$

- **Verified Match**: Overlap with $\sigma_i \ge \theta_{\text{threshold}}$.
- **Potential Match**: Skills declared or demonstrated with partial evidence where capability transfer is likely.
- **Explainability Vector**: For each required competency in $O$, the model outputs:
  - Match status (Fulfilled, Partially Evidenced, Missing)
  - Supporting evidence references
  - Confidence rating $\sigma_i$

---

## 5. Skill-Gap Analysis & Skill Impact Score (SIS)

Given a target career trajectory or target role $O$, the Skill Gap $\mathcal{G}(T, O)$ identifies:
$$\mathcal{G}(T, O) = \{ k \in \text{Req}(O) \mid \sigma_T(k) < \theta_O(k) \}$$

The **Skill Impact Score (SIS)** estimates the marginal utility of acquiring or evidencing skill $k^*$ toward achieving target readiness:
$$\text{SIS}(k^* \mid T, O) = \mathcal{M}(T \cup \{k^*\}, O) - \mathcal{M}(T, O)$$

This ranks learning objectives by their quantitative leverage on opportunity accessibility.

---

## 6. Counterfactual / What-If Career Readiness Simulation

The Career Twin serves as a digital sandbox for counterfactual inquiries:
> *"What if I achieve advanced proficiency in Distributed Systems and obtain evidence through 2 open-source contributions over the next 6 months?"*

Formally:
$$T' = \text{Simulate}(T, \Delta \mathcal{C}, \Delta t)$$
The simulation predicts:
1. Updated Capability Confidence Scores applying temporal decay **before** calibration ($\sigma'(k) = \Psi\big(x_k \cdot e^{-\lambda_k \Delta t}\big)$, using skill-specific velocity $\lambda_k$ where defined in the skill taxonomy and falling back to default $\lambda = 0.20$ when unspecified) alongside the proposed evidence intervention.
2. Shift in market opportunity readiness scores $\mathcal{M}(T', O_k)$.
3. Mitigation of future obsolescence risks.

Note that scaling pre-calibration raw support $x_k = \sum_{j} w_j V(e_j) R(e_j) D(\Delta t_j)$ is mathematically identical to re-evaluating every underlying evidence item at $t_{\text{ref}} + \Delta t$, whereas multiplying an already-calibrated $\sigma(k)$ by $D(\Delta t)$ would underestimate retained confidence because $\Psi(\cdot)$ is strictly concave.

---

## 7. Longitudinal Career Twin Snapshots & Continuous Updates

A Career Twin is not a static resume; it is a **time-series state graph**:
$$T(t) = \langle \mathcal{C}(t), \mathcal{E}(t), \mathcal{S}(t) \rangle$$

- **Snapshots**: Immutable historical checkpoints $T(t_0), T(t_1), \dots, T(t_n)$ enabling longitudinal analysis of career velocity, capability deepening, and skill retention.
- **Continuous Capability Updates**: Ingestion pipelines consume new evidence asynchronously (e.g., GitHub activity, project completions) to update confidence ratings without full manual re-profiling.

---

## 8. Future Market Drift Detection

Job market taxonomies and demand signals experience continuous semantic and volume drift.
- **Demand Drift**: Shifts in competency frequencies $P(k \mid \text{Market}, t)$.
- **Semantic Drift**: Evolution in what a skill implies (e.g., "Full-Stack Developer" in 2018 vs. 2026).
- **Twin Drift Metric**: Measures the divergence between the candidate's capability distribution and market trajectory:
  $$\mathcal{D}(T, t) = \mathcal{D}_{\text{KL}}\Big(P_{\text{Market}}(t) \;\parallel\; P_T(t)\Big)$$

Alerts indicate when high-confidence historical capabilities are depreciating in market relevance or when adjacent emerging capabilities should be acquired.
