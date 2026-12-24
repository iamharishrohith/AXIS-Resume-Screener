import './globals.css';
import type { Metadata } from 'next';
import { Urbanist } from 'next/font/google';

const urbanist = Urbanist({
  subsets: ['latin'],
  weight: ['400', '500', '600', '700', '800'],
  variable: '--font-urbanist',
  display: 'swap',
});

export const metadata: Metadata = {
  title: 'AXIS 360 — AI Resume Screener & Talent Operations',
  description: 'Explainable, unbiased, and privacy-first candidate evaluation workspace.',
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en" className={urbanist.variable}>
      <body className="bg-[#f0f1f6] text-[#15191e] font-sans antialiased min-h-screen selection:bg-[#cbece4] selection:text-[#0f7466]">
        {children}
      </body>
    </html>
  );
}
