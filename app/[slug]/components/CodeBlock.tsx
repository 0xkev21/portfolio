'use client';

import { isValidElement, type ReactNode, useMemo, useState } from 'react';
import { motion } from 'motion/react';
import { AlertTriangle, Check, Code, Copy, Shield } from 'react-feather';
import InteractiveFrame from './InteractiveFrame';
import { jetBrainsMono } from '@/lib/fonts';

interface CodeBlockProps {
  children?: ReactNode;
  code?: string;
  language?: string;
  title?: string;
  interactiveSqlDemo?: boolean;
}

type TokenType =
  | 'plain'
  | 'comment'
  | 'string'
  | 'keyword'
  | 'variable'
  | 'number';

interface CodeToken {
  type: TokenType;
  value: string;
}

const TOKEN_REGEX =
  /(\/\/.*$|#.*$|\/\*[\s\S]*?\*\/|'(?:\\.|[^'\\])*'|"(?:\\.|[^"\\])*"|\$[A-Za-z_][A-Za-z0-9_]*|\b(?:if|else|elseif|return|function|const|let|var|await|async|try|catch|new|import|from|export|default|isset|empty|header|exit|SELECT|FROM|WHERE|INSERT|INTO|VALUES|JOIN|ON|LIMIT|AND|OR|true|false|null)\b|\b\d+\b)/gm;

function tokenizeLine(line: string): CodeToken[] {
  const tokens: CodeToken[] = [];
  let lastIndex = 0;
  TOKEN_REGEX.lastIndex = 0;

  let match: RegExpExecArray | null = TOKEN_REGEX.exec(line);
  while (match !== null) {
    if (match.index > lastIndex) {
      tokens.push({
        type: 'plain',
        value: line.slice(lastIndex, match.index),
      });
    }

    const value = match[0];
    let type: TokenType = 'plain';
    if (value.startsWith('//') || value.startsWith('#') || value.startsWith('/*')) {
      type = 'comment';
    } else if (value.startsWith("'") || value.startsWith('"')) {
      type = 'string';
    } else if (value.startsWith('$')) {
      type = 'variable';
    } else if (/^\d+$/.test(value)) {
      type = 'number';
    } else {
      type = 'keyword';
    }

    tokens.push({ type, value });
    lastIndex = match.index + value.length;
    match = TOKEN_REGEX.exec(line);
  }

  if (lastIndex < line.length) {
    tokens.push({ type: 'plain', value: line.slice(lastIndex) });
  }
  return tokens;
}

function tokenClassName(type: TokenType): string {
  switch (type) {
    case 'comment':
      return 'italic text-(--foreground)/60';
    case 'string':
      return 'text-emerald-700 dark:text-emerald-400';
    case 'keyword':
      return 'font-semibold text-amber-700 dark:text-amber-300';
    case 'variable':
      return 'text-(--color-primary)';
    case 'number':
      return 'text-purple-700 dark:text-purple-300';
    default:
      return 'text-(--foreground)';
  }
}

function extractText(node: ReactNode): string {
  if (typeof node === 'string' || typeof node === 'number') {
    return String(node);
  }
  if (Array.isArray(node)) {
    return node.map(extractText).join('');
  }
  if (isValidElement<{ children?: ReactNode }>(node)) {
    return extractText(node.props.children);
  }
  return '';
}

const PAYLOAD_PRESETS = [
  { label: 'Normal email', value: 'alice@foodfusion.dev' },
  { label: 'SQLi tautology', value: "' OR '1'='1" },
  { label: 'Comment bypass', value: "admin' -- " },
] as const;

export default function CodeBlock({
  children,
  code,
  language = 'php',
  title = 'Code Snippet',
  interactiveSqlDemo = false,
}: CodeBlockProps) {
  const rawCode = useMemo(() => {
    const source = code ?? extractText(children);
    return source.replace(/^\n+|\n+$/g, '');
  }, [code, children]);

  const lines = useMemo(() => rawCode.split('\n'), [rawCode]);
  const [copied, setCopied] = useState(false);

  // Interactive SQL injection sandbox state
  const [sqlMode, setSqlMode] = useState<'safe' | 'vulnerable'>('safe');
  const [emailInput, setEmailInput] = useState<string>("' OR '1'='1");

  const looksLikeInjection = /['";]|--|\bOR\b|\bUNION\b/i.test(emailInput);

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(rawCode);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 1800);
    } catch {
      setCopied(false);
    }
  };

  const controls = (
    <div className="flex items-center gap-2">
      <span
        className={`${jetBrainsMono.className} rounded border border-(--color-border) bg-(--background) px-2 py-0.5 text-[11px] uppercase text-(--foreground)/75`}
      >
        {language}
      </span>
      <button
        type="button"
        onClick={() => void handleCopy()}
        className="inline-flex items-center gap-1.5 rounded-lg border border-(--color-border) bg-(--background) px-2.5 py-1 text-xs font-medium text-(--foreground)/80 hover:border-(--color-primary) hover:text-(--foreground) focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-(--color-primary)"
      >
        {copied ? <Check size={12} /> : <Copy size={12} />}
        {copied ? 'Copied' : 'Copy'}
      </button>
    </div>
  );

  return (
    <InteractiveFrame
      title={title}
      icon={<Code size={16} />}
      controls={controls}
    >
      <div
        className={`${jetBrainsMono.className} w-full max-w-full overflow-x-auto rounded-lg border border-(--color-border) bg-(--foreground)/[0.02] text-xs leading-6`}
      >
        <table className="w-full border-collapse">
          <tbody>
            {lines.map((line, idx) => (
              <tr key={idx}>
                <td className="w-10 select-none border-r border-(--color-border) px-2.5 text-right tabular-nums text-(--foreground)/50">
                  {idx + 1}
                </td>
                <td className="whitespace-pre px-3">
                  {tokenizeLine(line).map((token, tIdx) => (
                    <span key={tIdx} className={tokenClassName(token.type)}>
                      {token.value}
                    </span>
                  ))}
                  {line === '' && '\u00A0'}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {interactiveSqlDemo && (
        <div className="mt-4 border-t border-(--color-border) pt-4">
          <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
            <span className="text-xs font-semibold text-(--foreground)">
              Interactive SQL Injection Lab
            </span>

            <div
              role="tablist"
              aria-label="SQL query strategy"
              className="inline-flex max-w-full flex-wrap rounded-lg border border-(--color-border) bg-(--background) p-0.5"
            >
              {(
                [
                  { id: 'safe', label: 'Safe (bind_param)' },
                  { id: 'vulnerable', label: 'Vulnerable (Concat)' },
                ] as const
              ).map((modeTab) => {
                const active = sqlMode === modeTab.id;
                return (
                  <button
                    key={modeTab.id}
                    type="button"
                    role="tab"
                    aria-selected={active}
                    onClick={() => setSqlMode(modeTab.id)}
                    className={`relative rounded-md px-2.5 py-1 text-xs font-medium transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-(--color-primary) ${
                      active
                        ? 'text-(--foreground)'
                        : 'text-(--foreground)/70 hover:text-(--foreground)'
                    }`}
                  >
                    {active && (
                      <motion.span
                        layoutId="sql-lab-mode-pill"
                        transition={{
                          type: 'spring',
                          stiffness: 420,
                          damping: 32,
                        }}
                        className="absolute inset-0 rounded-md border border-(--color-primary)/40 bg-(--color-primary-subtle)"
                      />
                    )}
                    <span className="relative z-10">{modeTab.label}</span>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Input + quick presets */}
          <div className="mb-3 flex flex-col gap-2 sm:flex-row sm:items-center">
            <label className="flex-1">
              <span className="sr-only">Simulated email input</span>
              <input
                type="text"
                value={emailInput}
                onChange={(e) => setEmailInput(e.target.value)}
                placeholder="Enter test email or SQL payload..."
                className={`${jetBrainsMono.className} w-full rounded-lg border border-(--color-border) bg-(--background) px-3 py-1.5 text-xs text-(--foreground) focus:border-(--color-primary) focus:outline-none`}
              />
            </label>
            <div className="flex flex-wrap gap-1.5">
              {PAYLOAD_PRESETS.map((preset) => (
                <button
                  key={preset.label}
                  type="button"
                  onClick={() => setEmailInput(preset.value)}
                  className="rounded-md border border-(--color-border) bg-(--background) px-2 py-1 text-[11px] font-medium text-(--foreground)/80 hover:border-(--color-primary) focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-(--color-primary)"
                >
                  {preset.label}
                </button>
              ))}
            </div>
          </div>

          {/* Evaluated SQL display */}
          <div
            className={`${jetBrainsMono.className} break-words rounded-lg border p-3 text-xs leading-relaxed ${
              sqlMode === 'vulnerable' && looksLikeInjection
                ? 'border-(--color-error)/60 bg-(--color-error)/10'
                : 'border-(--color-success)/50 bg-(--color-success)/10'
            }`}
          >
            {sqlMode === 'safe' ? (
              <div className="space-y-1.5">
                <p className="text-(--foreground)">
                  <span className="font-semibold">Prepared Template:</span>{' '}
                  SELECT id, firstName, password FROM users WHERE email ={' '}
                  <span className="rounded border border-(--color-success) bg-(--background) px-1.5 py-0.5 font-semibold">
                    ?
                  </span>
                </p>
                <p className="text-(--foreground)">
                  <span className="font-semibold">Bound Parameter (s):</span>{' '}
                  <span className="rounded border border-(--color-border) bg-(--background) px-1.5 py-0.5">
                    {JSON.stringify(emailInput)}
                  </span>
                </p>
                <p className="flex items-center gap-1.5 font-sans text-xs font-medium text-(--foreground)">
                  <Shield size={13} className="shrink-0 text-(--color-success)" />
                  SAFE: MySQL parses the query plan before binding input, so
                  quotes and OR clauses stay literal string data.
                </p>
              </div>
            ) : (
              <div className="space-y-1.5">
                <p className="break-all text-(--foreground)">
                  <span className="font-semibold">Executed SQL:</span> SELECT
                  id, firstName, password FROM users WHERE email = &apos;
                  <span
                    className={
                      looksLikeInjection
                        ? 'rounded bg-(--color-error)/20 px-1 font-semibold underline decoration-(--color-error)'
                        : ''
                    }
                  >
                    {emailInput}
                  </span>
                  &apos;
                </p>
                <p className="flex items-center gap-1.5 font-sans text-xs font-medium text-(--foreground)">
                  {looksLikeInjection ? (
                    <>
                      <AlertTriangle
                        size={13}
                        className="shrink-0 text-(--color-error)"
                      />
                      BYPASSED: Injected syntax alters the WHERE clause and can
                      return the first user row without knowing any email.
                    </>
                  ) : (
                    <>
                      <Shield
                        size={13}
                        className="shrink-0 text-(--color-success)"
                      />
                      Benign input only works by accident — try a SQLi preset
                      above to see the concatenation break.
                    </>
                  )}
                </p>
              </div>
            )}
          </div>
        </div>
      )}
    </InteractiveFrame>
  );
}
