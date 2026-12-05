'use client';

import { useEffect, useRef, useState } from 'react';
import { motion } from 'motion/react';
import { Activity, Check, Copy, Lock, Play, Shield } from 'react-feather';
import InteractiveFrame from './InteractiveFrame';
import { jetBrainsMono } from '@/lib/fonts';

type EndpointId = 'property-details' | 'listings' | 'submit-inquiry';
type CallerRole = 'guest' | 'owner' | 'admin';
type ListingStatus = 'Available' | 'Pending';

interface ApiRequestVisualizerProps {
  endpoint?: string;
  method?: 'GET' | 'POST';
  responseType?: string;
}

const PIPELINE_STAGES = [
  { id: 'client', label: 'React Client', ms: 12 },
  { id: 'auth', label: 'PHP + JWT Gate', ms: 18 },
  { id: 'sql', label: 'MySQLi Query', ms: 9 },
  { id: 'json', label: 'JSON Response', ms: 6 },
] as const;

export default function ApiRequestVisualizer({
  endpoint = '/get-property-details.php?id=42',
  method,
  responseType = 'JSON',
}: ApiRequestVisualizerProps) {
  const initialEndpoint: EndpointId = endpoint.includes('inquiry')
    ? 'submit-inquiry'
    : endpoint.includes('listings')
      ? 'listings'
      : 'property-details';

  const [selectedEndpoint, setSelectedEndpoint] =
    useState<EndpointId>(initialEndpoint);
  const [callerRole, setCallerRole] = useState<CallerRole>('guest');
  const [listingStatus, setListingStatus] =
    useState<ListingStatus>('Available');
  const [validInquiry, setValidInquiry] = useState(true);
  const [viewCount, setViewCount] = useState(418);
  const [activeStage, setActiveStage] = useState<number>(4);
  const [isRunning, setIsRunning] = useState(false);
  const [copied, setCopied] = useState(false);
  const timersRef = useRef<number[]>([]);

  useEffect(() => {
    return () => {
      timersRef.current.forEach((id) => window.clearTimeout(id));
      timersRef.current = [];
    };
  }, []);

  const clearTimers = () => {
    timersRef.current.forEach((id) => window.clearTimeout(id));
    timersRef.current = [];
  };

  // Compute response payload directly mirroring estatehub-backend PHP files
  const simulatedResult = (() => {
    if (selectedEndpoint === 'property-details') {
      const isApproved = listingStatus === 'Available';
      const isOwner = callerRole === 'owner';
      const isAdmin = callerRole === 'admin';

      if (!isApproved && !isOwner && !isAdmin) {
        return {
          httpStatus: 403,
          statusText: 'Forbidden',
          method: 'GET' as const,
          url: '/get-property-details.php?id=42',
          authNote:
            'Pending listing blocked by PHP authorization check (not owner or admin).',
          body: {
            status: 'error',
            message: 'This property is not publicly visible.',
          },
        };
      }

      return {
        httpStatus: 200,
        statusText: 'OK',
        method: 'GET' as const,
        url: '/get-property-details.php?id=42',
        authNote:
          isApproved && !isOwner && !isAdmin
            ? 'Public view approved — MySQLi increments viewCount atomically.'
            : isOwner
              ? 'Owner JWT verified — preview allowed without incrementing viewCount.'
              : 'Admin JWT verified — full preview access granted.',
        body: {
          status: 'success',
          data: {
            propertyId: 42,
            title: '3BR Garden Residence in Bahan',
            price: 420000000,
            status: listingStatus,
            township: 'Bahan',
            district: 'Yangon West',
            region: 'Yangon',
            propertytype: 'Condominium',
            listingtype: 'Sale',
            viewCount,
          },
          images: [
            'uploads/properties/42_living.jpg',
            'uploads/properties/42_exterior.jpg',
          ],
          isPreview: listingStatus === 'Pending',
          isSaved: isOwner,
        },
      };
    }

    if (selectedEndpoint === 'listings') {
      return {
        httpStatus: 200,
        statusText: 'OK',
        method: 'GET' as const,
        url: '/get-listings.php',
        authNote:
          'Public feed — returns latest 4 Available listings with correlated thumbnail subquery.',
        body: {
          status: 'success',
          data: [
            {
              propertyId: 42,
              title: '3BR Garden Residence in Bahan',
              price: 420000000,
              bedrooms: 3,
              bathrooms: 2,
              area: 1650,
              district: 'Yangon West',
              township: 'Bahan',
              listingtype: 'Sale',
              thumbnail: 'uploads/properties/42_living.jpg',
            },
            {
              propertyId: 39,
              title: 'Corner Shophouse near Inya',
              price: 2800000,
              bedrooms: 4,
              bathrooms: 3,
              area: 2400,
              district: 'Yangon West',
              township: 'Kamayut',
              listingtype: 'Rent',
              thumbnail: 'uploads/properties/39_front.jpg',
            },
          ],
        },
      };
    }

    if (!validInquiry) {
      return {
        httpStatus: 400,
        statusText: 'Bad Request',
        method: 'POST' as const,
        url: '/submit-inquiry.php',
        authNote:
          'Validation stopped before INSERT — required propertyId, senderName, or senderEmail missing.',
        body: {
          status: 'error',
          message: 'Required fields missing.',
        },
      };
    }

    return {
      httpStatus: 200,
      statusText: 'OK',
      method: 'POST' as const,
      url: '/submit-inquiry.php',
      authNote:
        'Prepared INSERT INTO inquiry (senderName, senderEmail, senderPhone, message, propertyId) succeeded.',
      body: {
        status: 'success',
        message: 'Inquiry sent successfully!',
      },
    };
  })();

  const formattedJson = JSON.stringify(simulatedResult.body, null, 2);

  const handleSend = () => {
    clearTimers();
    setIsRunning(true);
    setActiveStage(0);

    const t1 = window.setTimeout(() => setActiveStage(1), 140);
    const t2 = window.setTimeout(() => setActiveStage(2), 300);
    const t3 = window.setTimeout(() => {
      setActiveStage(3);
      if (
        selectedEndpoint === 'property-details' &&
        listingStatus === 'Available' &&
        callerRole === 'guest'
      ) {
        setViewCount((prev) => prev + 1);
      }
    }, 460);
    const t4 = window.setTimeout(() => {
      setActiveStage(4);
      setIsRunning(false);
    }, 620);

    timersRef.current = [t1, t2, t3, t4];
  };

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(formattedJson);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 1800);
    } catch {
      setCopied(false);
    }
  };

  const controls = (
    <button
      type="button"
      onClick={handleSend}
      disabled={isRunning}
      className="inline-flex items-center gap-1.5 rounded-lg bg-(--color-primary) px-3 py-1.5 text-xs font-semibold text-(--background) transition-opacity hover:opacity-90 disabled:opacity-60 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-(--color-primary)"
    >
      <Play size={12} />
      {isRunning ? 'Tracing...' : `Send ${method ?? simulatedResult.method}`}
    </button>
  );

  const isSuccess = simulatedResult.httpStatus < 400;

  return (
    <InteractiveFrame
      title={`REST Pipeline Inspector (${responseType})`}
      icon={<Activity size={16} />}
      controls={controls}
      footer={
        <span>
          Models the actual authorization &amp; MySQLi handlers in{' '}
          <code className={jetBrainsMono.className}>
            0xkev21/estatehub-backend
          </code>
          .
        </span>
      }
    >
      {/* Endpoint selector */}
      <div className="mb-4 flex flex-wrap gap-2">
        {(
          [
            {
              id: 'property-details',
              method: 'GET',
              path: '/get-property-details.php?id=42',
            },
            {
              id: 'listings',
              method: 'GET',
              path: '/get-listings.php',
            },
            {
              id: 'submit-inquiry',
              method: 'POST',
              path: '/submit-inquiry.php',
            },
          ] as const
        ).map((ep) => {
          const active = selectedEndpoint === ep.id;
          return (
            <button
              key={ep.id}
              type="button"
              onClick={() => {
                setSelectedEndpoint(ep.id);
                setActiveStage(4);
              }}
              className={`${jetBrainsMono.className} inline-flex max-w-full items-center gap-2 rounded-lg border px-2.5 py-1.5 text-left text-xs break-all transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-(--color-primary) ${
                active
                  ? 'border-(--color-primary) bg-(--color-primary-subtle) text-(--foreground)'
                  : 'border-(--color-border) bg-(--background) text-(--foreground)/75 hover:border-(--color-primary)/50'
              }`}
            >
              <span className="font-semibold text-(--color-primary)">
                {ep.method}
              </span>
              <span>{ep.path}</span>
            </button>
          );
        })}
      </div>

      {/* Request parameters */}
      {selectedEndpoint === 'property-details' && (
        <div className="mb-4 grid gap-3 rounded-lg border border-(--color-border) bg-(--foreground)/[0.02] p-3 sm:grid-cols-2">
          <div className="min-w-0">
            <p className="mb-1.5 flex items-center gap-1.5 text-xs font-medium text-(--foreground)/80">
              <Shield size={13} className="text-(--color-primary)" />
              Caller Authorization (JWT)
            </p>
            <div className="inline-flex max-w-full flex-wrap rounded-lg border border-(--color-border) bg-(--background) p-0.5">
              {(
                [
                  { id: 'guest', label: 'Guest' },
                  { id: 'owner', label: 'Owner JWT' },
                  { id: 'admin', label: 'Admin JWT' },
                ] as const
              ).map((role) => {
                const active = callerRole === role.id;
                return (
                  <button
                    key={role.id}
                    type="button"
                    onClick={() => setCallerRole(role.id)}
                    className={`relative rounded-md px-2.5 py-1 text-xs font-medium transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-(--color-primary) ${
                      active ? 'text-(--foreground)' : 'text-(--foreground)/70'
                    }`}
                  >
                    {active && (
                      <motion.span
                        layoutId="api-role-pill"
                        transition={{
                          type: 'spring',
                          stiffness: 420,
                          damping: 32,
                        }}
                        className="absolute inset-0 rounded-md border border-(--color-primary)/40 bg-(--color-primary-subtle)"
                      />
                    )}
                    <span className="relative z-10">{role.label}</span>
                  </button>
                );
              })}
            </div>
          </div>

          <div className="min-w-0">
            <p className="mb-1.5 flex items-center gap-1.5 text-xs font-medium text-(--foreground)/80">
              <Lock size={13} className="text-(--color-primary)" />
              Property Row Status
            </p>
            <div className="inline-flex max-w-full flex-wrap rounded-lg border border-(--color-border) bg-(--background) p-0.5">
              {(['Available', 'Pending'] as const).map((status) => {
                const active = listingStatus === status;
                return (
                  <button
                    key={status}
                    type="button"
                    onClick={() => setListingStatus(status)}
                    className={`relative rounded-md px-2.5 py-1 text-xs font-medium transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-(--color-primary) ${
                      active ? 'text-(--foreground)' : 'text-(--foreground)/70'
                    }`}
                  >
                    {active && (
                      <motion.span
                        layoutId="api-status-pill"
                        transition={{
                          type: 'spring',
                          stiffness: 420,
                          damping: 32,
                        }}
                        className="absolute inset-0 rounded-md border border-(--color-primary)/40 bg-(--color-primary-subtle)"
                      />
                    )}
                    <span className="relative z-10">{status}</span>
                  </button>
                );
              })}
            </div>
          </div>
        </div>
      )}

      {selectedEndpoint === 'submit-inquiry' && (
        <div className="mb-4 flex flex-wrap items-center justify-between gap-2 rounded-lg border border-(--color-border) bg-(--foreground)/[0.02] p-3">
          <span className="text-xs font-medium text-(--foreground)/80">
            JSON Request Body Validation
          </span>
          <div className="inline-flex max-w-full flex-wrap rounded-lg border border-(--color-border) bg-(--background) p-0.5">
            {[
              { id: true, label: 'Valid Inquiry' },
              { id: false, label: 'Missing Email' },
            ].map((opt) => {
              const active = validInquiry === opt.id;
              return (
                <button
                  key={String(opt.id)}
                  type="button"
                  onClick={() => setValidInquiry(opt.id)}
                  className={`rounded-md px-2.5 py-1 text-xs font-medium transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-(--color-primary) ${
                    active
                      ? 'border border-(--color-primary)/40 bg-(--color-primary-subtle) text-(--foreground)'
                      : 'text-(--foreground)/70'
                  }`}
                >
                  {opt.label}
                </button>
              );
            })}
          </div>
        </div>
      )}

      {/* 4-stage pipeline */}
      <div className="mb-4 grid grid-cols-2 gap-2 sm:grid-cols-4">
        {PIPELINE_STAGES.map((stage, idx) => {
          const completed = activeStage > idx;
          const current = activeStage === idx && isRunning;
          const isBlocked =
            idx >= 2 && !isSuccess && activeStage >= idx;

          return (
            <div
              key={stage.id}
              className={`rounded-lg border px-3 py-2 text-xs transition-colors ${
                isBlocked
                  ? 'border-(--color-error)/50 bg-(--color-error)/10'
                  : current
                    ? 'border-(--color-primary) bg-(--color-primary-subtle)'
                    : completed
                      ? 'border-(--color-primary)/40 bg-(--foreground)/[0.02]'
                      : 'border-(--color-border) bg-(--background) opacity-60'
              }`}
            >
              <div className="flex items-center justify-between gap-1">
                <span className="font-medium text-(--foreground)">
                  {stage.label}
                </span>
                <span
                  className={`${jetBrainsMono.className} tabular-nums text-[11px] text-(--foreground)/70`}
                >
                  {isBlocked && idx === 2 ? 'halted' : `${stage.ms}ms`}
                </span>
              </div>
            </div>
          );
        })}
      </div>

      {/* Response box */}
      <div className="overflow-hidden rounded-lg border border-(--color-border) bg-(--foreground)/[0.02]">
        <div className="flex flex-wrap items-center justify-between gap-2 border-b border-(--color-border) px-3 py-2">
          <div className="flex items-center gap-2 text-xs">
            <span
              className={`${jetBrainsMono.className} rounded px-2 py-0.5 font-semibold tabular-nums ${
                isSuccess
                  ? 'border border-(--color-success)/50 bg-(--color-success)/15 text-(--foreground)'
                  : 'border border-(--color-error)/50 bg-(--color-error)/15 text-(--foreground)'
              }`}
            >
              {simulatedResult.httpStatus} {simulatedResult.statusText}
            </span>
            <span className="text-(--foreground)/80">
              {simulatedResult.authNote}
            </span>
          </div>

          <button
            type="button"
            onClick={() => void handleCopy()}
            className="inline-flex items-center gap-1 rounded border border-(--color-border) bg-(--background) px-2 py-1 text-xs text-(--foreground)/80 hover:border-(--color-primary) focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-(--color-primary)"
          >
            {copied ? <Check size={12} /> : <Copy size={12} />}
            {copied ? 'Copied' : 'Copy'}
          </button>
        </div>

        <pre
          className={`${jetBrainsMono.className} max-h-72 w-full max-w-full overflow-auto p-3 text-xs leading-relaxed text-(--foreground)`}
        >
          {formattedJson}
        </pre>
      </div>
    </InteractiveFrame>
  );
}
