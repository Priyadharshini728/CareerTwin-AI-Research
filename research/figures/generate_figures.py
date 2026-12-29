"""
CareerTwin AI — IEEE Publication Figure Generator

Reads generated experimental datasets from research/results/figure_data.json
and renders publication-grade high-resolution (300 DPI) PNG figures using matplotlib.
All figure numbers map 1-to-1 to keys in figure_data.json with zero hardcoded data points.

Output:
    research/figures/output/fig1_evidence_quality_vs_ccs.png
    research/figures/output/fig2_temporal_decay_trajectory.png
    research/figures/output/fig3_baseline_vs_proposed_readiness.png
    research/figures/output/fig4_skill_impact_leverage.png
    research/figures/output/fig5_counterfactual_simulation.png
    research/figures/output/fig6_longitudinal_trajectory.png
    research/figures/output/fig7_evidence_quality_vs_readiness.png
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

fig, ax = plt.subplots(figsize=(6.2, 4.0), dpi=300)
x = np.arange(len(labels))
width = 0.35

rects1 = ax.bar(x - width/2, verifiability, width, label=r'Mean Verifiability $V(e)$', color='#4a7bb0', edgecolor='#2c4c70')
rects2 = ax.bar(x + width/2, ccs, width, label=r'Capability Confidence Score $\sigma(k)$', color='#2ca02c', edgecolor='#1b611b')

ax.set_ylabel('Score in $[0, 1]$', fontsize=11)
ax.set_title('Figure 1: Evidence Verifiability vs. Calibrated CCS', fontsize=12, fontweight='bold', pad=12)
ax.set_xticks(x)
ax.set_xticklabels(labels, fontsize=10)
ax.set_ylim(0, 1.08)
ax.legend(frameon=True, facecolor='#fbfbfb', edgecolor='#cccccc', fontsize=9)

for rect in rects1 + rects2:
    h = rect.get_height()
    ax.annotate(f'{h:.3f}',
                xy=(rect.get_x() + rect.get_width() / 2, h),
                xytext=(0, 3),
                textcoords="offset points",
                ha='center', va='bottom', fontsize=8)

fig.savefig(os.path.join(OUTPUT_DIR, 'fig1_evidence_quality_vs_ccs.png'), dpi=300)
plt.close(fig)

# ----------------------------------------------------------------------
# Figure 2: Separate Subplots — Decay Curves D(Δt) & Mean CCS vs Age
# ----------------------------------------------------------------------
fig2_data = figures_data['fig2_evidenceAgeVsCCS']
lambdas_map = fig2_data['lambdas']
fig2_series = fig2_data['series']

fig, (ax_top, ax_bot) = plt.subplots(2, 1, figsize=(6.8, 5.8), dpi=300, sharex=True)
t_range = np.linspace(0, 6, 200)
palette = ['#1f77b4', '#2ca02c', '#ff7f0e', '#d62728', '#9467bd']

SKILL_DISPLAY_NAMES = {
    'skill-sql': 'SQL',
    'skill-python': 'Python',
    'skill-distributed-systems': 'Distributed Systems',
    'skill-docker': 'Docker',
    'skill-kubernetes': 'Kubernetes',
}

for idx, (skill_id, lmbda) in enumerate(sorted(lambdas_map.items(), key=lambda kv: kv[1])):
    short_name = SKILL_DISPLAY_NAMES.get(skill_id, skill_id.replace('skill-', '').replace('-', ' ').title())
    color = palette[idx % len(palette)]
    ax_top.plot(t_range, np.exp(-lmbda * t_range), color=color, linewidth=1.8,
                label=rf'{short_name} ($\lambda = {lmbda:.2f}$)')

ages = [pt['ageYears'] for pt in fig2_series]
mean_decays = [pt['decayMultiplier'] for pt in fig2_series]
mean_ccs_vals = [pt['meanCCS'] for pt in fig2_series]
point_names = [pt['candidate'] for pt in fig2_series]

ax_top.scatter(ages, mean_decays, color='#111111', s=55, zorder=5, label='Mean $D(\\Delta t)$ (Cand C & D)')
for age, d_val, name in zip(ages, mean_decays, point_names):
    offset_x = 10 if age < 2.5 else -12
    ha = 'left' if age < 2.5 else 'right'
    ax_top.annotate(f'{d_val:.3f}', xy=(age, d_val), xytext=(offset_x, 4),
                    textcoords='offset points', ha=ha, fontsize=8, fontweight='bold')

ax_top.set_ylabel(r'Decay Multiplier $D(\Delta t)$', fontsize=10.5)
ax_top.set_title('Figure 2: Per-Skill Temporal Decay & Empirical CCS Depreciation', fontsize=11.5, fontweight='bold', pad=10)
ax_top.set_ylim(0, 1.08)
ax_top.legend(frameon=True, facecolor='#fbfbfb', edgecolor='#cccccc', fontsize=7.8, ncol=2, loc='lower left')

ax_bot.bar(ages, mean_ccs_vals, width=0.55, color=['#2ca02c', '#9467bd'], edgecolor='#333333')
for age, c_val, name in zip(ages, mean_ccs_vals, point_names):
    ax_bot.annotate(f'{name}\nCCS = {c_val:.3f}', xy=(age, c_val), xytext=(0, 6),
                    textcoords='offset points', ha='center', va='bottom', fontsize=8.2, fontweight='bold')

ax_bot.set_xlabel(r'Elapsed Evidence Age $\Delta t$ (Years)', fontsize=10.5)
ax_bot.set_ylabel(r'Mean CCS $\bar{\sigma}$', fontsize=10.5)
ax_bot.set_xlim(-0.5, 6.0)
ax_bot.set_ylim(0, max(mean_ccs_vals) * 1.35)

fig.savefig(os.path.join(OUTPUT_DIR, 'fig2_temporal_decay_trajectory.png'), dpi=300)
plt.close(fig)

# ----------------------------------------------------------------------
# Figure 3: Baseline Keyword Matching vs Proposed Evidence-Aware Readiness
# ----------------------------------------------------------------------
fig3_series = figures_data['fig3_baselineVsProposedReadiness']['series']
c_labels = [
    item['candidate']
    .replace(' (Declared)', '\n(Declared Only)')
    .replace(' (Moderate)', '\n(Moderate)')
    .replace(' (Strong)', '\n(Strong)')
    .replace(' (Stale 5yr)', '\n(Stale 5yr)')
    for item in fig3_series
]
baseline_scores = [item['baselineKeywordMatch'] for item in fig3_series]
proposed_scores = [item['proposedEvidenceReadiness'] for item in fig3_series]

fig, ax = plt.subplots(figsize=(7.6, 4.7), dpi=300)
x = np.arange(len(c_labels))
width = 0.35

b_rects = ax.bar(x - width/2, baseline_scores, width, label='Traditional Keyword Baseline (ATS)', color='#d95f02', edgecolor='#993f00')
p_rects = ax.bar(x + width/2, proposed_scores, width, label=r'Proposed CareerTwin AI Model $\mathcal{M}(T, O)$', color='#1b9e77', edgecolor='#11694f')

ax.set_ylabel('Role Match / Readiness Score', fontsize=11)
ax.set_title('Figure 3: Keyword Match vs. CareerTwin Evidence Readiness', fontsize=11.5, fontweight='bold', pad=28)
ax.set_xticks(x)
ax.set_xticklabels(c_labels, fontsize=9.5)
ax.set_ylim(0, 1.15)
ax.legend(
    frameon=True,
    facecolor='#fbfbfb',
    edgecolor='#cccccc',
    fontsize=8.8,
    loc='lower center',
    bbox_to_anchor=(0.5, 1.01),
    ncol=2,
)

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

fig, ax = plt.subplots(figsize=(6.8, 3.8), dpi=300)
y_pos = np.arange(len(skill_names))

bars = ax.barh(y_pos, sis_values, color=['#1f77b4', '#aec7e8'], edgecolor='#134b73', height=0.5)
ax.set_yticks(y_pos)
ax.set_yticklabels(skill_names, fontsize=10)
ax.invert_yaxis()
ax.set_xlabel(r'Marginal Readiness Improvement $\mathrm{SIS}(k^* \mid T, O)$', fontsize=11)
ax.set_title('Figure 4: Skill Impact Score Leverage Ranking', fontsize=11.5, fontweight='bold', pad=12)
ax.set_xlim(0, max(sis_values) * 1.32)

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
# Figure 5: Counterfactual Readiness Simulation (All Evaluated Roles)
# ----------------------------------------------------------------------
fig5_series = figures_data['fig5_counterfactualComparison']['series']
opp_labels = [item['opportunityTitle'].replace(' & ', '\n& ').replace(' Engineer', '\nEngineer') for item in fig5_series]
base_vals = [item['baselineReadiness'] for item in fig5_series]
proj_vals = [item['projectedReadiness'] for item in fig5_series]
deltas = [item['difference'] for item in fig5_series]

fig, ax = plt.subplots(figsize=(6.6, 4.1), dpi=300)
x = np.arange(len(opp_labels))
width = 0.34

b_bars = ax.bar(x - width/2, base_vals, width, label='Baseline (Pre-Intervention)', color='#7f7f7f', edgecolor='#333333')
p_bars = ax.bar(x + width/2, proj_vals, width, label=r"Projected $T'$ (K8s + Pre-Cal. Decay)", color='#2ca02c', edgecolor='#1b611b')

ax.set_ylabel(r'Career Readiness $\mathcal{M}(T, O)$', fontsize=11)
ax.set_title('Figure 5: Counterfactual "What-If" Simulation (6-Month Horizon)', fontsize=11.8, fontweight='bold', pad=12)
ax.set_xticks(x)
ax.set_xticklabels(opp_labels, fontsize=9.2)
ax.set_ylim(0, max(base_vals + proj_vals) * 1.38)
ax.legend(frameon=True, facecolor='#fbfbfb', edgecolor='#cccccc', fontsize=8.8)

for rect in b_bars + p_bars:
    h = rect.get_height()
    ax.annotate(f'{h:.3f}', xy=(rect.get_x() + rect.get_width() / 2, h),
                xytext=(0, 3), textcoords='offset points', ha='center', va='bottom', fontsize=8.2)

for idx, delta in enumerate(deltas):
    sign = '+' if delta >= 0 else ''
    top_y = max(base_vals[idx], proj_vals[idx]) + 0.085
    fc = '#e8f5e9' if delta >= 0 else '#fdecea'
    ec = '#2ca02c' if delta >= 0 else '#c62828'
    ax.text(x[idx], top_y, rf'$\Delta\mathcal{{M}} = {sign}{delta:.3f}$',
            ha='center', va='bottom', fontsize=8.5,
            bbox=dict(boxstyle='round,pad=0.25', fc=fc, ec=ec, lw=1.0))

fig.savefig(os.path.join(OUTPUT_DIR, 'fig5_counterfactual_simulation.png'), dpi=300)
plt.close(fig)

# ----------------------------------------------------------------------
# Figure 6: Longitudinal Trajectory
# ----------------------------------------------------------------------
fig6_series = figures_data['fig6_longitudinalTrajectory']['series']
stages = [item['stage'] for item in fig6_series]
stage_readiness = [item['readiness'] for item in fig6_series]
stage_ccs = [item['meanCCS'] for item in fig6_series]

fig, ax = plt.subplots(figsize=(6.2, 3.9), dpi=300)
ax.plot(stages, stage_readiness, marker='o', color='#1f77b4', linewidth=2.2, markersize=8, label=r'Role Readiness $\mathcal{M}(T, O)$')
ax.plot(stages, stage_ccs, marker='s', color='#ff7f0e', linewidth=2.2, markersize=8, linestyle='--', label='Mean Capability Confidence (CCS)')

ax.set_ylabel('Score in $[0, 1]$', fontsize=11)
ax.set_title('Figure 6: Longitudinal Capability & Readiness Evolution', fontsize=12, fontweight='bold', pad=12)
ax.set_ylim(-0.06, 0.85)
ax.legend(frameon=True, facecolor='#fbfbfb', edgecolor='#cccccc', fontsize=9)

for idx, (r, c) in enumerate(zip(stage_readiness, stage_ccs)):
    ax.annotate(f'{r:.3f}', xy=(idx, r), xytext=(0, 8), textcoords='offset points', ha='center', fontsize=8.5)
    ax.annotate(f'{c:.3f}', xy=(idx, c), xytext=(0, -14), textcoords='offset points', ha='center', fontsize=8.5)

fig.savefig(os.path.join(OUTPUT_DIR, 'fig6_longitudinal_trajectory.png'), dpi=300)
plt.close(fig)

# ----------------------------------------------------------------------
# Figure 7: Evidence Condition vs Career Readiness M(T, O)
# ----------------------------------------------------------------------
fig7_series = figures_data['fig7_evidenceQualityVsReadiness']['series']
cond_labels = [item['condition'].replace(' (', '\n(') for item in fig7_series]
cond_readiness = [item['readiness'] for item in fig7_series]

fig, ax = plt.subplots(figsize=(7.2, 4.1), dpi=300)
colors = ['#d95f02', '#e6ab02', '#1b9e77', '#7570b3']
bars = ax.bar(cond_labels, cond_readiness, color=colors, width=0.55, edgecolor='#333333')

ax.set_ylabel(r'Career Readiness $\mathcal{M}(T, O)$', fontsize=11)
ax.set_title('Figure 7: Evidence Condition vs. Career Readiness (Senior Backend)', fontsize=11, fontweight='bold', pad=12)
ax.set_ylim(0, max(cond_readiness + [0.6]) * 1.25)

for bar in bars:
    h = bar.get_height()
    ax.annotate(f'{h:.3f}', xy=(bar.get_x() + bar.get_width() / 2, h),
                xytext=(0, 4), textcoords='offset points', ha='center', va='bottom', fontsize=8.8, fontweight='bold')

fig.savefig(os.path.join(OUTPUT_DIR, 'fig7_evidence_quality_vs_readiness.png'), dpi=300)
plt.close(fig)

print("All 7 publication-grade figures (300 DPI) successfully generated in research/figures/output/")
