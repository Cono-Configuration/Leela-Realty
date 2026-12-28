'use client';

import { useState, type FormEvent } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { ArrowRight, ChevronDown, Home, LayoutGrid, MapPin, Search } from 'lucide-react';
import type { ProjectFilter } from '@/types/project';
import './Hero.css';

const HOMES_OPTIONS: { value: ProjectFilter; label: string }[] = [
  { value: 'All', label: '1–3 BHK' },
  { value: '1', label: '1 BHK' },
  { value: '2', label: '2 BHK' },
  { value: '3', label: '3 BHK' },
  { value: 'shop', label: 'Shops' },
];

const LOCATION_OPTIONS = ['Palghar', 'Palghar West', 'Palghar East'];

const PROPERTY_TYPE_OPTIONS: { value: 'any' | 'residential' | 'shop'; label: string }[] = [
  { value: 'any', label: 'Any Type' },
  { value: 'residential', label: 'Residential' },
  { value: 'shop', label: 'Shops / Commercial' },
];

export interface HeroSearchCriteria {
  filter: ProjectFilter;
  location: string;
  propertyType: 'any' | 'residential' | 'shop';
}

interface HeroProps {
  selectedFilter?: ProjectFilter;
  onSearch?: (criteria: HeroSearchCriteria) => void;
}

export function Hero({ selectedFilter = 'All', onSearch }: HeroProps) {
  const router = useRouter();
  const [homesFilter, setHomesFilter] = useState<ProjectFilter>(selectedFilter);
  const [prevSelectedFilter, setPrevSelectedFilter] = useState<ProjectFilter>(selectedFilter);
  const [locationValue, setLocationValue] = useState('Palghar');
  const [propertyType, setPropertyType] = useState<'any' | 'residential' | 'shop'>('any');

  if (selectedFilter !== prevSelectedFilter) {
    setPrevSelectedFilter(selectedFilter);
    setHomesFilter(selectedFilter);
  }

  const currentHomesLabel =
    HOMES_OPTIONS.find((opt) => opt.value === homesFilter)?.label ?? '1–3 BHK';

  const currentTypeLabel =
    PROPERTY_TYPE_OPTIONS.find((opt) => opt.value === propertyType)?.label ?? 'Any Type';

  const handlePropertyTypeChange = (nextType: 'any' | 'residential' | 'shop') => {
    setPropertyType(nextType);
    if (nextType === 'shop') {
      setHomesFilter('shop');
    } else if (nextType === 'residential' && homesFilter === 'shop') {
      setHomesFilter('All');
    }
  };

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    const effectiveFilter: ProjectFilter =
      propertyType === 'shop' && homesFilter === 'All' ? 'shop' : homesFilter;

    if (onSearch) {
      onSearch({
        filter: effectiveFilter,
        location: locationValue,
        propertyType,
      });
      return;
    }

    const params = new URLSearchParams();
    if (effectiveFilter !== 'All') {
      params.set('bhk', effectiveFilter);
    }
    if (locationValue && locationValue !== 'Palghar') {
      params.set('location', locationValue);
    }
    if (propertyType && propertyType !== 'any' && effectiveFilter !== 'shop') {
      params.set('type', propertyType);
    }
    const query = params.toString();
    router.push(query ? `/projects?${query}` : '/projects');
  };

  return (
    <section className="hero" id="home">
      <div className="hero-bg">
        <img
          src="/images/hero.jpg"
          alt="Modern luxury residence at twilight"
        />
        <div className="overlay"></div>
      </div>

      <div className="hero-content">
        <div className="hero-main">
          <div className="hero-eyebrow-row">
            <span className="hero-eyebrow-line" aria-hidden="true"></span>
            <span className="hero-eyebrow-text">Dream • Invest • Achieve</span>
          </div>

          <h1 className="hero-title">
            <span className="hero-title-line-1">Spaces that build</span>
            <span className="hero-title-line-2">your future.</span>
          </h1>

          <p className="hero-subtitle">
            Premium real estate solutions for a smarter tomorrow.
          </p>

          <div className="hero-actions">
            <Link href="/projects" className="hero-cta-btn">
              <span>View Projects</span>
              <ArrowRight size={18} strokeWidth={2} aria-hidden="true" />
            </Link>
          </div>
        </div>

        <form className="hero-search-bar" onSubmit={handleSubmit} role="search" aria-label="Filter projects">
          <div className="search-field search-dropdown">
            <Home size={22} className="search-icon" aria-hidden="true" />
            <div className="search-field-text">
              <span className="search-value">{currentHomesLabel}</span>
              <span className="search-sublabel">Homes</span>
            </div>
            <ChevronDown size={17} className="search-chevron" aria-hidden="true" />
            <select
              aria-label="Homes"
              className="search-select-overlay"
              value={homesFilter}
              onChange={(e) => setHomesFilter(e.target.value as ProjectFilter)}
            >
              {HOMES_OPTIONS.map((option) => (
                <option key={option.value} value={option.value}>
                  {option.label}
                </option>
              ))}
            </select>
          </div>

          <div className="search-divider" aria-hidden="true"></div>

          <div className="search-field search-dropdown">
            <MapPin size={22} className="search-icon" aria-hidden="true" />
            <div className="search-field-text">
              <span className="search-value">{locationValue}</span>
              <span className="search-sublabel">Location</span>
            </div>
            <ChevronDown size={17} className="search-chevron" aria-hidden="true" />
            <select
              aria-label="Location"
              className="search-select-overlay"
              value={locationValue}
              onChange={(e) => setLocationValue(e.target.value)}
            >
              {LOCATION_OPTIONS.map((loc) => (
                <option key={loc} value={loc}>
                  {loc}
                </option>
              ))}
            </select>
          </div>

          <div className="search-divider" aria-hidden="true"></div>

          <div className="search-field search-dropdown">
            <LayoutGrid size={22} className="search-icon" aria-hidden="true" />
            <div className="search-field-text">
              <span className="search-value">{currentTypeLabel}</span>
              <span className="search-sublabel">Property Type</span>
            </div>
            <ChevronDown size={17} className="search-chevron" aria-hidden="true" />
            <select
              aria-label="Property Type"
              className="search-select-overlay"
              value={propertyType}
              onChange={(e) =>
                handlePropertyTypeChange(e.target.value as 'any' | 'residential' | 'shop')
              }
            >
              {PROPERTY_TYPE_OPTIONS.map((option) => (
                <option key={option.value} value={option.value}>
                  {option.label}
                </option>
              ))}
            </select>
          </div>

          <button type="submit" className="search-submit-btn">
            <Search size={18} strokeWidth={2.1} aria-hidden="true" />
            <span>Search</span>
          </button>
        </form>
      </div>

      <span className="hero-rep-label">Representative image</span>
    </section>
  );
}
