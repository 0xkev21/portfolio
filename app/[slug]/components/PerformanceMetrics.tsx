'use client';

import { useState } from 'react';
import { motion } from 'motion/react';
import { Info, Monitor, Smartphone, Zap } from 'react-feather';
import InteractiveFrame from './InteractiveFrame';
import { jetBrainsMono } from '@/lib/fonts';

interface LighthouseScores {
  performance: number;
  accessibility: number;
  bestPractices: number;
  seo: number;
}

type MetricTone = 'good' | 'warn' | 'poor';

interface MeasuredMetric {
  id: 'lcp' | 'fcp' | 'tbt' | 'cls' | 'ttfb';
  label: string;
  fullName: string;
  desktopValue: string;
  mobileValue: string;
  desktopPercent: number;
  mobilePercent: number;
  desktopTone: MetricTone;
  mobileTone: MetricTone;
  note: string;
}

interface PerformanceMetricsProps {
  desktop?: LighthouseScores;
  mobile?: LighthouseScores;
  auditedUrl?: string;
  auditedLabel?: string;
}

const DEFAULT_DESKTOP: LighthouseScores = {
  performance: 99,
  accessibility: 84,
  bestPractices: 77,
  seo: 100,
};

const DEFAULT_MOBILE: LighthouseScores = {
  performance: 65,
  accessibility: 84,
  bestPractices: 77,
  seo: 100,
};

const MEASURED_METRICS: MeasuredMetric[] = [
  {
    id: 'lcp',
    label: 'LCP',
    fullName: 'Largest Contentful Paint',
    desktopValue: '0.7s',
    mobileValue: '3.1s',
    desktopPercent: 18,
    mobilePercent: 66,
    desktopTone: 'good',
    mobileTone: 'warn',
    note: 'Desktop paints the hero section in 0.7s (score 0.99); simulated slow-4G + 4x CPU mobile throttling increases image & JS load to 3.1s (score 0.74).',
  },
  {
    id: 'fcp',
    label: 'FCP',
    fullName: 'First Contentful Paint',
    desktopValue: '0.5s',
    mobileValue: '1.4s',
    desktopPercent: 15,
    mobilePercent: 32,
    desktopTone: 'good',
    mobileTone: 'good',
    note: 'Pre-rendered Next.js HTML arrives immediately, hitting 0.5s on desktop (score 1.00) and 1.4s on throttled mobile (score 0.98).',
  },
  {
    id: 'tbt',
    label: 'TBT',
    fullName: 'Total Blocking Time',
    desktopValue: '70ms',
    mobileValue: '1,780ms',
    desktopPercent: 12,
    mobilePercent: 92,
    desktopTone: 'good',
    mobileTone: 'poor',
    note: 'Desktop completes main-thread hydration in 70ms (score 0.99), while 4x CPU mobile throttling exposes 1,780ms of blocking script execution (score 0.10).',
  },
  {
    id: 'cls',
    label: 'CLS',
    fullName: 'Cumulative Layout Shift',
    desktopValue: '0.00',
    mobileValue: '0.00',
    desktopPercent: 4,
    mobilePercent: 4,
    desktopTone: 'good',
    mobileTone: 'good',
    note: 'Zero layout shift (0.00, score 1.00) across both desktop and mobile viewports thanks to explicit media sizing and stable typography.',
  },
  {
    id: 'ttfb',
    label: 'TTFB',
    fullName: 'Time to First Byte',
    desktopValue: '60ms',
    mobileValue: '80ms',
    desktopPercent: 10,
    mobilePercent: 14,
    desktopTone: 'good',
    mobileTone: 'good',
    note: 'Served as a pre-rendered Next.js route (x-nextjs-prerender: 1, x-vercel-cache: HIT behind Cloudflare), keeping root document response at 60ms desktop / 80ms mobile.',
  },
];

function toneColor(tone: MetricTone): string {
  if (tone === 'good') return 'bg-(--color-success)';
  if (tone === 'warn') return 'bg-(--color-primary)';
  return 'bg-(--color-error)';
}

function ScoreGauge({ label, score }: { label: string; score: number }) {
  const radius = 30;
  const circumference = 2 * Math.PI * radius;
  const clamped = Math.max(0, Math.min(100, score));
  const strokeDashoffset = circumference - (clamped / 100) * circumference;

  const toneStroke =
    clamped >= 90
      ? 'var(--color-success)'
      : clamped >= 75
        ? 'var(--color-primary)'
        : 'var(--color-error)';

  return (
    <div className="flex flex-col items-center gap-1.5 py-2">
      <div className="relative h-20 w-20">
        <svg viewBox="0 0 80 80" className="h-full w-full -rotate-90">
          <circle
            cx="40"
            cy="40"
            r={radius}
            fill="none"
            stroke="var(--color-border)"
            strokeWidth="6"
          />
          <motion.circle
            cx="40"
            cy="40"
            r={radius}
            fill="none"
            stroke={toneStroke}
            strokeWidth="6"
            strokeLinecap="round"
            strokeDasharray={circumference}
            initial={false}
            animate={{ strokeDashoffset }}
            transition={{ type: 'spring', stiffness: 180, damping: 24 }}
          />
        </svg>
        <div className="absolute inset-0 flex items-center justify-center">
          <span
            className={`${jetBrainsMono.className} text-base font-bold tabular-nums text-(--foreground)`}
          >
            {clamped}
          </span>
        </div>
      </div>
      <span className="text-xs font-medium text-(--foreground)/85">
        {label}
      </span>
    </div>
  );
}

