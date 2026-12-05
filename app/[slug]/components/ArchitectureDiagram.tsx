'use client';

import { useEffect, useState } from 'react';
import { motion } from 'motion/react';
import {
  ChevronLeft,
  ChevronRight,
  Database,
  Globe,
  Layers,
  Pause,
  Play,
  Server,
} from 'react-feather';
import InteractiveFrame from './InteractiveFrame';
import { jetBrainsMono } from '@/lib/fonts';

interface FlowStep {
  label: string;
  activeNode: 0 | 1 | 2;
  packetEdge: '0-1' | '1-2' | '2-1' | '1-0';
  direction: 'forward' | 'return';
  summary: string;
  payloadTitle: string;
  payload: string;
}

interface FlowPreset {
  id: string;
  label: string;
  steps: FlowStep[];
}

const FLOW_PRESETS: FlowPreset[] = [
  {
    id: 'ssr-recipe',
    label: 'Browse Recipe (SSR)',
    steps: [
      {
        label: '1. HTTP GET',
        activeNode: 0,
        packetEdge: '0-1',
        direction: 'forward',
        summary: 'Browser requests a full server-rendered recipe page.',
        payloadTitle: 'HTTP Request',
        payload: `GET /recipe.php?id=12 HTTP/1.1
Host: foodfusion.infy.click
Cookie: PHPSESSID=9a8c4e...`,
      },
      {
        label: '2. PHP Controller',
        activeNode: 1,
        packetEdge: '1-2',
        direction: 'forward',
        summary:
          'Apache invokes recipe.php, boots session state, and prepares a parameterized MySQLi statement.',
        payloadTitle: 'PHP Prepared Statement',
        payload: `include 'db/connect.php';
$stmt = $con->prepare("SELECT * FROM recipes WHERE id = ?");
$stmt->bind_param("i", $_GET['id']);
$stmt->execute();`,
      },
      {
        label: '3. MySQL Fetch',
        activeNode: 2,
        packetEdge: '2-1',
        direction: 'return',
        summary:
          'MySQL executes the bound query plan and returns the recipe row plus author metadata.',
        payloadTitle: 'MySQL Result Row',
        payload: `1 row returned (0.8 ms)
{ id: 12, title: "Green Curry", cuisine: "Thai", prep_mins: 30 }`,
      },
      {
        label: '4. HTML Stream',
        activeNode: 0,
        packetEdge: '1-0',
        direction: 'return',
        summary:
          'PHP composes header, recipeCard, and commentsPopup templates and returns complete HTML.',
        payloadTitle: 'HTTP 200 OK (text/html)',
        payload: `<!DOCTYPE html>
<html>...<h1>Green Curry</h1>...</html>`,
      },
    ],
  },
  {
    id: 'auth-lockout',
    label: 'Login + 3-Attempt Lockout',
    steps: [
      {
        label: '1. Form POST',
        activeNode: 0,
        packetEdge: '0-1',
        direction: 'forward',
        summary: 'User submits credentials to auth.php via standard form POST.',
        payloadTitle: 'HTTP POST /auth.php',
        payload: `POST /auth.php HTTP/1.1
Content-Type: application/x-www-form-urlencoded
email=chef@foodfusion.dev&password=••••••••&login_btn=1`,
      },
      {
        label: '2. Lockout Gate',
        activeNode: 1,
        packetEdge: '1-2',
        direction: 'forward',
        summary:
          'auth.php checks $_SESSION["lockout_until"] before touching the database, then queries by email.',
        payloadTitle: 'Session & MySQLi Lookup',
        payload: `if (isset($_SESSION['lockout_until']) && $_SESSION['lockout_until'] > time()) {
  header("Location: " . appendError($redirectUrl, "Too many attempts...", "login"));
  exit();
}
$stmt = $con->prepare("SELECT id, password FROM users WHERE email = ?");`,
      },
      {
        label: '3. Hash Verify',
        activeNode: 2,
        packetEdge: '2-1',
        direction: 'return',
        summary:
          'MySQL returns the bcrypt hash; PHP runs password_verify() and tracks failed attempts.',
        payloadTitle: 'PHP Verification Branch',
        payload: `if (password_verify($password, $row['password'])) {
  unset($_SESSION['login_attempts'], $_SESSION['lockout_until']);
  $_SESSION['user_id'] = $row['id'];
} else if (($_SESSION['login_attempts'] += 1) >= 3) {
  $_SESSION['lockout_until'] = time() + 180; // 3-min lockout
}`,
      },
      {
        label: '4. 302 Redirect',
        activeNode: 0,
        packetEdge: '1-0',
        direction: 'return',
        summary:
          'Server issues a Post/Redirect/Get 302 back to the originating page with session cookie updated.',
        payloadTitle: 'HTTP 302 Found',
        payload: `HTTP/1.1 302 Found
Location: index.php`,
      },
    ],
  },
  {
    id: 'ajax-comment',
    label: 'Submit Comment (AJAX)',
    steps: [
      {
        label: '1. Fetch POST',
        activeNode: 0,
        packetEdge: '0-1',
        direction: 'forward',
        summary:
          'comments.js sends an async POST request without reloading the SSR recipe page.',
        payloadTitle: 'Fetch Request',
        payload: `POST /api/submitComment.php HTTP/1.1
Content-Type: application/json
{ "recipeId": 12, "comment": "Toasting the curry paste first works!" }`,
      },
      {
        label: '2. Session Check',
        activeNode: 1,
        packetEdge: '1-2',
        direction: 'forward',
        summary:
          'API endpoint verifies $_SESSION["user_id"] and prepares an INSERT statement.',
        payloadTitle: 'API Auth + Insert',
        payload: `if (!isset($_SESSION['user_id'])) { http_response_code(401); exit; }
$stmt = $con->prepare("INSERT INTO comments (recipeId, userId, body) VALUES (?, ?, ?)");
$stmt->bind_param("iis", $recipeId, $_SESSION['user_id'], $body);`,
      },
      {
        label: '3. Row Persisted',
        activeNode: 2,
        packetEdge: '2-1',
        direction: 'return',
        summary:
          'MySQL commits the new comment row and returns the auto-incremented comment ID.',
        payloadTitle: 'MySQL Commit',
        payload: `Query OK, 1 row affected (1.2 ms)
insert_id: 284`,
      },
      {
        label: '4. JSON Update',
        activeNode: 0,
        packetEdge: '1-0',
        direction: 'return',
        summary:
          'Endpoint responds with JSON; comments.js inserts the escaped comment node into the DOM.',
        payloadTitle: 'HTTP 200 OK (application/json)',
        payload: `{ "status": "success", "commentId": 284, "author": "Kev" }`,
      },
    ],
  },
];

