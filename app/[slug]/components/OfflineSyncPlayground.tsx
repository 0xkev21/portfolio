'use client';

import { useEffect, useRef, useState } from 'react';
import { motion } from 'motion/react';
import {
  CheckCircle,
  Cloud,
  Database,
  Plus,
  RefreshCw,
  RotateCcw,
  Trash2,
  Wifi,
  WifiOff,
} from 'react-feather';
import InteractiveFrame from './InteractiveFrame';
import { jetBrainsMono } from '@/lib/fonts';

interface LedgerRecord {
  id: string;
  table: 'fines' | 'event_records' | 'events';
  label: string;
  amountMmk: number;
  status: string;
}

interface PendingDelete {
  table: 'fines' | 'event_records' | 'events';
  id: string;
}

const INITIAL_RECORDS: LedgerRecord[] = [
  {
    id: 'fine_101',
    table: 'fines',
    label: 'Late Lab Report — Min Khant',
    amountMmk: 2000,
    status: 'unpaid',
  },
  {
    id: 'evrec_204',
    table: 'event_records',
    label: 'Fresher Welcome — Su Myat',
    amountMmk: 15000,
    status: 'pending',
  },
  {
    id: 'evt_309',
    table: 'events',
    label: 'Draft: Year-End Dinner',
    amountMmk: 25000,
    status: 'draft',
  },
];

