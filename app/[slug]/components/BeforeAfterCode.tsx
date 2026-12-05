'use client';

import { useMemo, useState } from 'react';
import { motion } from 'motion/react';
import { Check, Copy, FileText, Info } from 'react-feather';
import InteractiveFrame from './InteractiveFrame';
import { jetBrainsMono } from '@/lib/fonts';

export interface ManifestAnnotation {
  id: string;
  label: string;
  kind: 'removed' | 'added' | 'kept';
  matchText: string;
  explanation: string;
}

interface BeforeAfterCodeProps {
  beforeTitle?: string;
  afterTitle?: string;
  beforeCode?: string;
  afterCode?: string;
  annotations?: ManifestAnnotation[];
}

const DEFAULT_BEFORE_CODE = `{
  "manifest_version": 3,
  "name": "Business Suite Voice Note",
  "version": "1.0",
  "description": "Add push-to-talk voice notes to Meta Business Suite",
  "permissions": ["scripting", "activeTab"],
  "background": {},
  "action": {
    "default_title": "Messenger Voice Note"
  },
  "content_scripts": [
    {
      "matches": ["https://business.facebook.com/*"],
      "js": ["libs/lame.min.js", "scripts/content.js"],
      "run_at": "document_idle"
    }
  ]
}`;

const DEFAULT_AFTER_CODE = `{
  "manifest_version": 3,
  "name": "Business Suite Voice Note",
  "version": "1.3.1",
  "description": "Add voice message functionality to Meta Business Suite",
  "browser_specific_settings": {
    "gecko": {
      "id": "business-voice-note@yourdomain.com",
      "strict_min_version": "109.0",
      "data_collection_permissions": {
        "required": ["none"]
      }
    }
  },
  "action": {
    "default_title": "Messenger Voice Note"
  },
  "content_scripts": [
    {
      "matches": ["https://business.facebook.com/*"],
      "js": ["libs/lame.min.js", "scripts/content.js"],
      "run_at": "document_idle"
    }
  ]
}`;

const DEFAULT_ANNOTATIONS: ManifestAnnotation[] = [
  {
    id: 'unused-perms',
    label: 'Unused permissions removed',
    kind: 'removed',
    matchText: '"permissions"',
    explanation:
      'Chrome Web Store flags unused broad permissions during manual review. Because content.js injects statically via content_scripts, neither "scripting" nor "activeTab" was needed.',
  },
  {
    id: 'empty-background',
    label: 'Empty background block removed',
    kind: 'removed',
    matchText: '"background"',
    explanation:
      'An empty Manifest V3 "background": {} object triggers validation warnings with no service worker script attached. Removing it keeps the extension purely content-script driven.',
  },
  {
    id: 'scoped-host',
    label: 'Host-scoped content script',
    kind: 'kept',
    matchText: 'business.facebook.com',
    explanation:
      'Execution is locked strictly to https://business.facebook.com/* at document_idle, bundling lame.min.js locally so no remote scripts or eval() are ever loaded.',
  },
  {
    id: 'gecko-compat',
    label: 'Cross-browser privacy metadata',
    kind: 'added',
    matchText: 'data_collection_permissions',
    explanation:
      'Added Gecko settings declaring zero telemetry/data collection ("required": ["none"]) so the same manifest passes both Chrome Web Store and Firefox Add-ons policies.',
  },
];

interface DiffRow {
  type: 'context' | 'removed' | 'added';
  lineNumberBefore: number | null;
  lineNumberAfter: number | null;
  text: string;
}

