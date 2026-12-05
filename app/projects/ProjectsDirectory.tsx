'use client';

import { useMemo, useState } from 'react';
import Image from 'next/image';
import Link from 'next/link';
import { motion } from 'motion/react';
import { ArrowRight, ExternalLink, GitHub } from 'react-feather';
import type { ProjectSummary } from '@/lib/file-helpers';
import { jetBrainsMono } from '@/lib/fonts';

interface ProjectsDirectoryProps {
  projects: ProjectSummary[];
}

export default function ProjectsDirectory({
  projects,
}: ProjectsDirectoryProps) {
  const [selectedTech, setSelectedTech] = useState<string>('All');

  const techOptions = useMemo(() => {
    const counts = new Map<string, number>();
    for (const p of projects) {
      for (const t of p.frontmatter.tech) {
        counts.set(t, (counts.get(t) ?? 0) + 1);
      }
    }
    const sorted = Array.from(counts.entries())
      .sort((a, b) => b[1] - a[1] || a[0].localeCompare(b[0]))
      .map(([name]) => name);
    return ['All', ...sorted];
  }, [projects]);

  const filteredProjects = useMemo(() => {
    if (selectedTech === 'All') return projects;
    return projects.filter((p) => p.frontmatter.tech.includes(selectedTech));
  }, [projects, selectedTech]);

  return (
    <div className="flex flex-col gap-6">
      {/* Filter pills & count */}
      <div className="isolate flex flex-wrap items-center justify-between gap-3 border-b border-(--color-border) pb-4">
        <div
          role="tablist"
          aria-label="Filter projects by technology"
          className="flex flex-wrap gap-1.5"
        >
          {techOptions.map((tech) => {
            const active = selectedTech === tech;
            return (
              <button
                key={tech}
                type="button"
                role="tab"
                aria-selected={active}
                onClick={() => setSelectedTech(tech)}
                className={`${jetBrainsMono.className} relative rounded-lg border px-2.5 py-1.5 text-xs font-medium transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-(--color-primary) ${
                  active
                    ? 'border-(--color-primary)/40 text-(--foreground)'
                    : 'border-(--color-border) bg-(--background) text-(--foreground)/75 hover:border-(--color-primary)/50 hover:text-(--foreground)'
                }`}
              >
                {active && (
                  <motion.span
                    layoutId="projects-filter-pill"
                    transition={{ type: 'spring', stiffness: 420, damping: 32 }}
                    className="absolute inset-0 rounded-lg bg-(--color-primary-subtle)"
                  />
                )}
                <span className="relative z-10">{tech}</span>
              </button>
            );
          })}
        </div>

        <p
          className={`${jetBrainsMono.className} text-xs tabular-nums text-(--foreground)/75`}
        >
          Showing {filteredProjects.length} of {projects.length} projects
        </p>
      </div>

      {/* 2-column project grid */}
      <div className="grid gap-5 md:grid-cols-2">
        {filteredProjects.map(({ slug, frontmatter, isFeatured }) => (
          <article
            key={slug}
            className="group flex flex-col overflow-hidden rounded-xl border border-(--color-border) bg-(--foreground)/[0.02] transition-colors duration-300 hover:border-(--color-primary)"
          >
            <Link
              href={`/${slug}`}
              className="flex flex-1 flex-col focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-(--color-primary)"
            >
              <div className="relative aspect-video w-full overflow-hidden border-b border-(--color-border) bg-(--background)">
                <Image
                  src={frontmatter.imagePath}
                  alt={frontmatter.title}
                  fill
                  sizes="(max-width: 768px) 100vw, 50vw"
                  className="object-cover transition-transform duration-300 group-hover:scale-[1.02]"
                />
              </div>

              <div className="flex flex-1 flex-col justify-between gap-4 p-5">
                <div className="flex flex-col gap-2">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <h2 className="text-xl font-semibold tracking-tight text-(--foreground)">
                      {frontmatter.title}
                    </h2>
                    <div className="flex flex-wrap items-center gap-1.5">
                      {isFeatured && (
                        <span
                          className={`${jetBrainsMono.className} rounded-full border border-(--color-primary) bg-(--color-primary-subtle) px-2 py-0.5 text-[11px] font-medium text-(--foreground)`}
                        >
                          Featured
                        </span>
                      )}
                      {frontmatter.userCount && (
                        <span
                          className={`${jetBrainsMono.className} rounded-full border border-(--color-border) bg-(--background) px-2 py-0.5 text-[11px] text-(--foreground)/80`}
                        >
                          {frontmatter.userCount}
                        </span>
                      )}
                    </div>
                  </div>

                  <p className="text-sm leading-relaxed text-(--foreground)/80">
                    {frontmatter.description}
                  </p>
                </div>

                <ul
                  className={`${jetBrainsMono.className} flex flex-wrap gap-1.5`}
                >
                  {frontmatter.tech.map((item) => (
                    <li
                      key={item}
                      className="rounded-md border border-(--color-border) bg-(--foreground)/[0.03] px-2 py-1 text-xs text-(--foreground)/85"
                    >
                      {item}
                    </li>
                  ))}
                </ul>
              </div>
            </Link>

            <div className="flex flex-wrap items-center justify-between gap-3 border-t border-(--color-border) bg-(--background) px-5 py-3 text-xs">
              <Link
                href={`/${slug}`}
                className="inline-flex items-center gap-1.5 font-semibold text-(--color-primary) hover:underline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-(--color-primary)"
              >
                <span>Read Case Study</span>
                <ArrowRight size={13} />
              </Link>

              <div className="flex items-center gap-3">
                {frontmatter.github && (
                  <a
                    href={frontmatter.github}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1 text-(--foreground)/75 transition-colors hover:text-(--foreground) focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-(--color-primary)"
                  >
                    <GitHub size={13} />
                    <span>Source</span>
                  </a>
                )}
                {frontmatter.live && (
                  <a
                    href={frontmatter.live}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1 text-(--foreground)/75 transition-colors hover:text-(--foreground) focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-(--color-primary)"
                  >
                    <ExternalLink size={13} />
                    <span>Live</span>
                  </a>
                )}
              </div>
            </div>
          </article>
        ))}
      </div>
    </div>
  );
}
