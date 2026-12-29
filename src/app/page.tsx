import React from 'react';
import {
  CTASection,
  FeaturesSection,
  HeroSection,
  HowItWorksSection,
  PortalEntrySection,
  ProblemSolutionSection,
  ProductPreviewSection,
  PublicFooter,
  PublicNavbar,
  ResearchCredibilitySection,
} from '@/components/marketing';
import styles from '@/components/marketing/marketing.module.css';

export default function HomePage() {
  return (
    <div className={styles.page}>
      <PublicNavbar />
      <main>
        <HeroSection />
        <ProblemSolutionSection />
        <FeaturesSection />
        <HowItWorksSection />
        <ProductPreviewSection />
        <ResearchCredibilitySection />
        <PortalEntrySection />
        <CTASection />
      </main>
      <PublicFooter />
    </div>
  );
}
