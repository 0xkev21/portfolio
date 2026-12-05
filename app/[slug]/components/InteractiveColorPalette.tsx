'use client';

import { useMemo, useState } from 'react';
import { ArrowRight, Check, Copy, Eye } from 'react-feather';
import InteractiveFrame from './InteractiveFrame';
import { jetBrainsMono } from '@/lib/fonts';

export interface PaletteSwatch {
  name: string;
  role: string;
  hex: string;
}

interface InteractiveColorPaletteProps {
  theme?: 'light' | 'dark';
  colors?: PaletteSwatch[];
}

const DEFAULT_PALETTE: PaletteSwatch[] = [
  { name: 'Forest Green', role: 'Primary Brand Surface', hex: '#2C4034' },
  { name: 'Sage Moss', role: 'Active Pill / Secondary', hex: '#3D5245' },
  { name: 'Warm Parchment', role: 'Light Page Canvas', hex: '#F5F4F0' },
  { name: 'Deep Ink', role: 'Primary Body Text', hex: '#1F2421' },
  { name: 'Tarot Terracotta', role: 'Editorial Accent', hex: '#B56A45' },
];

const PRESET_PAIRINGS = [
  { label: 'Hero Banner', bgHex: '#2C4034', fgHex: '#F5F4F0' },
  { label: 'Reading Card', bgHex: '#F5F4F0', fgHex: '#1F2421' },
  { label: 'Nav Active Pill', bgHex: '#3D5245', fgHex: '#F5F4F0' },
  { label: 'Accent Label', bgHex: '#F5F4F0', fgHex: '#B56A45' },
] as const;

function hexToRgb(hex: string): [number, number, number] {
  const clean = hex.replace('#', '');
  const full =
    clean.length === 3
      ? clean
          .split('')
          .map((c) => c + c)
          .join('')
      : clean.padEnd(6, '0').slice(0, 6);
  const num = parseInt(full, 16);
  return [(num >> 16) & 255, (num >> 8) & 255, num & 255];
}

function relativeLuminance(hex: string): number {
  const [r, g, b] = hexToRgb(hex).map((channel) => {
    const s = channel / 255;
    return s <= 0.03928 ? s / 12.92 : Math.pow((s + 0.055) / 1.055, 2.4);
  });
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
}

function contrastRatio(hexA: string, hexB: string): number {
  const l1 = relativeLuminance(hexA);
  const l2 = relativeLuminance(hexB);
  const lighter = Math.max(l1, l2);
  const darker = Math.min(l1, l2);
  return (lighter + 0.05) / (darker + 0.05);
}