function buildLineDiff(beforeText: string, afterText: string): DiffRow[] {
  const beforeLines = beforeText.split('\n');
  const afterLines = afterText.split('\n');
  const m = beforeLines.length;
  const n = afterLines.length;

  // Classic LCS table so removed/added blocks align cleanly
  const dp: number[][] = Array.from({ length: m + 1 }, () =>
    Array<number>(n + 1).fill(0),
  );
  for (let i = m - 1; i >= 0; i -= 1) {
    for (let j = n - 1; j >= 0; j -= 1) {
      if (beforeLines[i] === afterLines[j]) {
        dp[i][j] = 1 + dp[i + 1][j + 1];
      } else {
        dp[i][j] = Math.max(dp[i + 1][j], dp[i][j + 1]);
      }
    }
  }

  const rows: DiffRow[] = [];
  let i = 0;
  let j = 0;
  while (i < m && j < n) {
    if (beforeLines[i] === afterLines[j]) {
      rows.push({
        type: 'context',
        lineNumberBefore: i + 1,
        lineNumberAfter: j + 1,
        text: beforeLines[i],
      });
      i += 1;
      j += 1;
    } else if (dp[i + 1][j] >= dp[i][j + 1]) {
      rows.push({
        type: 'removed',
        lineNumberBefore: i + 1,
        lineNumberAfter: null,
        text: beforeLines[i],
      });
      i += 1;
    } else {
      rows.push({
        type: 'added',
        lineNumberBefore: null,
        lineNumberAfter: j + 1,
        text: afterLines[j],
      });
      j += 1;
    }
  }
  while (i < m) {
    rows.push({
      type: 'removed',
      lineNumberBefore: i + 1,
      lineNumberAfter: null,
      text: beforeLines[i],
    });
    i += 1;
  }
  while (j < n) {
    rows.push({
      type: 'added',
      lineNumberBefore: null,
      lineNumberAfter: j + 1,
      text: afterLines[j],
    });
    j += 1;
  }
  return rows;
}

type ViewTab = 'diff' | 'before' | 'after';

