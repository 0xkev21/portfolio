'use client';
import { initial, transition, whileInView } from '@/lib/animation-settings';
import type { ProjectFrontmatter } from '@/lib/file-helpers';
import { jetBrainsMono } from '@/lib/fonts';
import { motion } from 'motion/react';
import Link from 'next/link';
import { ArrowUp } from 'react-feather';

function CardMotif({ slug, isHeroCard }: { slug: string; isHeroCard: boolean }) {
  if (slug === 'laurel-tarot') {
    return (
      <svg
        aria-hidden="true"
        viewBox="0 0 220 180"
        fill="none"
        className="w-52 h-44"
      >
        <g transform="rotate(-14 95 100)">
          <rect
            x="38"
            y="28"
            width="76"
            height="116"
            rx="10"
            stroke="currentColor"
            strokeWidth="1.5"
            strokeDasharray="4 4"
          />
        </g>
        <g transform="rotate(-3 115 95)">
          <rect
            x="66"
            y="24"
            width="76"
            height="116"
            rx="10"
            fill="var(--background)"
            fillOpacity="0.65"
            stroke="currentColor"
            strokeWidth="1.5"
          />
        </g>
        <g transform="rotate(9 138 98)">
          <rect
            x="96"
            y="22"
            width="78"
            height="118"
            rx="10"
            fill="var(--background)"
            fillOpacity="0.85"
            stroke="currentColor"
            strokeWidth="1.75"
          />
          <rect
            x="104"
            y="30"
            width="62"
            height="102"
            rx="6"
            stroke="currentColor"
            strokeOpacity="0.5"
            strokeWidth="1"
          />
          <path
            d="M135 61 L138.5 76.5 L154 80 L138.5 83.5 L135 99 L131.5 83.5 L116 80 L131.5 76.5 Z"
            stroke="currentColor"
            strokeWidth="1.5"
            strokeLinejoin="round"
          />
        </g>
      </svg>
    );
  }

  if (slug === 'business-suite-voice-note') {
    return (
      <svg
        aria-hidden="true"
        viewBox="0 0 144 112"
        fill="none"
        className="w-36 h-28"
      >
        <rect
          x="14"
          y="42"
          width="12"
          height="28"
          rx="6"
          stroke="currentColor"
          strokeWidth="1.5"
        />
        <rect
          x="36"
          y="24"
          width="14"
          height="64"
          rx="7"
          fill="currentColor"
          fillOpacity="0.35"
          stroke="currentColor"
          strokeWidth="1.5"
        />
        <rect
          x="60"
          y="36"
          width="14"
          height="40"
          rx="7"
          fill="currentColor"
          fillOpacity="0.2"
          stroke="currentColor"
          strokeWidth="1.5"
        />
        <rect
          x="84"
          y="14"
          width="14"
          height="84"
          rx="7"
          fill="currentColor"
          fillOpacity="0.35"
          stroke="currentColor"
          strokeWidth="1.5"
        />
        <rect
          x="108"
          y="34"
          width="12"
          height="44"
          rx="6"
          stroke="currentColor"
          strokeWidth="1.5"
        />
      </svg>
    );
  }

  return (
    <svg
      aria-hidden="true"
      viewBox="0 0 140 140"
      fill="none"
      className={isHeroCard ? 'w-44 h-44' : 'w-32 h-32'}
    >
      <rect
        x="18"
        y="18"
        width="104"
        height="104"
        rx="20"
        stroke="currentColor"
        strokeWidth="1.25"
        strokeDasharray="4 4"
      />
      <rect
        x="38"
        y="38"
        width="64"
        height="64"
        rx="14"
        stroke="currentColor"
        strokeWidth="1.5"
      />
      <circle cx="70" cy="70" r="8" stroke="currentColor" strokeWidth="1.5" />
    </svg>
  );
}

function parseUserCount(
  userCount: string,
): { value: string; label: string } | null {
  const match = userCount.trim().match(/^(over\s+)?([\d,]+(?:\+|k|m)?)\s+(.+)$/i);
  if (!match) return null;

  const hasOver = Boolean(match[1]);
  let rawNum = match[2];
  const label = match[3].trim();

  if (/^[\d,]+$/.test(rawNum)) {
    const parsed = Number(rawNum.replace(/,/g, ''));
    if (!Number.isNaN(parsed)) {
      rawNum = parsed.toLocaleString('en-US');
    }
  }

  const value = hasOver && !rawNum.endsWith('+') ? `${rawNum}+` : rawNum;
  return { value, label };
}

