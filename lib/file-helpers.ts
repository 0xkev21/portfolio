import matter from 'gray-matter';
import fs from 'node:fs/promises';
import path from 'node:path';
import sharp from 'sharp';
import { FEATURED_PROJECT_SLUGS } from './data';
import { getChromeWebStoreUserLabel } from './live-stats';

const SLUG_PATTERN = /^[a-z0-9-]+$/;

/**
 * Thrown when a requested project slug is invalid or does not exist in `projects/`.
 */
export class ProjectNotFoundError extends Error {
  constructor(message: string) {
    super(message);
    this.name = 'ProjectNotFoundError';
  }
}

export interface ProjectFrontmatter {
  title: string;
  description: string;
  tech: string[];
  imagePath: string;
  github?: string;
  live?: string;
  chromeWebStoreId?: string;
  userCount?: string;
  isFeatured?: boolean;
  prior?: number;
}

export interface ProjectSummary {
  slug: string;
  frontmatter: ProjectFrontmatter;
  isFeatured: boolean;
}

const featuredOrderMap = new Map<string, number>(
  FEATURED_PROJECT_SLUGS.map((slug, idx) => [slug, idx]),
);

async function resolveLiveFrontmatter(
  frontmatter: ProjectFrontmatter,
): Promise<ProjectFrontmatter> {
  if (!frontmatter.chromeWebStoreId) {
    return frontmatter;
  }

  const liveLabel = await getChromeWebStoreUserLabel(
    frontmatter.chromeWebStoreId,
  );
  if (!liveLabel) {
    return frontmatter;
  }

  return {
    ...frontmatter,
    userCount: liveLabel,
  };
}

export const getProjectList = async (): Promise<ProjectSummary[]> => {
  const fileNames = (await readDir('/projects')).filter((name) =>
    name.endsWith('.mdx'),
  );

  const projects = await Promise.all(
    fileNames.map(async (fileName) => {
      const rawContent = await readFile(`/projects/${fileName}`);
      const { data } = matter(rawContent);
      const slug = fileName.replace(/\.mdx$/, '');
      const frontmatter = await resolveLiveFrontmatter(
        data as ProjectFrontmatter,
      );

      return {
        slug,
        frontmatter,
        isFeatured: featuredOrderMap.has(slug),
      };
    }),
  );

  return projects.sort((a, b) => {
    const aFeatIdx = featuredOrderMap.get(a.slug);
    const bFeatIdx = featuredOrderMap.get(b.slug);

    if (aFeatIdx !== undefined && bFeatIdx !== undefined) {
      return aFeatIdx - bFeatIdx;
    }
    if (aFeatIdx !== undefined) return -1;
    if (bFeatIdx !== undefined) return 1;

    const aPrior = a.frontmatter.prior ?? Number.POSITIVE_INFINITY;
    const bPrior = b.frontmatter.prior ?? Number.POSITIVE_INFINITY;
    if (aPrior !== bPrior) {
      return aPrior - bPrior;
    }

    return a.frontmatter.title.localeCompare(b.frontmatter.title);
  });
};

export const getFeaturedProjectList = async (
  count = 4,
): Promise<ProjectSummary[]> => {
  const projects = await getProjectList();
  const bySlug = new Map(projects.map((p) => [p.slug, p]));

  return FEATURED_PROJECT_SLUGS.slice(0, count)
    .map((slug) => bySlug.get(slug))
    .filter((project): project is ProjectSummary => project !== undefined);
};

export const getProject = async (
  slug: string,
): Promise<{
  frontmatter: ProjectFrontmatter;
  content: string;
  imageWidth: number;
  imageHeight: number;
}> => {
  if (!SLUG_PATTERN.test(slug)) {
    throw new ProjectNotFoundError(`Invalid project slug: ${slug}`);
  }

  let rawContent: Buffer;
  try {
    rawContent = await readFile(`/projects/${slug}.mdx`);
  } catch (error) {
    if ((error as NodeJS.ErrnoException)?.code === 'ENOENT') {
      let projectsDirExists = false;
      try {
        await fs.access(
          path.join(/*turbopackIgnore: true*/ process.cwd(), 'projects'),
        );
        projectsDirExists = true;
      } catch {
        projectsDirExists = false;
      }
      if (projectsDirExists) {
        throw new ProjectNotFoundError(`Project not found: ${slug}`);
      }
    }
    throw error;
  }

  const { data, content } = matter(rawContent);
  const frontmatter = await resolveLiveFrontmatter(data as ProjectFrontmatter);

  let imageWidth = 1200;
  let imageHeight = 675;
  try {
    const relativePath = frontmatter.imagePath.replace(/^\/+/, '');
    const metadata = await sharp(
      path.join(/*turbopackIgnore: true*/ process.cwd(), 'public', relativePath),
    ).metadata();
    if (metadata.width && metadata.height) {
      imageWidth = metadata.width;
      imageHeight = metadata.height;
    }
  } catch {
    // Fallback to 16:9 default dimensions
  }

  return {
    frontmatter,
    content,
    imageWidth,
    imageHeight,
  };
};

const readDir = (dirPath: string) => {
  return fs.readdir(path.join(/*turbopackIgnore: true*/ process.cwd(), dirPath));
};

export const readFile = (filePath: string) => {
  return fs.readFile(path.join(/*turbopackIgnore: true*/ process.cwd(), filePath));
};