export default function BeforeAfterCode({
  beforeTitle = 'Rejected Manifest (v1.0)',
  afterTitle = 'Approved Manifest (v1.3.1)',
  beforeCode = DEFAULT_BEFORE_CODE,
  afterCode = DEFAULT_AFTER_CODE,
  annotations = DEFAULT_ANNOTATIONS,
}: BeforeAfterCodeProps) {
  const [view, setView] = useState<ViewTab>('diff');
  const [activeAnnotationId, setActiveAnnotationId] = useState<string>(
    annotations[0]?.id ?? '',
  );
  const [copied, setCopied] = useState(false);

  const diffRows = useMemo(
    () => buildLineDiff(beforeCode, afterCode),
    [beforeCode, afterCode],
  );

  const activeAnnotation = annotations.find(
    (ann) => ann.id === activeAnnotationId,
  );

  const activeCodeForCopy =
    view === 'before' ? beforeCode : afterCode;

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(activeCodeForCopy);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 1800);
    } catch {
      setCopied(false);
    }
  };

  const controls = (
    <div className="flex max-w-full flex-wrap items-center gap-2">
      <div
        role="tablist"
        aria-label="Manifest comparison view"
        className="inline-flex max-w-full flex-wrap rounded-lg border border-(--color-border) bg-(--background) p-0.5"
      >
        {(
          [
            { id: 'diff', label: 'Unified Diff' },
            { id: 'before', label: beforeTitle },
            { id: 'after', label: afterTitle },
          ] as const
        ).map((tab) => {
          const active = view === tab.id;
          return (
            <button
              key={tab.id}
              type="button"
              role="tab"
              aria-selected={active}
              onClick={() => setView(tab.id)}
              className={`relative rounded-md px-2.5 py-1 text-xs font-medium transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-(--color-primary) ${
                active
                  ? 'text-(--foreground)'
                  : 'text-(--foreground)/70 hover:text-(--foreground)'
              }`}
            >
              {active && (
                <motion.span
                  layoutId="before-after-mode-pill"
                  transition={{ type: 'spring', stiffness: 420, damping: 32 }}
                  className="absolute inset-0 rounded-md border border-(--color-primary)/40 bg-(--color-primary-subtle)"
                />
              )}
              <span className="relative z-10">{tab.label}</span>
            </button>
          );
        })}
      </div>

      <button
        type="button"
        onClick={() => void handleCopy()}
        className="inline-flex items-center gap-1.5 rounded-lg border border-(--color-border) bg-(--background) px-2.5 py-1 text-xs font-medium text-(--foreground)/80 hover:border-(--color-primary) hover:text-(--foreground) focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-(--color-primary)"
      >
        {copied ? <Check size={13} /> : <Copy size={13} />}
        {copied ? 'Copied' : 'Copy'}
      </button>
    </div>
  );

  const singleLines =
    view === 'before' ? beforeCode.split('\n') : afterCode.split('\n');

  return (
    <InteractiveFrame
      title="manifest.json Store Review Diff"
      icon={<FileText size={16} />}
      controls={controls}
      footer={
        <span>
          From commit{' '}
          <code className={`${jetBrainsMono.className} text-(--color-primary)`}>
            d1fdcf6
          </code>{' '}
          (&ldquo;Fix unused perms&rdquo;) through{' '}
          <code className={`${jetBrainsMono.className} text-(--color-primary)`}>
            v1.3.1
          </code>{' '}
          in <code className={jetBrainsMono.className}>0xkev21/business-suite-vn</code>.
        </span>
      }
    >
      {/* Review Annotation Pills */}
      {annotations.length > 0 && (
        <div className="mb-4 space-y-2.5">
          <div className="flex flex-wrap gap-2">
            {annotations.map((ann) => {
              const selected = ann.id === activeAnnotationId;
              const badgeDot =
                ann.kind === 'removed'
                  ? 'bg-(--color-error)'
                  : ann.kind === 'added'
                    ? 'bg-(--color-success)'
                    : 'bg-(--color-primary)';
              return (
                <button
                  key={ann.id}
                  type="button"
                  onClick={() => {
                    setActiveAnnotationId(ann.id);
                    if (ann.kind === 'removed' && view === 'after') {
                      setView('diff');
                    } else if (ann.kind === 'added' && view === 'before') {
                      setView('diff');
                    }
                  }}
                  className={`inline-flex items-center gap-2 rounded-lg border px-2.5 py-1.5 text-xs font-medium transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-(--color-primary) ${
                    selected
                      ? 'border-(--color-primary) bg-(--color-primary-subtle) text-(--foreground)'
                      : 'border-(--color-border) bg-(--background) text-(--foreground)/80 hover:border-(--color-primary)/50'
                  }`}
                >
                  <span className={`h-2 w-2 rounded-full ${badgeDot}`} />
                  {ann.label}
                </button>
              );
            })}
          </div>

          {activeAnnotation && (
            <div className="flex items-start gap-2 rounded-lg border border-(--color-border) bg-(--foreground)/[0.025] px-3 py-2.5 text-xs leading-relaxed text-(--foreground)/85">
              <Info
                size={14}
                className="mt-0.5 shrink-0 text-(--color-primary)"
              />
              <p>{activeAnnotation.explanation}</p>
            </div>
          )}
        </div>
      )}

      {/* Code / Diff Table */}
      <div
        className={`${jetBrainsMono.className} w-full max-w-full overflow-x-auto rounded-lg border border-(--color-border) bg-(--foreground)/[0.02] text-xs leading-6`}
      >
        {view === 'diff' ? (
          <table className="w-full border-collapse">
            <tbody>
              {diffRows.map((row, idx) => {
                const isMatch =
                  activeAnnotation &&
                  row.text.includes(activeAnnotation.matchText);

                const rowTone =
                  row.type === 'removed'
                    ? 'bg-(--color-error)/10'
                    : row.type === 'added'
                      ? 'bg-(--color-success)/10'
                      : '';
                const highlightRing = isMatch
                  ? 'ring-1 ring-inset ring-(--color-primary)'
                  : '';

                return (
                  <tr key={idx} className={`${rowTone} ${highlightRing}`}>
                    <td className="w-9 select-none border-r border-(--color-border) px-2 text-right tabular-nums text-(--foreground)/50">
                      {row.lineNumberBefore ?? ''}
                    </td>
                    <td className="w-9 select-none border-r border-(--color-border) px-2 text-right tabular-nums text-(--foreground)/50">
                      {row.lineNumberAfter ?? ''}
                    </td>
                    <td className="w-6 select-none px-1.5 text-center font-semibold">
                      {row.type === 'removed' ? (
                        <span className="text-(--color-error)">-</span>
                      ) : row.type === 'added' ? (
                        <span className="text-(--color-success)">+</span>
                      ) : (
                        <span className="text-(--foreground)/30">&nbsp;</span>
                      )}
                    </td>
                    <td className="whitespace-pre pr-4 text-(--foreground)">
                      {row.text}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        ) : (
          <table className="w-full border-collapse">
            <tbody>
              {singleLines.map((line, idx) => {
                const isMatch =
                  activeAnnotation &&
                  line.includes(activeAnnotation.matchText);
                return (
                  <tr
                    key={idx}
                    className={
                      isMatch ? 'bg-(--color-primary-subtle)' : undefined
                    }
                  >
                    <td className="w-10 select-none border-r border-(--color-border) px-2.5 text-right tabular-nums text-(--foreground)/50">
                      {idx + 1}
                    </td>
                    <td className="whitespace-pre px-3 text-(--foreground)">
                      {line}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        )}
      </div>
    </InteractiveFrame>
  );
}