interface ArchitectureDiagramProps {
  client?: string;
  server?: string;
  database?: string;
}

export default function ArchitectureDiagram({
  client = 'Browser',
  server = 'Apache / PHP',
  database = 'MySQL',
}: ArchitectureDiagramProps) {
  const [presetId, setPresetId] = useState<string>(FLOW_PRESETS[0].id);
  const [stepIdx, setStepIdx] = useState<number>(0);
  const [isPlaying, setIsPlaying] = useState<boolean>(false);

  const preset =
    FLOW_PRESETS.find((p) => p.id === presetId) ?? FLOW_PRESETS[0];
  const currentStep = preset.steps[stepIdx] ?? preset.steps[0];

  useEffect(() => {
    if (!isPlaying) return;
    const id = window.setInterval(() => {
      setStepIdx((prev) => (prev + 1) % preset.steps.length);
    }, 2200);
    return () => window.clearInterval(id);
  }, [isPlaying, preset.steps.length]);

  const nodes = [
    { label: client, sub: 'HTML + Vanilla JS', icon: <Globe size={16} /> },
    { label: server, sub: 'SSR + Session Auth', icon: <Server size={16} /> },
    { label: database, sub: 'MySQLi Prepared', icon: <Database size={16} /> },
  ];

  // Packet position along the 3-node lane (0% -> 50% -> 100%)
  const packetPercent =
    currentStep.packetEdge === '0-1'
      ? 25
      : currentStep.packetEdge === '1-2'
        ? 75
        : currentStep.packetEdge === '2-1'
          ? 75
          : 25;

  const controls = (
    <div className="flex flex-wrap items-center gap-1.5">
      <button
        type="button"
        onClick={() => setIsPlaying((p) => !p)}
        className="inline-flex items-center gap-1.5 rounded-lg border border-(--color-border) bg-(--background) px-2.5 py-1 text-xs font-medium text-(--foreground) hover:border-(--color-primary) focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-(--color-primary)"
      >
        {isPlaying ? <Pause size={12} /> : <Play size={12} />}
        {isPlaying ? 'Pause' : 'Play Flow'}
      </button>
      <button
        type="button"
        aria-label="Previous step"
        onClick={() => {
          setIsPlaying(false);
          setStepIdx((prev) =>
            prev === 0 ? preset.steps.length - 1 : prev - 1,
          );
        }}
        className="inline-flex h-7 w-7 items-center justify-center rounded-lg border border-(--color-border) bg-(--background) text-(--foreground)/80 hover:border-(--color-primary) focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-(--color-primary)"
      >
        <ChevronLeft size={14} />
      </button>
      <button
        type="button"
        aria-label="Next step"
        onClick={() => {
          setIsPlaying(false);
          setStepIdx((prev) => (prev + 1) % preset.steps.length);
        }}
        className="inline-flex h-7 w-7 items-center justify-center rounded-lg border border-(--color-border) bg-(--background) text-(--foreground)/80 hover:border-(--color-primary) focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-(--color-primary)"
      >
        <ChevronRight size={14} />
      </button>
    </div>
  );

  return (
    <InteractiveFrame
      title="Zero-Framework Request Lifecycle"
      icon={<Layers size={16} />}
      controls={controls}
      footer={
        <span>
          Models real request paths across{' '}
          <code className={jetBrainsMono.className}>recipe.php</code>,{' '}
          <code className={jetBrainsMono.className}>auth.php</code>, and{' '}
          <code className={jetBrainsMono.className}>api/submitComment.php</code>.
        </span>
      }
    >
      {/* Flow preset tabs */}
      <div className="mb-4 flex flex-wrap gap-2">
        {FLOW_PRESETS.map((flow) => {
          const active = flow.id === preset.id;
          return (
            <button
              key={flow.id}
              type="button"
              onClick={() => {
                setPresetId(flow.id);
                setStepIdx(0);
                setIsPlaying(false);
              }}
              className={`rounded-lg border px-2.5 py-1.5 text-xs font-medium transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-(--color-primary) ${
                active
                  ? 'border-(--color-primary) bg-(--color-primary-subtle) text-(--foreground)'
                  : 'border-(--color-border) bg-(--background) text-(--foreground)/75 hover:border-(--color-primary)/50'
              }`}
            >
              {flow.label}
            </button>
          );
        })}
      </div>

      {/* 3-node architecture lane */}
      <div className="relative mb-4 rounded-lg border border-(--color-border) bg-(--foreground)/[0.02] p-4">
        <div className="relative grid grid-cols-3 items-center gap-2 sm:gap-4">
          {/* Connecting track behind nodes */}
          <div
            aria-hidden="true"
            className="pointer-events-none absolute top-1/2 right-8 left-8 -translate-y-1/2 border-t border-dashed border-(--color-border)"
          />

          {/* Traveling packet badge */}
          <motion.div
            aria-hidden="true"
            animate={{ left: `${packetPercent}%` }}
            transition={{ type: 'spring', stiffness: 260, damping: 26 }}
            className="pointer-events-none absolute top-1/2 z-10 hidden -translate-x-1/2 -translate-y-1/2 sm:flex items-center gap-1 rounded-full border border-(--color-primary) bg-(--background) px-2 py-0.5 text-[10px] font-semibold text-(--color-primary)"
          >
            <span
              className={
                currentStep.direction === 'forward' ? 'inline' : 'hidden'
              }
            >
              &rarr;
            </span>
            <span
              className={
                currentStep.direction === 'return' ? 'inline' : 'hidden'
              }
            >
              &larr;
            </span>
          </motion.div>

          {nodes.map((node, idx) => {
            const active = currentStep.activeNode === idx;
            return (
              <div
                key={node.label}
                className={`relative z-10 min-w-0 flex flex-col items-center gap-1 rounded-lg border px-2 py-3 text-center transition-colors ${
                  active
                    ? 'border-(--color-primary) bg-(--color-primary-subtle)'
                    : 'border-(--color-border) bg-(--background)'
                }`}
              >
                <span
                  className={
                    active ? 'text-(--color-primary)' : 'text-(--foreground)/70'
                  }
                >
                  {node.icon}
                </span>
                <span className="text-xs font-semibold text-(--foreground)">
                  {node.label}
                </span>
                <span className="hidden text-[11px] text-(--foreground)/70 sm:block">
                  {node.sub}
                </span>
              </div>
            );
          })}
        </div>
      </div>

      {/* Step selector pills */}
      <div className="mb-3 flex flex-wrap gap-1.5">
        {preset.steps.map((s, idx) => {
          const active = idx === stepIdx;
          return (
            <button
              key={s.label}
              type="button"
              onClick={() => {
                setIsPlaying(false);
                setStepIdx(idx);
              }}
              className={`${jetBrainsMono.className} rounded-md border px-2.5 py-1 text-[11px] font-medium transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-(--color-primary) ${
                active
                  ? 'border-(--color-primary) bg-(--color-primary-subtle) text-(--foreground)'
                  : 'border-(--color-border) bg-(--background) text-(--foreground)/75 hover:border-(--color-primary)/50'
              }`}
            >
              {s.label}
            </button>
          );
        })}
      </div>

      {/* Step details & payload */}
      <div className="overflow-hidden rounded-lg border border-(--color-border) bg-(--foreground)/[0.02]">
        <div className="flex flex-wrap items-center justify-between gap-2 border-b border-(--color-border) px-3 py-2 text-xs">
          <span className="font-medium text-(--foreground)">
            {currentStep.summary}
          </span>
          <span className={`${jetBrainsMono.className} text-(--color-primary)`}>
            {currentStep.payloadTitle}
          </span>
        </div>
        <pre
          className={`${jetBrainsMono.className} w-full max-w-full overflow-x-auto p-3 text-xs leading-relaxed text-(--foreground)`}
        >
          {currentStep.payload}
        </pre>
      </div>
    </InteractiveFrame>
  );
}
