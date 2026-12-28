import type { Metadata } from 'next';
import type { ReactNode } from 'react';
import { EnquiryProvider } from '@/components/providers/EnquiryProvider';
import { SiteShell } from '@/components/layout/SiteShell';
import { Footer } from '@/components/layout/Footer';
import { siteConfig } from '@/data/siteConfig';
import '@/styles/global.css';

export const metadata: Metadata = {
  metadataBase: new URL(process.env.NEXT_PUBLIC_SITE_URL || 'http://localhost:3000'),
  title: {
    default: `${siteConfig.business.name} | Spaces That Build Your Future`,
    template: `%s | ${siteConfig.business.name}`,
  },
  description: siteConfig.business.description,
  icons: {
    icon: '/logo-mark.png',
    apple: '/logo-mark.png',
  },
  openGraph: {
    type: 'website',
    siteName: siteConfig.business.name,
    title: `${siteConfig.business.name} | Spaces That Build Your Future`,
    description: siteConfig.business.description,
    images: ['/images/hero.jpg'],
  },
};

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="en">
      <head>
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="anonymous" />
        <link
          href="https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700&family=Libre+Caslon+Display&family=Playfair+Display:wght@400;500;600;700&display=swap"
          rel="stylesheet"
        />
      </head>
      <body>
        <EnquiryProvider>
          <SiteShell footer={<Footer />}>{children}</SiteShell>
        </EnquiryProvider>
      </body>
    </html>
  );
}
