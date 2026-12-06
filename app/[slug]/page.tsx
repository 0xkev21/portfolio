import { MDXRemote } from 'next-mdx-remote-client/rsc';
import {
  getProject,
  getProjectList,
  ProjectNotFoundError,
} from '@/lib/file-helpers';
import { notFound } from 'next/navigation';
import MaxWidthWrapper from '../components/MaxWidthWrapper';
import { jetBrainsMono } from '@/lib/fonts';
import { ArrowLeft, ArrowUp, GitHub } from 'react-feather';
import Link from 'next/link';
import Button from '../components/Button';
import Image from 'next/image';
import { Metadata, ResolvingMetadata } from 'next';
import { mdxComponents } from './components/mdx-components';

export const revalidate = 86400;

export async function generateStaticParams() {
  const projects = await getProjectList();
  return projects.map((project) => ({
    slug: project.slug,
  }));
}

type Props = {
  params: Promise<{
    slug: string;
  }>;
};

export async function generateMetadata(
  { params }: Props,
  parent: ResolvingMetadata,
): Promise<Metadata> {
  const { slug } = await params;
  try {
    const { frontmatter } = await getProject(slug);

    const previousImages = (await parent).openGraph?.images || [];

    return {
      title: frontmatter.title,
      description: frontmatter.description,
      openGraph: {
        title: frontmatter.title,
        description: frontmatter.description,
        type: 'article',
        images: [frontmatter.imagePath, ...previousImages],
      },
      twitter: {
        card: 'summary_large_image',
        title: frontmatter.title,
        description: frontmatter.description,
        images: [frontmatter.imagePath],
      },
    };
  } catch (error) {
    if (error instanceof ProjectNotFoundError) {
      return {
        title: 'Project Not Found',
      };
    }
    throw error;
  }
}

const tailwindProses = `text-(--foreground)/90 
  prose-p:text-(--foreground)/90
  prose-li:text-(--foreground)/90
  
  prose-headings:text-(--heading)
  prose-headings:font-bold 
  prose-headings:tracking-tight
  prose-strong:text-(--heading)
  
  /* 3. Links */
  prose-a:text-(--color-primary)
  prose-a:decoration-(--color-primary)/30
  hover:prose-a:decoration-(--color-primary)
  prose-a:transition-colors
  
  /* 4. Code Blocks & Quotes */
  prose-code:text-(--color-primary)
  prose-code:bg-(--color-primary)/10
  prose-code:px-1 prose-code:py-0.5 prose-code:rounded-md
  prose-code:break-words
  prose-code:before:hidden prose-code:after:hidden
  prose-blockquote:text-(--foreground)/80
  prose-blockquote:border-l-(--color-primary)
  
  /* 5. Dividers & Images */
  prose-hr:border-(--color-border)
  prose-img:rounded-2xl`;

const ProjectPage = async ({ params }: Props) => {
  const { slug } = await params;

  let project: Awaited<ReturnType<typeof getProject>>;
  try {
    project = await getProject(slug);
  } catch (error) {
    if (error instanceof ProjectNotFoundError) {
      notFound();
    }
    throw error;
  }

  const { frontmatter, content, imageWidth, imageHeight } = project;

  return (
    <MaxWidthWrapper>
      <article className="w-full max-w-3xl min-w-0 text-pretty m-auto flex flex-col gap-6 py-[clamp(4rem,10vw,6rem)]">
        <Link
          href="/projects"
          className="inline-flex w-fit items-center gap-1.5 text-xs font-medium text-(--foreground)/75 transition-colors hover:text-(--color-primary) focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-(--color-primary)"
        >
          <ArrowLeft size={14} />
          <span>All Projects</span>
        </Link>
        <header className="flex flex-col gap-4 min-w-0">
          <h1 className="text-3xl md:text-5xl font-bold mb-2">
            {frontmatter.title}
          </h1>
          <p className="font-light">{frontmatter.description}</p>
          <ul
            className={`${jetBrainsMono.className} text-xs flex flex-wrap gap-2 items-center`}
          >
            {frontmatter.tech.map((tech: string, index: number) => {
              return (
                <li
                  className="p-2 border-(--color-border) border bg-(--foreground)/3 rounded-lg"
                  key={index}
                >
                  {tech}
                </li>
              );
            })}
          </ul>
          {(frontmatter.live || frontmatter.github) && (
            <div className="flex flex-wrap gap-2">
              {frontmatter.live && (
                <Button
                  isLinkBtn
                  type="primary"
                  href={frontmatter.live}
                  target="_blank"
                  rel="noopener noreferrer"
                >
                  <ArrowUp size={14} className="rotate-45" />
                  View Live
                </Button>
              )}
              {frontmatter.github && (
                <Button
                  isLinkBtn
                  type="secondary"
                  href={frontmatter.github}
                  target="_blank"
                  rel="noopener noreferrer"
                >
                  <GitHub size={14} />
                  Source
                </Button>
              )}
            </div>
          )}
          <div className="w-full">
            <Image
              src={frontmatter.imagePath}
              alt={frontmatter.title}
              width={imageWidth}
              height={imageHeight}
              sizes="(max-width: 768px) 100vw, 768px"
              preload
              className="w-full h-auto rounded-xl"
            />
          </div>
        </header>
        <div
          className={`${tailwindProses} w-full min-w-0 max-w-none prose text-md text-(--foreground)`}
        >
          <MDXRemote source={content} components={mdxComponents} />
        </div>
        <div className="flex flex-col sm:flex-row gap-2 items-stretch">
          {frontmatter.github && (
            <Button
              type="secondary"
              href={frontmatter.github}
              isLinkBtn
              className="w-full"
              target="_blank"
              rel="noopener noreferrer"
            >
              <GitHub size={14} />
              Source
            </Button>
          )}

          {frontmatter.live && (
            <Button
              isLinkBtn
              type="primary"
              href={frontmatter.live}
              className="w-full"
              target="_blank"
              rel="noopener noreferrer"
            >
              <ArrowUp size={14} className="rotate-45" />
              View Live
            </Button>
          )}
        </div>
      </article>
    </MaxWidthWrapper>
  );
};

export default ProjectPage;
