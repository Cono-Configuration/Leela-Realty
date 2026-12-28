import type { Metadata } from 'next';
import { Hero } from '@/components/home/Hero';
import { OurPartners } from '@/components/home/OurPartners';
import { PropertyFinder } from '@/components/portfolio/PropertyFinder';
import { GetInTouchSection } from '@/components/layout/GetInTouchSection';
import { siteConfig } from '@/data/siteConfig';

export const metadata: Metadata = {
  title: {
    absolute: `${siteConfig.business.name} | Spaces That Build Your Future`,
  },
  description:
    'Leela Realty offers residential 1, 2, and 3 BHK homes and commercial shop spaces in Palghar, Maharashtra.',
  alternates: {
    canonical: '/',
  },
};

export default function HomePage() {
  return (
    <>
      <Hero selectedFilter="All" />
      <OurPartners />
      <PropertyFinder variant="ivory" />
      <GetInTouchSection variant="navy" />
    </>
  );
}
