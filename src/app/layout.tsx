import type { Metadata } from 'next';
import './globals.css';

export const metadata: Metadata = {
  title: 'CareerTwin AI — Evidence-Driven Digital Career Twin',
  description:
    'Research prototype for evidence-linked capability modelling, confidence-weighted matching, and counterfactual career simulations.',
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  );
}
