import type { Metadata } from 'next';
import { ThemeProvider, THEME_INIT_SCRIPT } from '@/lib/theme/ThemeProvider';
import './globals.css';

export const metadata: Metadata = {
  title: 'CareerTwin AI — Evidence-Driven Digital Career Twin',
  description:
    'Evidence-linked capability modelling, confidence-weighted talent matching, and counterfactual career simulations.',
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en" data-theme="dark" suppressHydrationWarning>
      <head>
        <script dangerouslySetInnerHTML={{ __html: THEME_INIT_SCRIPT }} />
      </head>
      <body>
        <ThemeProvider>{children}</ThemeProvider>
      </body>
    </html>
  );
}