export default function OfflineSyncPlayground() {
  const [isOnline, setIsOnline] = useState(false);
  const [localRecords, setLocalRecords] =
    useState<LedgerRecord[]>(INITIAL_RECORDS);
  const [cloudRecords, setCloudRecords] =
    useState<LedgerRecord[]>(INITIAL_RECORDS);
  const [hasPendingPush, setHasPendingPush] = useState(false);
  const [pendingDeletes, setPendingDeletes] = useState<PendingDelete[]>([]);
  const [isSyncing, setIsSyncing] = useState(false);
  const [lastSyncNote, setLastSyncNote] = useState(
    'Initial snapshot matched with Supabase RLS',
  );
  const fineCounterRef = useRef(102);
  const syncTimerRef = useRef<number | null>(null);

  useEffect(() => {
    return () => {
      if (syncTimerRef.current !== null) {
        window.clearTimeout(syncTimerRef.current);
      }
    };
  }, []);

  const queueCount = (hasPendingPush ? 1 : 0) + pendingDeletes.length;

  const runSyncReplay = (
    nextLocal: LedgerRecord[],
    deletesToReplay: PendingDelete[],
    summary: string,
  ) => {
    if (syncTimerRef.current !== null) {
      window.clearTimeout(syncTimerRef.current);
    }
    setIsSyncing(true);
    syncTimerRef.current = window.setTimeout(() => {
      setCloudRecords(nextLocal);
      setHasPendingPush(false);
      setPendingDeletes([]);
      setIsSyncing(false);
      setLastSyncNote(
        deletesToReplay.length > 0
          ? `${summary} (${deletesToReplay.length} tombstone delete replayed)`
          : summary,
      );
    }, 420);
  };

  const handleToggleNetwork = () => {
    const nextOnline = !isOnline;
    setIsOnline(nextOnline);
    if (nextOnline && (hasPendingPush || pendingDeletes.length > 0)) {
      runSyncReplay(
        localRecords,
        pendingDeletes,
        'Reconnected — flushed @ec_treasury_sync_queue_v1',
      );
    } else if (!nextOnline) {
      setLastSyncNote('Offline mode: mutations write to AsyncStorage in 0ms');
    }
  };

  const handleAddFine = () => {
    const nextId = `fine_${fineCounterRef.current}`;
    fineCounterRef.current += 1;
    const newFine: LedgerRecord = {
      id: nextId,
      table: 'fines',
      label: `Attendance Fine #${fineCounterRef.current - 101} — Aung Ko`,
      amountMmk: 5000,
      status: 'unpaid',
    };
    const nextLocal = [newFine, ...localRecords];
    setLocalRecords(nextLocal);

    if (isOnline) {
      runSyncReplay(nextLocal, pendingDeletes, `Upserted ${nextId} to Supabase`);
    } else {
      setHasPendingPush(true);
      setLastSyncNote(`Queued ${nextId} (hasPendingPush = true)`);
    }
  };

  const handleMarkPaid = () => {
    let changed = false;
    const nextLocal = localRecords.map((rec) => {
      if (rec.id === 'evrec_204' && rec.status !== 'paid') {
        changed = true;
        return { ...rec, status: 'paid' };
      }
      return rec;
    });
    if (!changed) return;

    setLocalRecords(nextLocal);
    if (isOnline) {
      runSyncReplay(
        nextLocal,
        pendingDeletes,
        'Synced evrec_204 (is_paid = true)',
      );
    } else {
      setHasPendingPush(true);
      setLastSyncNote('Updated evrec_204 locally (queued for push)');
    }
  };

  const handleDeleteDraft = () => {
    const exists = localRecords.some((rec) => rec.id === 'evt_309');
    if (!exists) return;

    const nextLocal = localRecords.filter((rec) => rec.id !== 'evt_309');
    setLocalRecords(nextLocal);

    const nextDeletes: PendingDelete[] = [
      ...pendingDeletes,
      { table: 'events', id: 'evt_309' },
    ];

    if (isOnline) {
      runSyncReplay(nextLocal, nextDeletes, 'Deleted evt_309 in PostgreSQL');
    } else {
      setHasPendingPush(true);
      setPendingDeletes(nextDeletes);
      setLastSyncNote(
        'Removed locally + enqueued delete tombstone for evt_309',
      );
    }
  };

  const handleFlushQueue = () => {
    if (!isOnline || queueCount === 0) return;
    runSyncReplay(
      localRecords,
      pendingDeletes,
      'Manual flush synced all local mutations',
    );
  };

  const handleReset = () => {
    if (syncTimerRef.current !== null) {
      window.clearTimeout(syncTimerRef.current);
    }
    fineCounterRef.current = 102;
    setLocalRecords(INITIAL_RECORDS);
    setCloudRecords(INITIAL_RECORDS);
    setHasPendingPush(false);
    setPendingDeletes([]);
    setIsSyncing(false);
    setLastSyncNote('Reset to initial synced state');
  };

  const canMarkPaid = localRecords.some(
    (r) => r.id === 'evrec_204' && r.status !== 'paid',
  );
  const canDeleteDraft = localRecords.some((r) => r.id === 'evt_309');

  const controls = (
    <div className="flex flex-wrap items-center gap-2">
      <button
        type="button"
        onClick={handleToggleNetwork}
        className={`inline-flex items-center gap-1.5 rounded-lg border px-2.5 py-1 text-xs font-semibold transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-(--color-primary) ${
          isOnline
            ? 'border-(--color-success)/60 bg-(--color-success)/15 text-(--foreground)'
            : 'border-(--color-error)/60 bg-(--color-error)/15 text-(--foreground)'
        }`}
      >
        {isOnline ? <Wifi size={13} /> : <WifiOff size={13} />}
        {isOnline ? 'Online' : 'Offline'}
      </button>

      <button
        type="button"
        onClick={handleReset}
        className="inline-flex items-center gap-1 rounded-lg border border-(--color-border) bg-(--background) px-2.5 py-1 text-xs font-medium text-(--foreground)/80 hover:border-(--color-primary) focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-(--color-primary)"
      >
        <RotateCcw size={12} />
        Reset
      </button>
    </div>
  );

  return (
    <InteractiveFrame
      title="Offline-First AsyncStorage & Supabase RLS Sync"
      icon={<Database size={16} />}
      controls={controls}
      footer={
        <span>
          Mirrors{' '}
          <code className={jetBrainsMono.className}>
            src/storage/sync.ts
          </code>{' '}
          (queue key{' '}
          <code className={jetBrainsMono.className}>
            @ec_treasury_sync_queue_v1
          </code>
          ) and{' '}
          <code className={jetBrainsMono.className}>supabase/schema.sql</code>{' '}
          with per-user RLS (<code className={jetBrainsMono.className}>user_id = auth.uid()</code>).
        </span>
      }
    >
      {/* Mutation Actions */}
      <div className="mb-4 flex flex-wrap items-center gap-2">
        <button
          type="button"
          onClick={handleAddFine}
          className="inline-flex items-center gap-1.5 rounded-lg bg-(--color-primary) px-3 py-1.5 text-xs font-semibold text-(--background) transition-opacity hover:opacity-90 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-(--color-primary)"
        >
          <Plus size={13} />
          Record 5,000 MMK Fine
        </button>

        <button
          type="button"
          disabled={!canMarkPaid}
          onClick={handleMarkPaid}
          className="inline-flex items-center gap-1.5 rounded-lg border border-(--color-border) bg-(--background) px-3 py-1.5 text-xs font-medium text-(--foreground) hover:border-(--color-primary) disabled:cursor-not-allowed disabled:opacity-45 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-(--color-primary)"
        >
          <CheckCircle size={13} />
          Mark Contribution Paid
        </button>

        <button
          type="button"
          disabled={!canDeleteDraft}
          onClick={handleDeleteDraft}
          className="inline-flex items-center gap-1.5 rounded-lg border border-(--color-border) bg-(--background) px-3 py-1.5 text-xs font-medium text-(--foreground) hover:border-(--color-error) disabled:cursor-not-allowed disabled:opacity-45 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-(--color-primary)"
        >
          <Trash2 size={13} />
          Delete Draft Event
        </button>

        <button
          type="button"
          disabled={!isOnline || queueCount === 0 || isSyncing}
          onClick={handleFlushQueue}
          className="inline-flex items-center gap-1.5 rounded-lg border border-(--color-primary)/50 bg-(--color-primary-subtle) px-3 py-1.5 text-xs font-semibold text-(--foreground) disabled:cursor-not-allowed disabled:opacity-45 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-(--color-primary)"
        >
          <RefreshCw size={12} className={isSyncing ? 'animate-spin' : ''} />
          Flush Sync Queue
        </button>
      </div>

      {/* Status bar */}
      <div className="mb-4 flex flex-wrap items-center justify-between gap-2 rounded-lg border border-(--color-border) bg-(--foreground)/[0.025] px-3 py-2 text-xs">
        <span className="text-(--foreground)/85">{lastSyncNote}</span>
        <span
          className={`${jetBrainsMono.className} tabular-nums font-semibold ${
            queueCount > 0
              ? 'text-(--color-primary)'
              : 'text-(--foreground)/70'
          }`}
        >
          pendingDeletes: {pendingDeletes.length} &middot; hasPendingPush:{' '}
          {String(hasPendingPush)}
        </span>
      </div>

      {/* Side-by-side Local vs Cloud inspector */}
      <div className="grid gap-4 md:grid-cols-2">
        {/* Local AsyncStorage */}
        <div className="min-w-0 overflow-hidden rounded-lg border border-(--color-border)">
          <div className="flex items-center justify-between border-b border-(--color-border) bg-(--foreground)/[0.025] px-3 py-2 text-xs">
            <span className="inline-flex items-center gap-1.5 font-semibold text-(--foreground)">
              <Database size={13} className="text-(--color-primary)" />
              Local AsyncStorage
            </span>
            <span
              className={`${jetBrainsMono.className} tabular-nums text-[11px] text-(--foreground)/75`}
            >
              {localRecords.length} rows &middot; 0ms
            </span>
          </div>

          <ul className="divide-y divide-(--color-border)">
            {localRecords.map((rec) => (
              <li
                key={`local-${rec.id}`}
                className="flex items-center justify-between gap-2 px-3 py-2 text-xs"
              >
                <div className="min-w-0">
                  <p className="truncate font-medium text-(--foreground)">
                    {rec.label}
                  </p>
                  <p
                    className={`${jetBrainsMono.className} text-[11px] text-(--foreground)/65`}
                  >
                    {rec.table} &middot; {rec.id}
                  </p>
                </div>
                <div className="shrink-0 text-right">
                  <span
                    className={`${jetBrainsMono.className} block tabular-nums font-semibold text-(--foreground)`}
                  >
                    {rec.amountMmk.toLocaleString()} MMK
                  </span>
                  <span className="text-[11px] text-(--color-primary)">
                    {rec.status}
                  </span>
                </div>
              </li>
            ))}
          </ul>

          {pendingDeletes.length > 0 && (
            <div className="border-t border-(--color-border) bg-(--color-error)/10 px-3 py-2 text-[11px] text-(--foreground)">
              <span className="font-semibold">Tombstone Queue:</span>{' '}
              <code className={jetBrainsMono.className}>
                {pendingDeletes.map((d) => `${d.table}:${d.id}`).join(', ')}
              </code>
            </div>
          )}
        </div>

        {/* Supabase PostgreSQL */}
        <div className="min-w-0 overflow-hidden rounded-lg border border-(--color-border)">
          <div className="flex items-center justify-between border-b border-(--color-border) bg-(--foreground)/[0.025] px-3 py-2 text-xs">
            <span className="inline-flex items-center gap-1.5 font-semibold text-(--foreground)">
              <Cloud size={13} className="text-(--color-primary)" />
              Supabase PostgreSQL (RLS)
            </span>
            <motion.span
              key={isSyncing ? 'syncing' : String(cloudRecords.length)}
              initial={{ opacity: 0.5 }}
              animate={{ opacity: 1 }}
              className={`${jetBrainsMono.className} tabular-nums text-[11px] text-(--foreground)/75`}
            >
              {isSyncing
                ? 'syncing...'
                : `${cloudRecords.length} rows`}
            </motion.span>
          </div>

          <ul className="divide-y divide-(--color-border)">
            {cloudRecords.map((rec) => {
              const isTombstoned = pendingDeletes.some((d) => d.id === rec.id);
              const localVersion = localRecords.find((l) => l.id === rec.id);
              const isStale =
                isTombstoned ||
                (localVersion !== undefined &&
                  localVersion.status !== rec.status);

              return (
                <li
                  key={`cloud-${rec.id}`}
                  className={`flex items-center justify-between gap-2 px-3 py-2 text-xs ${
                    isStale ? 'bg-(--color-primary-subtle)/50' : ''
                  }`}
                >
                  <div className="min-w-0">
                    <p
                      className={`truncate font-medium text-(--foreground) ${
                        isTombstoned ? 'line-through opacity-65' : ''
                      }`}
                    >
                      {rec.label}
                    </p>
                    <p
                      className={`${jetBrainsMono.className} text-[11px] text-(--foreground)/65`}
                    >
                      {rec.table} &middot; {rec.id}
                      {isTombstoned ? ' (pending delete)' : ''}
                    </p>
                  </div>
                  <div className="shrink-0 text-right">
                    <span
                      className={`${jetBrainsMono.className} block tabular-nums font-semibold text-(--foreground)`}
                    >
                      {rec.amountMmk.toLocaleString()} MMK
                    </span>
                    <span className="text-[11px] text-(--foreground)/70">
                      {rec.status}
                    </span>
                  </div>
                </li>
              );
            })}
          </ul>
        </div>
      </div>
    </InteractiveFrame>
  );
}
