'use client';

import type { ReactNode } from 'react';

interface InteractiveFrameProps {
  title: string;
  icon?: ReactNode;
  controls?: ReactNode;
  footer?: ReactNode;
  children: ReactNode;
  className?: string;
}

/**
 * Shared container shell for interactive MDX case-study widgets.
 * Uses `not-prose` to isolate controls and typography from Tailwind Typography defaults.
 */
export default function InteractiveFrame({
  title,
  icon,
  controls,
  footer,
  children,
  className = '',
}: InteractiveFrameProps) {
  return (
    <section
      className={`not-prose isolate my-8 w-full max-w-full min-w-0 overflow-hidden rounded-xl border border-(--color-border) bg-(--background) ${className}`}
    >
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-(--color-border) bg-(--foreground)/[0.025] px-4 py-3">
        <div className="flex items-center gap-2.5 min-w-0">
          {icon && (
            <span className="flex shrink-0 items-center text-(--color-primary)">
              {icon}
            </span>
          )}
          <h3 className="text-sm font-semibold leading-snug tracking-tight text-(--foreground)">
            {title}
          </h3>
        </div>
        {controls && (
          <div className="flex max-w-full min-w-0 flex-wrap items-center gap-2">
            {controls}
          </div>
        )}
      </div>

      <div className="min-w-0 p-3 sm:p-4 md:p-5">{children}</div>

      {footer && (
        <div className="border-t border-(--color-border) bg-(--foreground)/[0.02] px-4 py-2.5 text-xs break-words text-(--foreground)/75">
          {footer}
        </div>
      )}
    </section>
  );
}
