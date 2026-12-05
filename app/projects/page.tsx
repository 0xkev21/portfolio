import type { Metadata } from 'next';
import Link from 'next/link';
import { ArrowLeft } from 'react-feather';
import MaxWidthWrapper from '../components/MaxWidthWrapper';
import ProjectsDirectory from './ProjectsDirectory';
import { getProjectList } from '@/lib/file-helpers';

export const revalidate = 86400;

export const metadata: Metadata = {
  title: 'Projects',
  description:
    'All web, mobile, desktop, and creative engineering projects built by Kev.',
};

export default async function ProjectsPage() {
  const projects = await getProjectList();

  return (
    <MaxWidthWrapper>
      <main className="flex flex-col gap-8 py-[clamp(4rem,10vw,6rem)]">
        <div className="flex flex-col items-start gap-3">
          <Link
            href="/"
            className="inline-flex items-center gap-1.5 text-xs font-medium text-(--foreground)/75 transition-colors hover:text-(--color-primary) focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-(--color-primary)"
          >
            <ArrowLeft size={14} />
            <span>Back to Home</span>
          </Link>

          <h1 className="text-3xl font-bold tracking-tight text-(--foreground) md:text-5xl">
            All Projects
          </h1>
          <p className="max-w-2xl text-sm leading-relaxed text-(--foreground)/80 md:text-base">
            Every shipped build across web, mobile, desktop, browser extensions,
            and interactive graphics — complete with interactive architecture
            breakdowns.
          </p>
        </div>

        <ProjectsDirectory projects={projects} />
      </main>
    </MaxWidthWrapper>
  );
}