const ProjectCard = ({
  slug,
  frontmatter,
  index,
}: {
  slug: string;
  index: number;
  frontmatter: ProjectFrontmatter;
}) => {
  const isHeroCard = index === 0;
  const isTallCard = index % 3 === 0;
  const parsedStat = frontmatter.userCount
    ? parseUserCount(frontmatter.userCount)
    : null;

  return (
    <motion.div
      initial={initial}
      whileInView={whileInView}
      transition={transition}
      viewport={{ once: true }}
      className={`${index % 2 === 0 ? 'lg:col-span-2' : ''} ${index % 3 === 0 ? 'lg:row-span-2' : ''} lg:last:row-start-2 lg:last:col-start-3`}
    >
      <Link key={slug} href={`/${slug}`} className="block h-full">
        <div className="group hover:border-(--color-primary) text-(--foreground) transition-colors duration-300 relative overflow-hidden bg-(--foreground)/2 h-full gap-4 p-4 border-(--color-border) border rounded-xl flex flex-col justify-between">
          {isTallCard && (
            <>
              <div
                aria-hidden="true"
                className="hidden lg:block pointer-events-none select-none absolute inset-0 z-0 opacity-80 transition-opacity duration-300 group-hover:opacity-100"
                style={{
                  backgroundImage: `
                    linear-gradient(to right, var(--color-border) 1px, transparent 1px),
                    linear-gradient(to bottom, var(--color-border) 1px, transparent 1px),
                    radial-gradient(circle 280px at 88% 72%, color-mix(in srgb, var(--color-primary) 14%, transparent), transparent 72%)
                  `,
                  backgroundSize: '28px 28px, 28px 28px, 100% 100%',
                  maskImage:
                    'radial-gradient(ellipse 90% 90% at 90% 72%, black 0%, rgba(0,0,0,0.45) 52%, transparent 82%)',
                  WebkitMaskImage:
                    'radial-gradient(ellipse 90% 90% at 90% 72%, black 0%, rgba(0,0,0,0.45) 52%, transparent 82%)',
                }}
              />
              <div
                aria-hidden="true"
                className={`hidden lg:block pointer-events-none select-none absolute right-4 z-0 text-(--color-primary)/20 transition-all duration-300 group-hover:text-(--color-primary)/35 group-hover:-translate-y-0.5 ${
                  slug === 'laurel-tarot' ? 'bottom-2' : 'bottom-4'
                }`}
              >
                <CardMotif slug={slug} isHeroCard={isHeroCard} />
              </div>
            </>
          )}

          <div className="relative z-10 flex flex-col items-start gap-2">
            <h3
              className={`pr-7 font-semibold ${
                isHeroCard ? 'text-xl lg:text-2xl' : 'text-xl'
              }`}
            >
              {frontmatter.title}
            </h3>
            <p className={`font-regular ${isHeroCard ? 'max-w-md' : ''}`}>
              {frontmatter.description}
            </p>
            {frontmatter.userCount && (
              <span
                className={`${jetBrainsMono.className} ${
                  isTallCard && parsedStat ? 'lg:hidden' : ''
                } text-sm px-2 py-1 border-(--color-primary) border rounded-full bg-(--color-primary-subtle)`}
              >
                {frontmatter.userCount}
              </span>
            )}
          </div>

          {isTallCard && parsedStat && (
            <div className="relative z-10 hidden lg:flex flex-1 flex-col justify-center gap-1 py-2">
              <span
                className={`${jetBrainsMono.className} ${
                  isHeroCard ? 'text-5xl xl:text-6xl' : 'text-4xl xl:text-5xl'
                } font-bold leading-none tracking-tight tabular-nums text-(--color-primary)`}
              >
                {parsedStat.value}
              </span>
              <span
                className={`${jetBrainsMono.className} text-xs uppercase tracking-[0.16em] text-(--foreground)/70`}
              >
                {parsedStat.label}
              </span>
            </div>
          )}

          <ul
            className={`${jetBrainsMono.className} relative z-10 flex flex-wrap gap-2 items-start`}
          >
            {frontmatter.tech.map((tech: string, index: number) => (
              <li
                className="text-xs px-2 py-1 border-(--color-border) border bg-(--foreground)/3 rounded-lg"
                key={index}
              >
                {tech}
              </li>
            ))}
          </ul>
          <div className="z-10 rotate-45 absolute top-4 right-4 text-(--foreground) transition-colors duration-300 group-hover:text-(--color-primary)">
            <ArrowUp size={20} />
          </div>
        </div>
      </Link>
    </motion.div>
  );
};

export default ProjectCard;
