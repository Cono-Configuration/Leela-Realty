export interface Partner {
  id: string;
  name: string;
  type: string;
  logo: string;
}

export const partners: Partner[] = [
  {
    id: 'partner-1',
    name: 'Partner 1',
    type: 'Partner Association',
    logo: '/images/partners/partner-1.png',
  },
  {
    id: 'partner-2',
    name: 'Partner 2',
    type: 'Partner Association',
    logo: '/images/partners/partner-2.png',
  },
  {
    id: 'partner-3',
    name: 'Partner 3',
    type: 'Partner Association',
    logo: '/images/partners/partner-3.png',
  },
  {
    id: 'partner-4',
    name: 'Partner 4',
    type: 'Partner Association',
    logo: '/images/partners/partner-4.png',
  },
];
