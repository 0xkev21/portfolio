import type { MetadataRoute } from 'next';
import { getProjectList } from '@/lib/file-helpers';

const BASE_URL = 'https://hellokev.me';

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const projects = await getProjectList();

  const projectEntries: MetadataRoute.Sitemap = projects.map((project) => ({
    url: `${BASE_URL}/${project.slug}`,
    changeFrequency: 'monthly',
    priority: project.isFeatured ? 0.8 : 0.7,
  }));

  return [
    {
      url: BASE_URL,
      changeFrequency: 'weekly',
      priority: 1,
    },
    {
      url: `${BASE_URL}/projects`,
      changeFrequency: 'weekly',
      priority: 0.9,
    },
    ...projectEntries,
  ];
}
