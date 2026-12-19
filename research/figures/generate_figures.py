"""
CareerTwin AI — IEEE Publication Figure Generator

Reads generated experimental datasets from research/results/figure_data.json
and renders publication-grade vector/high-resolution PNG figures using matplotlib.

Output:
    research/figures/output/fig1_evidence_quality_vs_ccs.png
    research/figures/output/fig2_temporal_decay_trajectory.png
    research/figures/output/fig3_baseline_vs_proposed_readiness.png
    research/figures/output/fig4_skill_impact_leverage.png
    research/figures/output/fig5_counterfactual_simulation.png
    research/figures/output/fig6_longitudinal_trajectory.png
"""

import json
import os
import numpy as np
import matplotlib.pyplot as plt

# Matplotlib IEEE paper style configuration
plt.rcParams['font.sans-serif'] = 'DejaVu Sans', 'Arial', 'Helvetica'
plt.rcParams['font.family'] = 'sans-serif'
plt.rcParams['figure.autolayout'] = True
plt.rcParams['axes.edgecolor'] = '#333333'
plt.rcParams['axes.linewidth'] = 0.8
plt.rcParams['axes.grid'] = True
plt.rcParams['grid.alpha'] = 0.4
plt.rcParams['grid.linestyle'] = '--'

BASE_DIR = os.path.dirname(os.path.abspath(__file__))
DATA_PATH = os.path.join(BASE_DIR, '..', 'results', 'figure_data.json')
OUTPUT_DIR = os.path.join(BASE_DIR, 'output')

os.makedirs(OUTPUT_DIR, exist_ok=True)

with open(DATA_PATH, 'r', encoding='utf-8') as f:
    payload = json.load(f)

figures_data = payload['figures']

# ----------------------------------------------------------------------
# Figure 1: Evidence Quality vs Capability Confidence Score (CCS)
# ----------------------------------------------------------------------
fig1_series = figures_data['fig1_evidenceQualityVsCCS']['series']
labels = [item['candidate'] for item in fig1_series]
verifiability = [item['verifiability'] for item in fig1_series]
ccs = [item['ccs'] for item in fig1_series]

fig, ax = plt.subplots(figsize=(6, 4), dpi=300)
x = np.arange(len(labels))
width = 0.35

rects1 = ax.bar(x - width/2, verifiability, width, label=r'Mean Verifiability $V(e)$', color='#4a7bb0', edgecolor='#2c4c70')
rects2 = ax.bar(x + width/2, ccs, width, label=r'Capability Confidence Score $\sigma(k)$', color='#2ca02c', edgecolor='#1b611b')

ax.set_ylabel('Score in $[0, 1]$', fontsize=11)
ax.set_title('Figure 1: Evidence Verifiability vs. Calibrated CCS', fontsize=12, fontweight='bold', pad=12)
ax.set_xticks(x)
ax.set_xticklabels(labels, fontsize=10)
ax.set_ylim(0, 1.05)
ax.legend(frameon=True, facecolor='#fbfbfb', edgecolor='#cccccc', fontsize=9)

for rect in rects1 + rects2:
    h = rect.get_height()
    ax.annotate(f'{h:.2f}',
                xy=(rect.get_x() + rect.get_width() / 2, h),
                xytext=(0, 3),
                textcoords="offset points",
                ha='center', va='bottom', fontsize=8)

fig.savefig(os.path.join(OUTPUT_DIR, 'fig1_evidence_quality_vs_ccs.png'), dpi=300)
plt.close(fig)

# ----------------------------------------------------------------------
# Figure 2: Temporal Decay Trajectory D(Δt) = exp(-λ Δt)
# ----------------------------------------------------------------------
fig, ax = plt.subplots(figsize=(6.5, 4), dpi=300)
t_range = np.linspace(0, 6, 200)

for lmbda, color, style in [(0.10, '#1f77b4', '-'), (0.20, '#ff7f0e', '-'), (0.30, '#d62728', '--')]:
    d_curve = np.exp(-lmbda * t_range)
    ax.plot(t_range, d_curve, linestyle=style, color=color, linewidth=2, label=rf'$\lambda = {lmbda:.2f}$' + (' (Default Systems)' if lmbda == 0.20 else ''))

