'use client';

import { useState } from 'react';
import { motion } from 'motion/react';
import { Globe, Layers, Monitor, Shield, Smartphone } from 'react-feather';
import InteractiveFrame from './InteractiveFrame';
import { jetBrainsMono } from '@/lib/fonts';

type PlatformId = 'android' | 'linux' | 'web';

interface ArtifactRow {
  format: string;
  size: string;
  target: string;
}

interface PlatformTarget {
  id: PlatformId;
  label: string;
  runtime: string;
  adapterNote: string;
  pipelineStep: string;
  artifacts: ArtifactRow[];
}

const PLATFORMS: PlatformTarget[] = [
  {
    id: 'android',
    label: 'Android',
    runtime: 'Expo SDK 58 · React Native 0.88',
    adapterNote:
      'Uses native AsyncStorage, Expo Haptics, and ViewShot PNG export for instant KBZPay/WavePay summary cards in Viber & Telegram.',
    pipelineStep: 'EAS / Gradle CI builds arm64 APK & Play Store AAB on tag push',
    artifacts: [
      { format: '.apk (arm64-v8a)', size: '~15 MB', target: 'Direct sideload' },
      { format: '.apk (Universal)', size: '~42 MB', target: 'All ABIs' },
      { format: '.aab', size: '~15 MB', target: 'Play Store bundle' },
    ],
  },
  {
    id: 'linux',
    label: 'Linux Desktop',
    runtime: 'Tauri v2 · Rust WebView',
    adapterNote:
      'Wraps the Metro web export in a lightweight Rust shell (`src-tauri/`) with desktop top navigation and native file save dialogs.',
    pipelineStep:
      'GitHub Actions release.yml compiles .deb and portable .AppImage binaries',
    artifacts: [
      { format: '.deb', size: '~4.5 MB', target: 'Debian / Ubuntu / Mint' },
      { format: '.AppImage', size: '~55 MB', target: 'Portable Linux x64' },
    ],
  },
  {
    id: 'web',
    label: 'Web PWA',
    runtime: 'Static Metro Export · GitHub Pages',
    adapterNote:
      'Serves the same NativeWind v4 UI directly in desktop/mobile browsers using `localStorage` fallback and client-side CSV/JSON export.',
    pipelineStep: 'deploy-web.yml exports static bundle on push to main',
    artifacts: [
      { format: 'Static HTML/JS', size: 'Zero-install', target: 'Any modern browser' },
    ],
  },
];

const CSV_SAMPLES = [
  { raw: '=SUM(A1:A5)', reason: 'Spreadsheet formula trigger (=)' },
  { raw: '+cmd|" /C calc"!A0', reason: 'DDE command prefix (+)' },
  { raw: '@evil_macro', reason: 'Formula invocation (@)' },
  { raw: 'Su Myat (CS-214)', reason: 'Benign student record' },
] as const;

function sanitizeCsvCell(value: string): { output: string; escaped: boolean } {
  const trimmed = value.trimStart();
  if (/^[=+\-@\t\r]/.test(trimmed)) {
    return { output: `'${value}`, escaped: true };
  }
  return { output: value, escaped: false };
}