export default function InteractiveColorPalette({
  theme = 'light',
  colors = DEFAULT_PALETTE,
}: InteractiveColorPaletteProps) {
  const initialBg =
    theme === 'dark' ? colors[0]?.hex ?? '#2C4034' : colors[2]?.hex ?? '#F5F4F0';
  const initialFg =
    theme === 'dark' ? colors[2]?.hex ?? '#F5F4F0' : colors[3]?.hex ?? '#1F2421';

  const [bgHex, setBgHex] = useState<string>(initialBg);
  const [fgHex, setFgHex] = useState<string>(initialFg);
  const [copiedHex, setCopiedHex] = useState<string | null>(null);

  const ratio = useMemo(() => contrastRatio(bgHex, fgHex), [bgHex, fgHex]);
  const passesAaNormal = ratio >= 4.5;
  const passesAaLarge = ratio >= 3.0;
  const passesAaa = ratio >= 7.0;

  const handleCopyHex = async (hex: string) => {
    try {
      await navigator.clipboard.writeText(hex);
      setCopiedHex(hex);
      window.setTimeout(() => setCopiedHex(null), 1500);
    } catch {
      setCopiedHex(null);
    }
  };

  const controls = (
    <div className="flex flex-wrap gap-1.5">
      {PRESET_PAIRINGS.map((preset) => {
        const active =
          bgHex.toUpperCase() === preset.bgHex.toUpperCase() &&
          fgHex.toUpperCase() === preset.fgHex.toUpperCase();
        return (
          <button
            key={preset.label}
            type="button"
            onClick={() => {
              setBgHex(preset.bgHex);
              setFgHex(preset.fgHex);
            }}
            className={`rounded-md border px-2 py-1 text-[11px] font-medium transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-(--color-primary) ${
              active
                ? 'border-(--color-primary) bg-(--color-primary-subtle) text-(--foreground)'
                : 'border-(--color-border) bg-(--background) text-(--foreground)/80 hover:border-(--color-primary)/50'
            }`}
          >
            {preset.label}
          </button>
        );
      })}
    </div>
  );

  return (
    <InteractiveFrame
      title="Brand Palette & WCAG Contrast Explorer"
      icon={<Eye size={16} />}
      controls={controls}
      footer={
        <span>
          Extracted from Laurel&apos;s Tarot production UI tokens. Pair any
          surface and foreground swatch to verify WCAG 2.1 readability.
        </span>
      }
    >
      {/* Swatch pickers */}
      <div className="grid gap-4 md:grid-cols-2">
        <div className="min-w-0">
          <p className="mb-2 text-xs font-semibold text-(--foreground)">
            Surface (Background)
          </p>
          <div className="divide-y divide-(--color-border) rounded-lg border border-(--color-border)">
            {colors.map((swatch) => {
              const selected =
                bgHex.toUpperCase() === swatch.hex.toUpperCase();
              return (
                <div
                  key={`bg-${swatch.hex}`}
                  className={`flex items-center justify-between gap-2 px-3 py-2 text-xs ${
                    selected ? 'bg-(--color-primary-subtle)' : 'bg-(--background)'
                  }`}
                >
                  <button
                    type="button"
                    onClick={() => setBgHex(swatch.hex)}
                    className="flex flex-1 items-center gap-2.5 text-left focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-(--color-primary)"
                  >
                    <span
                      className="h-5 w-5 shrink-0 rounded border border-(--color-border)"
                      style={{ backgroundColor: swatch.hex }}
                    />
                    <span className="min-w-0">
                      <span className="block font-medium text-(--foreground)">
                        {swatch.name}
                      </span>
                      <span className="block text-[11px] text-(--foreground)/70">
                        {swatch.role}
                      </span>
                    </span>
                  </button>
                  <button
                    type="button"
                    onClick={() => void handleCopyHex(swatch.hex)}
                    title={`Copy ${swatch.hex}`}
                    className={`${jetBrainsMono.className} inline-flex items-center gap-1 rounded border border-(--color-border) bg-(--background) px-1.5 py-0.5 text-[11px] text-(--foreground)/80 hover:border-(--color-primary)`}
                  >
                    {copiedHex === swatch.hex ? (
                      <Check size={10} />
                    ) : (
                      <Copy size={10} />
                    )}
                    {swatch.hex}
                  </button>
                </div>
              );
            })}
          </div>
        </div>

        <div className="min-w-0">
          <p className="mb-2 text-xs font-semibold text-(--foreground)">
            Typography (Foreground)
          </p>
          <div className="divide-y divide-(--color-border) rounded-lg border border-(--color-border)">
            {colors.map((swatch) => {
              const selected =
                fgHex.toUpperCase() === swatch.hex.toUpperCase();
              return (
                <div
                  key={`fg-${swatch.hex}`}
                  className={`flex items-center justify-between gap-2 px-3 py-2 text-xs ${
                    selected ? 'bg-(--color-primary-subtle)' : 'bg-(--background)'
                  }`}
                >
                  <button
                    type="button"
                    onClick={() => setFgHex(swatch.hex)}
                    className="flex flex-1 items-center gap-2.5 text-left focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-(--color-primary)"
                  >
                    <span
                      className="h-5 w-5 shrink-0 rounded border border-(--color-border)"
                      style={{ backgroundColor: swatch.hex }}
                    />
                    <span className="min-w-0">
                      <span className="block font-medium text-(--foreground)">
                        {swatch.name}
                      </span>
                      <span className="block text-[11px] text-(--foreground)/70">
                        {swatch.role}
                      </span>
                    </span>
                  </button>
                  <span
                    className={`${jetBrainsMono.className} text-[11px] text-(--foreground)/70`}
                  >
                    {selected ? 'Active' : swatch.hex}
                  </span>
                </div>
              );
            })}
          </div>
        </div>
      </div>

      {/* Live WCAG contrast meter + mini UI preview */}
      <div className="mt-4 grid gap-4 border-t border-(--color-border) pt-4 md:grid-cols-2">
        <div className="min-w-0 flex flex-col justify-between gap-3 rounded-lg border border-(--color-border) bg-(--foreground)/[0.02] p-3.5">
          <div className="flex items-baseline justify-between">
            <span className="text-xs font-medium text-(--foreground)/80">
              WCAG 2.1 Contrast Ratio
            </span>
            <span
              className={`${jetBrainsMono.className} text-xl font-bold tabular-nums text-(--foreground)`}
            >
              {ratio.toFixed(2)}:1
            </span>
          </div>

          <div className="flex flex-wrap gap-2 text-[11px] font-medium">
            {[
              { label: 'AA Large (3:1)', pass: passesAaLarge },
              { label: 'AA Normal (4.5:1)', pass: passesAaNormal },
              { label: 'AAA (7:1)', pass: passesAaa },
            ].map((badge) => (
              <span
                key={badge.label}
                className={`rounded-md border px-2 py-1 tabular-nums ${
                  badge.pass
                    ? 'border-(--color-success)/50 bg-(--color-success)/15 text-(--foreground)'
                    : 'border-(--color-error)/50 bg-(--color-error)/15 text-(--foreground)'
                }`}
              >
                {badge.pass ? 'PASS' : 'FAIL'} &middot; {badge.label}
              </span>
            ))}
          </div>

          <p className="text-xs text-(--foreground)/75">
            {passesAaNormal
              ? 'Safe for body copy, booking labels, and form controls at any font size.'
              : passesAaLarge
                ? 'Reserve this foreground exclusively for large headings (18pt+) or bold accent badges.'
                : 'Insufficient contrast for text — pair with Warm Parchment or Deep Ink instead.'}
          </p>
        </div>

        {/* Live Laurel's Tarot Reading Funnel Preview */}
        <div
          className="min-w-0 flex flex-col justify-between gap-3 rounded-lg border border-(--color-border) p-4 transition-colors"
          style={{ backgroundColor: bgHex, color: fgHex }}
        >
          <div>
            <p className="text-base font-bold tracking-tight">
              Discover Your Right Path
            </p>
            <p className="mt-1 text-xs opacity-90">
              1-on-1 Tarot Reading Package &middot; 45 min live consultation
              with curated reflection notes.
            </p>
          </div>
          <div className="flex items-center justify-between gap-2 pt-1">
            <span
              className={`${jetBrainsMono.className} text-xs opacity-85 tabular-nums`}
            >
              {fgHex} on {bgHex}
            </span>
            <span
              className="inline-flex items-center gap-1 rounded-full border px-3 py-1 text-xs font-semibold"
              style={{ borderColor: fgHex }}
            >
              Book Reading
              <ArrowRight size={12} />
            </span>
          </div>
        </div>
      </div>
    </InteractiveFrame>
  );
}
