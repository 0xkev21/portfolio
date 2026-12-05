'use client';

import { useEffect, useState } from 'react';
import { motion } from 'motion/react';
import { ArrowDown, ArrowUp, BookOpen, Pause, Play, Volume2 } from 'react-feather';
import InteractiveFrame from './InteractiveFrame';
import { jetBrainsMono } from '@/lib/fonts';

interface PoemAct {
  roman: string;
  progress: number;
  line: string;
  act: string;
  ascAct: string;
}

const POEM_ACTS: PoemAct[] = [
  {
    roman: 'I',
    progress: 0.1,
    line: 'Everything scatters into ash',
    act: 'The Scattering Ash',
    ascAct: 'Golden Dawn',
  },
  {
    roman: 'II',
    progress: 0.24,
    line: 'and I refuse to believe',
    act: 'The Monolithic Weight',
    ascAct: 'Carved Sunlight',
  },
  {
    roman: 'III',
    progress: 0.38,
    line: 'the spark outlives the collapse',
    act: 'The Suspended Spark',
    ascAct: 'Shattered Cage',
  },
  {
    roman: 'IV',
    progress: 0.52,
    line: 'The drift reveals',
    act: 'The Drift & Void',
    ascAct: 'Solar Shockwave',
  },
  {
    roman: 'V',
    progress: 0.66,
    line: 'we are only dust in motion',
    act: 'Stress Fractures',
    ascAct: 'Kintsugi Seams',
  },
  {
    roman: 'VI',
    progress: 0.8,
    line: 'It is a lie that',
    act: 'The Obsidian Horizon',
    ascAct: 'Surface Breach',
  },
  {
    roman: 'VII',
    progress: 0.93,
    line: 'what shatters can reform in light',
    act: 'Reformation in Light',
    ascAct: 'Luminous Launchpad',
  },
];

function capitalise(text: string): string {
  return text.charAt(0).toUpperCase() + text.slice(1);
}