# Overlay empirical candidate points
ax.scatter([0.083], [0.643], color='#2ca02c', s=70, zorder=5, label=r'Candidate C (Recent: $\Delta t=1$mo, CCS=0.643)')
ax.scatter([5.0], [0.334], color='#9467bd', s=70, zorder=5, label=r'Candidate D (Stale: $\Delta t=5$yr, CCS=0.334)')

ax.set_xlabel(r'Elapsed Time Horizon $\Delta t$ (Years)', fontsize=11)
ax.set_ylabel(r'Decay Factor $D(\Delta t)$ / Confidence Score', fontsize=11)
ax.set_title('Figure 2: Temporal Decay Velocity & Empirical Skill Depreciation', fontsize=12, fontweight='bold', pad=12)
ax.set_xlim(0, 6)
ax.set_ylim(0, 1.05)
ax.legend(frameon=True, facecolor='#fbfbfb', edgecolor='#cccccc', fontsize=8.5, loc='upper right')

fig.savefig(os.path.join(OUTPUT_DIR, 'fig2_temporal_decay_trajectory.png'), dpi=300)
plt.close(fig)

# ----------------------------------------------------------------------
# Figure 3: Baseline Keyword Matching vs Proposed Evidence-Aware Readiness
# ----------------------------------------------------------------------
fig5_series = figures_data['fig5_baselineVsProposedReadiness']['series']
c_labels = [item['candidate'].replace(' (Declared)', '\n(Declared Only)').replace(' (Moderate)', '\n(Moderate)').replace(' (Strong)', '\n(Strong)').replace(' (Stale 5yr)', '\n(Stale 5yr)') for item in fig5_series]
baseline_scores = [item['baselineKeywordMatch'] for item in fig5_series]
proposed_scores = [item['proposedEvidenceReadiness'] for item in fig5_series]

fig, ax = plt.subplots(figsize=(7, 4.2), dpi=300)
x = np.arange(len(c_labels))
width = 0.35

b_rects = ax.bar(x - width/2, baseline_scores, width, label='Traditional Keyword Baseline (ATS)', color='#d95f02', edgecolor='#993f00')
p_rects = ax.bar(x + width/2, proposed_scores, width, label=r'Proposed CareerTwin AI Model $\mathcal{M}(T, O)$', color='#1b9e77', edgecolor='#11694f')

ax.set_ylabel('Role Match / Readiness Score', fontsize=11)
ax.set_title('Figure 3: Traditional Keyword Match vs. CareerTwin Evidence Readiness', fontsize=12, fontweight='bold', pad=12)
ax.set_xticks(x)
ax.set_xticklabels(c_labels, fontsize=9.5)
ax.set_ylim(0, 1.15)
ax.legend(frameon=True, facecolor='#fbfbfb', edgecolor='#cccccc', fontsize=9, loc='upper right')

for rect in b_rects + p_rects:
    h = rect.get_height()
    ax.annotate(f'{h:.3f}',
                xy=(rect.get_x() + rect.get_width() / 2, h),
                xytext=(0, 3),
                textcoords="offset points",
                ha='center', va='bottom', fontsize=8)

fig.savefig(os.path.join(OUTPUT_DIR, 'fig3_baseline_vs_proposed_readiness.png'), dpi=300)
plt.close(fig)

# ----------------------------------------------------------------------
# Figure 4: Skill Impact Score (SIS) Ranking
# ----------------------------------------------------------------------
fig4_series = figures_data['fig4_skillImpactRanking']['series']
skill_names = [item['skillName'] for item in fig4_series]
sis_values = [item['sis'] for item in fig4_series]

fig, ax = plt.subplots(figsize=(6, 3.5), dpi=300)
y_pos = np.arange(len(skill_names))

bars = ax.barh(y_pos, sis_values, color=['#1f77b4', '#aec7e8'], edgecolor='#134b73', height=0.5)
ax.set_yticks(y_pos)
ax.set_yticklabels(skill_names, fontsize=10)
ax.invert_yaxis()
ax.set_xlabel(r'Marginal Readiness Improvement $\mathrm{SIS}(k^* \mid T, O)$', fontsize=11)
ax.set_title('Figure 4: Skill Impact Score Leverage Ranking', fontsize=12, fontweight='bold', pad=12)
ax.set_xlim(0, max(sis_values) * 1.3)

