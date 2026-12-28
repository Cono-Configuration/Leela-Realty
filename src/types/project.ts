export type BhkOption = '1' | '2' | '3' | 'shop';
export type ProjectFilter = 'All' | BhkOption;
export type ProjectType = 'Residential' | 'Commercial';
export type ProjectStatus = 'Available' | 'Sold Out';

export interface Project {
  id: number;
  slug: string;
  name: string;
  type: ProjectType;
  area: string;
  homes: string;
  bhk: BhkOption[];
  builder: string;
  description: string;
  rera: string | null;
  qrImage: string | null;
  photos: string[];
  coverPhoto: string | null;
  status: ProjectStatus;
  tag: string;
  sortOrder: number;
}

export type EnquiryStatus = 'New' | 'Contacted';

export interface Enquiry {
  id: number;
  name: string;
  phone: string;
  projectName: string | null;
  status: EnquiryStatus;
  createdAt: string;
}