export default function CrossPlatformBuildMatrix() {
  const [platformId, setPlatformId] = useState<PlatformId>('android');
  const [sanitizeEnabled, setSanitizeEnabled] = useState(true);

  const active =
    PLATFORMS.find((p) => p.id === platformId) ?? PLATFORMS[0];

  const controls = (
    <div
      role="tablist"
      aria-label="Target build platform"
      className="inline-flex max-w-full flex-wrap rounded-lg border border-(--color-border) bg-(--background) p-0.5"
    >
      {PLATFORMS.map((p) => {
        const isSelected = p.id === platformId;
        const Icon =
          p.id === 'android'
            ? Smartphone
            : p.id === 'linux'
              ? Monitor
              : Globe;
        return (
          <button
            key={p.id}
            type="button"
            role="tab"
            aria-selected={isSelected}
            onClick={() => setPlatformId(p.id)}
            className={`relative inline-flex items-center gap-1.5 rounded-md px-2.5 py-1 text-xs font-medium transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-(--color-primary) ${
              isSelected
                ? 'text-(--foreground)'
                : 'text-(--foreground)/70 hover:text-(--foreground)'
            }`}
          >
            {isSelected && (
              <motion.span
                layoutId="cl-platform-pill"
                transition={{ type: 'spring', stiffness: 420, damping: 32 }}
                className="absolute inset-0 rounded-md border border-(--color-primary)/40 bg-(--color-primary-subtle)"
              />
            )}
            <Icon size={12} className="relative z-10" />
            <span className="relative z-10">{p.label}</span>
          </button>
        );
      })}
    </div>
  );

  return (
    <InteractiveFrame
      title="Universal Build Matrix & CSV Formula Guard"
      icon={<Layers size={16} />}
      controls={controls}
      footer={
        <span>
          Single React 19 + TypeScript + NativeWind codebase packaged across 3
          targets via <code className={jetBrainsMono.className}>.github/workflows/release.yml</code>.
        </span>
      }
    >
      {/* Selected target details */}
      <div className="mb-4 rounded-lg border border-(--color-border) bg-(--foreground)/[0.02] p-3.5">
        <div className="mb-2 flex flex-wrap items-center justify-between gap-2">
          <span className="text-xs font-semibold text-(--foreground)">
            {active.runtime}
          </span>
          <span className={`${jetBrainsMono.className} text-[11px] text-(--color-primary)`}>
            {active.pipelineStep}
          </span>
        </div>
        <p className="mb-3 text-xs leading-relaxed text-(--foreground)/80">
          {active.adapterNote}
        </p>

        <div className="divide-y divide-(--color-border) rounded-lg border border-(--color-border) bg-(--background)">
          {active.artifacts.map((art) => (
            <div
              key={art.format}
              className="flex flex-wrap items-center justify-between gap-2 px-3 py-2 text-xs"
            >
              <span
                className={`${jetBrainsMono.className} font-semibold text-(--foreground)`}
              >
                {art.format}
              </span>
              <span className="text-(--foreground)/75">{art.target}</span>
              <span
                className={`${jetBrainsMono.className} tabular-nums font-medium text-(--color-primary)`}
              >
                {art.size}
              </span>
            </div>
          ))}
        </div>
      </div>

      {/* CSV Formula Injection Sanitizer */}
      <div className="border-t border-(--color-border) pt-4">
        <div className="mb-2.5 flex flex-wrap items-center justify-between gap-2">
          <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-(--foreground)">
            <Shield size={13} className="text-(--color-primary)" />
            CSV Export Formula-Injection Sanitizer
          </span>
          <button
            type="button"
            onClick={() => setSanitizeEnabled((v) => !v)}
            className={`rounded-md border px-2.5 py-1 text-xs font-medium transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-(--color-primary) ${
              sanitizeEnabled
                ? 'border-(--color-success)/60 bg-(--color-success)/15 text-(--foreground)'
                : 'border-(--color-error)/60 bg-(--color-error)/15 text-(--foreground)'
            }`}
          >
            {sanitizeEnabled ? 'Guard: Enabled' : 'Guard: Disabled'}
          </button>
        </div>

        <div className="divide-y divide-(--color-border) rounded-lg border border-(--color-border)">
          {CSV_SAMPLES.map((sample) => {
            const result = sanitizeEnabled
              ? sanitizeCsvCell(sample.raw)
              : {
                  output: sample.raw,
                  escaped: /^[=+\-@\t\r]/.test(sample.raw.trimStart()),
                };
            const isThreat = /^[=+\-@\t\r]/.test(sample.raw.trimStart());

            return (
              <div
                key={sample.raw}
                className="flex flex-wrap items-center justify-between gap-2 px-3 py-2 text-xs"
              >
                <div className="min-w-0">
                  <code
                    className={`${jetBrainsMono.className} break-all font-medium text-(--foreground)`}
                  >
                    {result.output}
                  </code>
                  <span className="ml-2 text-[11px] text-(--foreground)/70">
                    {sample.reason}
                  </span>
                </div>
                <span
                  className={`${jetBrainsMono.className} shrink-0 rounded px-2 py-0.5 text-[10px] font-semibold ${
                    !isThreat
                      ? 'border border-(--color-border) bg-(--foreground)/[0.04] text-(--foreground)/80'
                      : sanitizeEnabled
                        ? 'border border-(--color-success)/50 bg-(--color-success)/15 text-(--foreground)'
                        : 'border border-(--color-error)/50 bg-(--color-error)/15 text-(--foreground)'
                  }`}
                >
                  {!isThreat
                    ? 'CLEAN'
                    : sanitizeEnabled
                      ? 'PREFIXED (\x27)'
                      : 'UNESCAPED'}
                </span>
              </div>
            );
          })}
        </div>
      </div>
    </InteractiveFrame>
  );
}