for bar in bars:
    w = bar.get_width()
    ax.annotate(f'+{w:.3f}',
                xy=(w, bar.get_y() + bar.get_height() / 2),
                xytext=(5, 0),
                textcoords="offset points",
                ha='left', va='center', fontsize=9, fontweight='bold')

fig.savefig(os.path.join(OUTPUT_DIR, 'fig4_skill_impact_leverage.png'), dpi=300)
plt.close(fig)

# ----------------------------------------------------------------------
# Figure 5: Counterfactual Readiness Simulation
# ----------------------------------------------------------------------
fig7_series = figures_data['fig7_counterfactualComparison']['series']
states = ['Baseline\n(Pre-Intervention)', r"Projected $T'$\n(K8s Acquired + Decay)"]
readiness_vals = [item['readiness'] for item in fig7_series]

fig, ax = plt.subplots(figsize=(5, 3.8), dpi=300)
colors = ['#7f7f7f', '#2ca02c']
bars = ax.bar(states, readiness_vals, color=colors, width=0.45, edgecolor='#333333')

ax.set_ylabel(r'Career Readiness $\mathcal{M}(T, O)$', fontsize=11)
ax.set_title('Figure 5: Counterfactual "What-If" Simulation Delta', fontsize=12, fontweight='bold', pad=12)
ax.set_ylim(0, 0.8)

for bar in bars:
    h = bar.get_height()
    ax.annotate(f'{h:.3f}',
                xy=(bar.get_x() + bar.get_width() / 2, h),
                xytext=(0, 4),
                textcoords="offset points",
                ha='center', va='bottom', fontsize=9.5, fontweight='bold')

delta = readiness_vals[1] - readiness_vals[0]
ax.annotate(rf'$\Delta\mathcal{{M}} = +{delta:.3f}$',
            xy=(0.5, (readiness_vals[0] + readiness_vals[1]) / 2),
            xytext=(0.5, 0.65),
            ha='center', fontsize=10,
            bbox=dict(boxstyle="round,pad=0.3", fc="#e8f5e9", ec="#2ca02c", lw=1.2))

fig.savefig(os.path.join(OUTPUT_DIR, 'fig5_counterfactual_simulation.png'), dpi=300)
plt.close(fig)

# ----------------------------------------------------------------------
# Figure 6: Longitudinal Trajectory
# ----------------------------------------------------------------------
fig6_series = figures_data['fig6_longitudinalTrajectory']['series']
stages = [item['stage'] for item in fig6_series]
stage_readiness = [item['readiness'] for item in fig6_series]
stage_ccs = [item['meanCCS'] for item in fig6_series]

fig, ax = plt.subplots(figsize=(6, 3.8), dpi=300)
ax.plot(stages, stage_readiness, marker='o', color='#1f77b4', linewidth=2.2, markersize=8, label=r'Role Readiness $\mathcal{M}(T, O)$')
ax.plot(stages, stage_ccs, marker='s', color='#ff7f0e', linewidth=2.2, markersize=8, linestyle='--', label='Mean Capability Confidence (CCS)')

ax.set_ylabel('Score in $[0, 1]$', fontsize=11)
ax.set_title('Figure 6: Longitudinal Capability & Readiness Evolution', fontsize=12, fontweight='bold', pad=12)
ax.set_ylim(-0.05, 0.85)
ax.legend(frameon=True, facecolor='#fbfbfb', edgecolor='#cccccc', fontsize=9)

for idx, (r, c) in enumerate(zip(stage_readiness, stage_ccs)):
    ax.annotate(f'{r:.3f}', xy=(idx, r), xytext=(0, 8), textcoords='offset points', ha='center', fontsize=8.5)
    ax.annotate(f'{c:.3f}', xy=(idx, c), xytext=(0, -14), textcoords='offset points', ha='center', fontsize=8.5)

fig.savefig(os.path.join(OUTPUT_DIR, 'fig6_longitudinal_trajectory.png'), dpi=300)
plt.close(fig)

print("All 6 publication-grade figures successfully generated in research/figures/output/")
