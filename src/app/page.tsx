import styles from './page.module.css';

interface ResearchPillar {
  title: string;
  description: string;
}

const RESEARCH_PILLARS: ResearchPillar[] = [
  {
    title: 'Evidence-Driven Digital Career Twin',
    description:
      'Grounded representation of career trajectories moving beyond static resumes to verifiable artifact-linked competence graphs.',
  },
  {
    title: 'Declared Skill vs Demonstrated Capability',
    description:
      'Formal distinction between self-claimed keywords and empirically demonstrated competencies extracted from verifiable artifacts.',
  },
  {
    title: 'Capability Confidence Score (CCS)',
    description:
      'Probabilistic certainty metric integrating verifiability factor, domain relevance, and skill recency decay.',
  },
  {
    title: 'Evidence-Linked Skills',
    description:
      'Auditable provenance linking each capability node to repositories, pull requests, certifications, and technical deliverables.',
  },
  {
    title: 'Explainable Talent–Opportunity Matching',
    description:
      'Transparent match decomposition breaking scores into verified competencies, transferable potential, and unverified risk factors.',
  },
  {
    title: 'Skill-Gap Analysis',
    description:
      'Quantitative identification of capability deltas relative to target role requirements and competency thresholds.',
  },
  {
    title: 'Skill Impact Score (SIS)',
    description:
      'Marginal readiness gain estimating the quantitative leverage of acquiring specific capabilities on opportunity accessibility.',
  },
  {
    title: 'Counterfactual / What-If Career Simulation',
    description:
      'Sandboxed readiness projections assessing the longitudinal impact of hypothetical learning milestones and experience gains.',
  },
  {
    title: 'Longitudinal Career Twin Snapshots',
    description:
      'Time-series state graph tracking capability retention, growth velocity, and historical confidence trajectories.',
  },
  {
    title: 'Continuous Capability Updates',
    description:
      'Asynchronous ingestion pipeline continuously updating capability ratings as new evidence artifacts are produced.',
  },
  {
    title: 'Future Market Drift Detection',
    description:
      'Tracking semantic divergence and market demand shifts to alert when competencies risk depreciation or emerging gaps open.',
  },
];

export default function HomePage() {
  return (
    <main className={styles.container}>
      <header className={styles.hero}>
        <div className={styles.badge}>Research Foundation Initialized</div>
        <h1 className={styles.title}>CareerTwin AI</h1>
        <p className={styles.subtitle}>
          Evidence-Driven Digital Career Twin — A principled framework for verifiable capability modelling,
          confidence-weighted talent matching, and counterfactual career readiness simulation.
        </p>

        <div className={styles.statusCard}>
          <div className={styles.statusIndicator}>
            <span className={styles.statusDot} />
            <span>Workspace Foundation Ready</span>
          </div>
          <div className={styles.statusDetails}>
            Stack: Next.js 15 (App Router) • TypeScript • Vanilla CSS Modules • API Layer Ready
          </div>
        </div>
      </header>

      <section>
        <h2 className={styles.sectionTitle}>Research Concept Roadmap</h2>
        <div className={styles.grid}>
          {RESEARCH_PILLARS.map((pillar, idx) => (
            <article key={pillar.title} className={`${styles.card} glass-panel`}>
              <div className={styles.cardHeader}>
                <span className={styles.cardIndex}>
                  PILLAR {String(idx + 1).padStart(2, '0')}
                </span>
              </div>
              <h3 className={styles.cardTitle}>{pillar.title}</h3>
              <p className={styles.cardDescription}>{pillar.description}</p>
              <div className={styles.cardStatus}>STATUS: Contract Defined • Implementation Pending</div>
            </article>
          ))}
        </div>
      </section>

      <footer className={styles.footer}>
        <div>CareerTwin AI — Evidence-Driven Digital Career Twin Prototype</div>
        <div>Research Direction Foundation Phase • No Mock Results Injected</div>
      </footer>
    </main>
  );
}
