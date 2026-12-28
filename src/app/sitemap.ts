import type { MetadataRoute } from 'next';
import { getAllProjects } from '@/lib/projects';
import { getSiteUrl } from '@/lib/siteUrl';
import type { Project } from '@/types/project';

export const dynamic = 'force-dynamic';

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const baseUrl = await getSiteUrl();

  const staticRoutes: MetadataRoute.Sitemap = [
    {
      url: `${baseUrl}/`,
      changeFrequency: 'weekly',
      priority: 1,
    },
    {
      url: `${baseUrl}/about`,
      changeFrequency: 'monthly',
      priority: 0.8,
    },
    {
      url: `${baseUrl}/projects`,
      changeFrequency: 'weekly',
      priority: 0.9,
    },
    {
      url: `${baseUrl}/contact`,
      changeFrequency: 'monthly',
      priority: 0.8,
    },
  ];

  let projects: Project[] = [];
  try {
    projects = await getAllProjects();
  } catch {
    projects = [];
  }

  const projectRoutes: MetadataRoute.Sitemap = projects.map((project) => ({
    url: `${baseUrl}/projects/${project.slug}`,
    changeFrequency: 'weekly',
    priority: 0.85,
  }));

  return [...staticRoutes, ...projectRoutes];
}