export default function PalindromePoemScrubber() {
  const [progressPct, setProgressPct] = useState(14);
  const [truthMode, setTruthMode] = useState<0 | 1>(0);
  const [isPlaying, setIsPlaying] = useState(false);

  const progress = progressPct / 100;

  // Auto-scrub simulates scrolling down into the bedrock (p > 0.94 flips truthMode) and back up
  useEffect(() => {
    if (!isPlaying) return;
    const id = window.setInterval(() => {
      setProgressPct((prev) => {
        if (truthMode === 0) {
          const next = prev + 2;
          if (next > 94) {
            setTruthMode(1);
            return 94;
          }
          return next;
        }
        const next = prev - 2;
        if (next <= 8) {
          setTruthMode(0);
          setIsPlaying(false);
          return 8;
        }
        return next;
      });
    }, 110);
    return () => window.clearInterval(id);
  }, [isPlaying, truthMode]);

  const handleSliderChange = (value: number) => {
    setIsPlaying(false);
    setProgressPct(value);
    if (value > 94 && truthMode === 0) {
      setTruthMode(1);
    }
  };

  // Find closest act to current scroll progress
  const activeAct = POEM_ACTS.reduce((closest, item) =>
    Math.abs(item.progress - progress) < Math.abs(closest.progress - progress)
      ? item
      : closest,
  );

  const orderedLines =
    truthMode === 0 ? POEM_ACTS : [...POEM_ACTS].reverse();

  const controls = (
    <div className="flex flex-wrap items-center gap-2">
      <div
        role="tablist"
        aria-label="Reading direction"
        className="inline-flex max-w-full flex-wrap rounded-lg border border-(--color-border) bg-(--background) p-0.5"
      >
        {(
          [
            { mode: 0 as const, label: 'Descent', Icon: ArrowDown },
            { mode: 1 as const, label: 'Ascent', Icon: ArrowUp },
          ] as const
        ).map(({ mode, label, Icon }) => {
          const active = truthMode === mode;
          return (
            <button
              key={mode}
              type="button"
              role="tab"
              aria-selected={active}
              onClick={() => {
                setIsPlaying(false);
                setTruthMode(mode);
              }}
              className={`relative inline-flex items-center gap-1 rounded-md px-2.5 py-1 text-xs font-medium transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-(--color-primary) ${
                active
                  ? 'text-(--foreground)'
                  : 'text-(--foreground)/70 hover:text-(--foreground)'
              }`}
            >
              {active && (
                <motion.span
                  layoutId="poaf-mode-pill"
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

      <button
        type="button"
        onClick={() => setIsPlaying((p) => !p)}
        className="inline-flex items-center gap-1.5 rounded-lg border border-(--color-border) bg-(--background) px-2.5 py-1 text-xs font-medium text-(--foreground) hover:border-(--color-primary) focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-(--color-primary)"
      >
        {isPlaying ? <Pause size={12} /> : <Play size={12} />}
        {isPlaying ? 'Pause' : 'Play Scroll'}
      </button>
    </div>
  );

  return (
    <InteractiveFrame
      title="Reversible Palindrome State Machine"
      icon={<BookOpen size={16} />}
      controls={controls}
      footer={
        <span>
          Exact 7-act stanza from{' '}
          <code className={jetBrainsMono.className}>src/poem.js</code>. Drag
          past <code className={jetBrainsMono.className}>p &gt; 0.94</code> to
          trigger the bedrock flip (<code className={jetBrainsMono.className}>truthMode = 1</code>).
        </span>
      }
    >
      {/* Scroll progress scrubber + state readout */}
      <div className="mb-4 rounded-lg border border-(--color-border) bg-(--foreground)/[0.02] p-3">
        <div className="mb-2 flex flex-wrap items-center justify-between gap-2 text-xs">
          <span className="font-semibold text-(--foreground)">
            ACT {activeAct.roman} &mdash;{' '}
            {truthMode === 0 ? activeAct.act : activeAct.ascAct}
          </span>
          <div
            className={`${jetBrainsMono.className} flex flex-wrap items-center gap-3 text-[11px] tabular-nums text-(--foreground)/80`}
          >
            <span>p = {progress.toFixed(2)}</span>
            <span>truthMode = {truthMode}</span>
            <span className="inline-flex items-center gap-1 text-(--color-primary)">
              <Volume2 size={12} />
              {truthMode === 0 ? 'ambient_descent.mp3' : 'ambient_ascent.mp3'}
            </span>
          </div>
        </div>

        <label className="block">
          <span className="sr-only">Scroll progress</span>
          <input
            type="range"
            min={0}
            max={100}
            step={1}
            value={progressPct}
            onChange={(e) => handleSliderChange(Number(e.target.value))}
            className="w-full cursor-pointer accent-(--color-primary)"
          />
        </label>
        <div
          className={`${jetBrainsMono.className} mt-1 flex justify-between text-[10px] tabular-nums text-(--foreground)/60`}
        >
          <span>0.00 (Surface)</span>
          <span>0.94 (Bedrock Flip)</span>
          <span>1.00</span>
        </div>
      </div>

      {/* Poem lines rendered in active reading order */}
      <div className="divide-y divide-(--color-border) rounded-lg border border-(--color-border)">
        {orderedLines.map((item, idx) => {
          const isCurrent = item.roman === activeAct.roman;
          const displayLine =
            idx === 0 ? capitalise(item.line) : item.line;

          return (
            <button
              key={`${truthMode}-${item.roman}`}
              type="button"
              onClick={() => {
                setIsPlaying(false);
                setProgressPct(Math.round(item.progress * 100));
              }}
              className={`flex w-full items-center justify-between gap-3 px-3.5 py-2.5 text-left transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-(--color-primary) ${
                isCurrent
                  ? 'bg-(--color-primary-subtle)'
                  : 'bg-(--background) hover:bg-(--foreground)/[0.025]'
              }`}
            >
              <div className="flex items-baseline gap-3 min-w-0">
                <span
                  className={`${jetBrainsMono.className} w-7 shrink-0 text-[11px] font-semibold text-(--color-primary)`}
                >
                  {item.roman}
                </span>
                <span
                  className={`text-sm ${
                    isCurrent
                      ? 'font-semibold text-(--foreground)'
                      : 'text-(--foreground)/80'
                  }`}
                >
                  {displayLine}
                </span>
              </div>
              <span
                className={`${jetBrainsMono.className} shrink-0 text-[11px] tabular-nums text-(--foreground)/65`}
              >
                {item.progress.toFixed(2)}
              </span>
            </button>
          );
        })}
      </div>
    </InteractiveFrame>
  );
}