export default function PerformanceMetrics({
  desktop = DEFAULT_DESKTOP,
  mobile = DEFAULT_MOBILE,
  auditedUrl = 'laureltarot.com',
  auditedLabel = 'Lighthouse 13.7 · Dec 2026',
}: PerformanceMetricsProps) {
  const [device, setDevice] = useState<'desktop' | 'mobile'>('desktop');
  const [selectedMetricId, setSelectedMetricId] =
    useState<MeasuredMetric['id']>('lcp');

  const activeScores = device === 'desktop' ? desktop : mobile;
  const activeMetric =
    MEASURED_METRICS.find((m) => m.id === selectedMetricId) ??
    MEASURED_METRICS[0];

  const controls = (
    <div
      role="tablist"
      aria-label="Lighthouse device profile"
      className="inline-flex max-w-full flex-wrap rounded-lg border border-(--color-border) bg-(--background) p-0.5"
    >
      {(
        [
          { id: 'desktop', label: 'Desktop', Icon: Monitor },
          { id: 'mobile', label: 'Mobile', Icon: Smartphone },
        ] as const
      ).map(({ id, label, Icon }) => {
        const active = device === id;
        return (
          <button
            key={id}
            type="button"
            role="tab"
            aria-selected={active}
            onClick={() => setDevice(id)}
            className={`relative inline-flex items-center gap-1.5 rounded-md px-2.5 py-1 text-xs font-medium transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-(--color-primary) ${
              active
                ? 'text-(--foreground)'
                : 'text-(--foreground)/70 hover:text-(--foreground)'
            }`}
          >
            {active && (
              <motion.span
                layoutId="perf-device-pill"
                transition={{ type: 'spring', stiffness: 420, damping: 32 }}
                className="absolute inset-0 rounded-md border border-(--color-primary)/40 bg-(--color-primary-subtle)"
              />
            )}
            <Icon size={12} className="relative z-10" />
            <span className="relative z-10">{label}</span>
          </button>
        );
      })}
    </div>
  );

  return (
    <InteractiveFrame
      title={`Lighthouse Audit — ${auditedUrl}`}
      icon={<Zap size={16} />}
      controls={controls}
      footer={
        <span>
          Measured live against{' '}
          <code className={jetBrainsMono.className}>{auditedUrl}</code> (
          {auditedLabel}). Click any metric row to inspect the breakdown.
        </span>
      }
    >
      {/* 4 Lighthouse gauges */}
      <div className="grid grid-cols-2 gap-2 border-b border-(--color-border) pb-4 sm:grid-cols-4">
        <ScoreGauge label="Performance" score={activeScores.performance} />
        <ScoreGauge label="Accessibility" score={activeScores.accessibility} />
        <ScoreGauge
          label="Best Practices"
          score={activeScores.bestPractices}
        />
        <ScoreGauge label="SEO" score={activeScores.seo} />
      </div>

      {/* Measured timing & stability metrics */}
      <div className="mt-4 divide-y divide-(--color-border) rounded-lg border border-(--color-border)">
        {MEASURED_METRICS.map((metric) => {
          const selected = metric.id === selectedMetricId;
          const displayVal =
            device === 'desktop' ? metric.desktopValue : metric.mobileValue;
          const barPercent =
            device === 'desktop' ? metric.desktopPercent : metric.mobilePercent;
          const tone =
            device === 'desktop' ? metric.desktopTone : metric.mobileTone;

          return (
            <button
              key={metric.id}
              type="button"
              onClick={() => setSelectedMetricId(metric.id)}
              aria-pressed={selected}
              className={`flex w-full flex-col gap-2 px-3.5 py-2.5 text-left transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-(--color-primary) ${
                selected
                  ? 'bg-(--color-primary-subtle)'
                  : 'bg-(--background) hover:bg-(--foreground)/[0.025]'
              }`}
            >
              <div className="flex items-center justify-between gap-2 text-xs">
                <span className="font-semibold text-(--foreground)">
                  {metric.label}{' '}
                  <span className="font-normal text-(--foreground)/70">
                    &mdash; {metric.fullName}
                  </span>
                </span>
                <span
                  className={`${jetBrainsMono.className} font-semibold tabular-nums text-(--foreground)`}
                >
                  {displayVal}
                </span>
              </div>
              <div className="h-1.5 w-full overflow-hidden rounded-full bg-(--color-border)">
                <motion.div
                  className={`h-full rounded-full ${toneColor(tone)}`}
                  initial={false}
                  animate={{ width: `${barPercent}%` }}
                  transition={{ type: 'spring', stiffness: 220, damping: 28 }}
                />
              </div>
            </button>
          );
        })}
      </div>

      {/* Active metric note */}
      <div className="mt-3 flex items-start gap-2 rounded-lg border border-(--color-border) bg-(--foreground)/[0.025] px-3 py-2.5 text-xs leading-relaxed text-(--foreground)/85">
        <Info size={14} className="mt-0.5 shrink-0 text-(--color-primary)" />
        <p>
          <strong className="text-(--foreground)">{activeMetric.label}:</strong>{' '}
          {activeMetric.note}
        </p>
      </div>
    </InteractiveFrame>
  );
}
