'use client';

import { useMemo, useState } from 'react';
import { motion } from 'motion/react';
import { Database, Link2 } from 'react-feather';
import InteractiveFrame from './InteractiveFrame';
import { jetBrainsMono } from '@/lib/fonts';

type SchemaCluster = 'all' | 'listings-geo' | 'members-billing' | 'engagement';

interface SchemaColumn {
  name: string;
  key?: 'PK' | 'FK';
  ref?: {
    table: string;
    column: string;
  };
}

interface SchemaTable {
  name: string;
  cluster: Exclude<SchemaCluster, 'all'>;
  summary: string;
  columns: SchemaColumn[];
  joinSql: string;
}

const SCHEMA_TABLES: SchemaTable[] = [
  {
    name: 'property',
    cluster: 'listings-geo',
    summary: 'Core listing entity joined across 6 lookup and geo tables',
    columns: [
      { name: 'propertyId', key: 'PK' },
      { name: 'title' },
      { name: 'price' },
      { name: 'status' },
      { name: 'viewCount' },
      { name: 'locationId', key: 'FK', ref: { table: 'propertylocation', column: 'locationId' } },
      { name: 'propertyTypeId', key: 'FK', ref: { table: 'propertytype', column: 'propertyTypeId' } },
      { name: 'listingTypeId', key: 'FK', ref: { table: 'listingtype', column: 'listingTypeId' } },
      { name: 'memberId', key: 'FK', ref: { table: 'member', column: 'memberId' } },
    ],
    joinSql: `SELECT p.*, t.township, d.district, r.region,
       pt.propertytype, lt.listingtype,
       l.latitude, l.longitude
FROM property p
JOIN propertylocation l ON p.locationId = l.locationId
JOIN township t ON l.townshipId = t.townshipId
JOIN district d ON t.districtId = d.districtId
JOIN region r ON d.regionId = r.regionId
JOIN propertytype pt ON p.propertyTypeId = pt.propertyTypeId
JOIN listingtype lt ON p.listingTypeId = lt.listingTypeId
WHERE p.propertyId = ?;`,
  },
  {
    name: 'propertylocation',
    cluster: 'listings-geo',
    summary: 'Coordinates linked upward into township hierarchy',
    columns: [
      { name: 'locationId', key: 'PK' },
      { name: 'latitude' },
      { name: 'longitude' },
      { name: 'townshipId', key: 'FK', ref: { table: 'township', column: 'townshipId' } },
    ],
    joinSql: `SELECT l.locationId, l.latitude, l.longitude,
       t.township, d.district, r.region
FROM propertylocation l
JOIN township t ON l.townshipId = t.townshipId
JOIN district d ON t.districtId = d.districtId
JOIN region r ON d.regionId = r.regionId;`,
  },
  {
    name: 'township',
    cluster: 'listings-geo',
    summary: 'Third-tier Myanmar administrative division',
    columns: [
      { name: 'townshipId', key: 'PK' },
      { name: 'township' },
      { name: 'districtId', key: 'FK', ref: { table: 'district', column: 'districtId' } },
    ],
    joinSql: `SELECT t.townshipId, t.township, d.district, r.region
FROM township t
JOIN district d ON t.districtId = d.districtId
JOIN region r ON d.regionId = r.regionId;`,
  },
  {
    name: 'district',
    cluster: 'listings-geo',
    summary: 'Second-tier geo lookup grouping townships',
    columns: [
      { name: 'districtId', key: 'PK' },
      { name: 'district' },
      { name: 'regionId', key: 'FK', ref: { table: 'region', column: 'regionId' } },
    ],
    joinSql: `SELECT d.districtId, d.district, r.region
FROM district d
JOIN region r ON d.regionId = r.regionId;`,
  },
  {
    name: 'region',
    cluster: 'listings-geo',
    summary: 'Top-level state/region lookup table',
    columns: [
      { name: 'regionId', key: 'PK' },
      { name: 'region' },
    ],
    joinSql: `SELECT r.regionId, r.region, COUNT(p.propertyId) AS listings
FROM region r
LEFT JOIN district d ON d.regionId = r.regionId
LEFT JOIN township t ON t.districtId = d.districtId
LEFT JOIN propertylocation l ON l.townshipId = t.townshipId
LEFT JOIN property p ON p.locationId = l.locationId
GROUP BY r.regionId;`,
  },
  {
    name: 'propertytype',
    cluster: 'listings-geo',
    summary: 'Normalized category (Condo, Landed, Commercial)',
    columns: [
      { name: 'propertyTypeId', key: 'PK' },
      { name: 'propertytype' },
    ],
    joinSql: `SELECT pt.propertytype, COUNT(p.propertyId) AS total
FROM propertytype pt
LEFT JOIN property p ON p.propertyTypeId = pt.propertyTypeId
GROUP BY pt.propertyTypeId;`,
  },
  {
    name: 'listingtype',
    cluster: 'listings-geo',
    summary: 'Sale vs. Rent classification lookup',
    columns: [
      { name: 'listingTypeId', key: 'PK' },
      { name: 'listingtype' },
    ],
    joinSql: `SELECT lt.listingtype, p.propertyId, p.title, p.price
FROM listingtype lt
JOIN property p ON p.listingTypeId = lt.listingTypeId
WHERE p.status = 'Available';`,
  },
  {
    name: 'propertyimage',
    cluster: 'listings-geo',
    summary: '1-to-many media gallery paths per listing',
    columns: [
      { name: 'imageId', key: 'PK' },
      { name: 'imagePath' },
      { name: 'propertyId', key: 'FK', ref: { table: 'property', column: 'propertyId' } },
    ],
    joinSql: `SELECT p.propertyId, p.title,
       (SELECT imagePath FROM propertyimage pi
        WHERE pi.propertyId = p.propertyId LIMIT 1) AS thumbnail
FROM property p
WHERE p.status = 'Available';`,
  },
  {
    name: 'member',
    cluster: 'members-billing',
    summary: 'Registered agents and property owners (JWT auth)',
    columns: [
      { name: 'memberId', key: 'PK' },
      { name: 'firstName' },
      { name: 'lastName' },
      { name: 'email' },
      { name: 'password' },
    ],
    joinSql: `SELECT m.memberId, m.firstName, m.email,
       COUNT(p.propertyId) AS activeListings
FROM member m
LEFT JOIN property p ON p.memberId = m.memberId
WHERE m.memberId = ?
GROUP BY m.memberId;`,
  },
  {
    name: 'memberpayment',
    cluster: 'members-billing',
    summary: 'Membership receipt submissions tied to tiers & methods',
    columns: [
      { name: 'paymentId', key: 'PK' },
      { name: 'paymentDate' },
      { name: 'paymentRefImage' },
      { name: 'memberId', key: 'FK', ref: { table: 'member', column: 'memberId' } },
      { name: 'memberFeeId' },
      { name: 'paymentMethodId' },
    ],
    joinSql: `SELECT mp.paymentId, mp.paymentDate, mp.paymentRefImage,
       m.firstName, m.email
FROM memberpayment mp
JOIN member m ON mp.memberId = m.memberId
WHERE mp.memberId = ?
ORDER BY mp.paymentDate DESC;`,
  },
  {
    name: 'propertysaved',
    cluster: 'engagement',
    summary: 'Composite bookmark junction between member & property',
    columns: [
      { name: 'savedId', key: 'PK' },
      { name: 'memberId', key: 'FK', ref: { table: 'member', column: 'memberId' } },
      { name: 'propertyId', key: 'FK', ref: { table: 'property', column: 'propertyId' } },
    ],
    joinSql: `SELECT 1
FROM propertysaved
WHERE memberId = ? AND propertyId = ?;`,
  },
  {
    name: 'inquiry',
    cluster: 'engagement',
    summary: 'Lead messages routed directly to a property listing',
    columns: [
      { name: 'inquiryId', key: 'PK' },
      { name: 'senderName' },
      { name: 'senderEmail' },
      { name: 'senderPhone' },
      { name: 'message' },
      { name: 'propertyId', key: 'FK', ref: { table: 'property', column: 'propertyId' } },
    ],
    joinSql: `SELECT i.inquiryId, i.senderName, i.senderEmail, p.title
FROM inquiry i
JOIN property p ON i.propertyId = p.propertyId
WHERE p.memberId = ?
ORDER BY i.inquiryId DESC;`,
  },
];

interface DatabaseSchemaViewerProps {
  tables?: string[];
  interactive?: boolean;
}

export default function DatabaseSchemaViewer({
  tables,
  interactive = true,
}: DatabaseSchemaViewerProps) {
  const [cluster, setCluster] = useState<SchemaCluster>('all');
  const initialSelected = useMemo(() => {
    if (tables && tables.length > 0) {
      const normalized = tables.map((t) => t.toLowerCase());
      const match = SCHEMA_TABLES.find((t) =>
        normalized.some((hint) => t.name.includes(hint) || hint.includes(t.name)),
      );
      if (match) return match.name;
    }
    return 'property';
  }, [tables]);

  const [selectedName, setSelectedName] = useState<string>(initialSelected);

  const visibleTables = useMemo(() => {
    if (cluster === 'all') return SCHEMA_TABLES;
    return SCHEMA_TABLES.filter((t) => t.cluster === cluster);
  }, [cluster]);

  const selectedTable =
    SCHEMA_TABLES.find((t) => t.name === selectedName) ?? SCHEMA_TABLES[0];

  // Collect direct incoming and outgoing foreign-key relationships
  const relations = useMemo(() => {
    const outgoing = new Set<string>();
    const incoming = new Set<string>();
    const pairs: string[] = [];

    for (const col of selectedTable.columns) {
      if (col.ref) {
        outgoing.add(col.ref.table);
        pairs.push(
          `${selectedTable.name}.${col.name} -> ${col.ref.table}.${col.ref.column}`,
        );
      }
    }

    for (const other of SCHEMA_TABLES) {
      if (other.name === selectedTable.name) continue;
      for (const col of other.columns) {
        if (col.ref?.table === selectedTable.name) {
          incoming.add(other.name);
          pairs.push(
            `${other.name}.${col.name} -> ${selectedTable.name}.${col.ref.column}`,
          );
        }
      }
    }

    return { outgoing, incoming, pairs };
  }, [selectedTable]);

  const controls = (
    <div
      role="tablist"
      aria-label="Schema cluster filter"
      className="inline-flex flex-wrap rounded-lg border border-(--color-border) bg-(--background) p-0.5"
    >
      {(
        [
          { id: 'all', label: 'All (12 core)' },
          { id: 'listings-geo', label: 'Listings & Geo' },
          { id: 'members-billing', label: 'Members & Billing' },
          { id: 'engagement', label: 'Engagement' },
        ] as const
      ).map((tab) => {
        const active = cluster === tab.id;
        return (
          <button
            key={tab.id}
            type="button"
            role="tab"
            aria-selected={active}
            onClick={() => setCluster(tab.id)}
            className={`relative rounded-md px-2.5 py-1 text-xs font-medium transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-(--color-primary) ${
              active
                ? 'text-(--foreground)'
                : 'text-(--foreground)/70 hover:text-(--foreground)'
            }`}
          >
            {active && (
              <motion.span
                layoutId="schema-cluster-pill"
                transition={{ type: 'spring', stiffness: 420, damping: 32 }}
                className="absolute inset-0 rounded-md border border-(--color-primary)/40 bg-(--color-primary-subtle)"
              />
            )}
            <span className="relative z-10">{tab.label}</span>
          </button>
        );
      })}
    </div>
  );

  return (
    <InteractiveFrame
      title="Normalized MySQL Schema Explorer"
      icon={<Database size={16} />}
      controls={controls}
      footer={
        <span>
          Showing the 12 core relational tables. The remaining 6 admin &amp;
          reference tables in the 18-table database:{' '}
          <code className={jetBrainsMono.className}>
            memberfee, paymentmethod, admin, announcement, visitor, report
          </code>
          .
        </span>
      }
    >
      <p className="mb-3 text-xs text-(--foreground)/80">
        {interactive
          ? 'Click any table to highlight its direct foreign-key joins and inspect the SQL query used by the PHP API.'
          : 'Core relational tables and foreign-key joins.'}
      </p>

      {/* Active relationship summary bar */}
      <div className="mb-4 flex flex-wrap items-center gap-2 rounded-lg border border-(--color-border) bg-(--foreground)/[0.025] px-3 py-2 text-xs">
        <span className="inline-flex items-center gap-1.5 font-semibold text-(--foreground)">
          <Link2 size={13} className="text-(--color-primary)" />
          <code className={jetBrainsMono.className}>{selectedTable.name}</code>
        </span>
        <span className="text-(--foreground)/70">{selectedTable.summary}</span>
        {relations.pairs.length > 0 && (
          <div className="flex w-full flex-wrap gap-1.5 pt-1">
            {relations.pairs.map((rel) => (
              <span
                key={rel}
                className={`${jetBrainsMono.className} max-w-full break-all rounded border border-(--color-primary)/35 bg-(--color-primary-subtle) px-2 py-0.5 text-[11px] text-(--foreground)`}
              >
                {rel}
              </span>
            ))}
          </div>
        )}
      </div>

      {/* Tables grid */}
      <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
        {visibleTables.map((table) => {
          const isSelected = table.name === selectedTable.name;
          const isLinked =
            relations.outgoing.has(table.name) ||
            relations.incoming.has(table.name);
          const isDimmed = !isSelected && !isLinked;

          return (
            <button
              key={table.name}
              type="button"
              disabled={!interactive}
              onClick={() => interactive && setSelectedName(table.name)}
              aria-pressed={isSelected}
              className={`min-w-0 flex flex-col overflow-hidden rounded-lg border text-left transition-all focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-(--color-primary) ${
                isSelected
                  ? 'border-(--color-primary) bg-(--color-primary-subtle)'
                  : isLinked
                    ? 'border-(--color-primary)/50 bg-(--background)'
                    : 'border-(--color-border) bg-(--background) hover:border-(--color-primary)/40'
              } ${isDimmed ? 'opacity-50 hover:opacity-90' : 'opacity-100'}`}
            >
              <div className="flex items-center justify-between border-b border-(--color-border) px-3 py-2">
                <span
                  className={`${jetBrainsMono.className} text-xs font-semibold text-(--foreground)`}
                >
                  {table.name}
                </span>
                <span className="text-[11px] font-medium text-(--foreground)/70">
                  {isSelected
                    ? 'Selected'
                    : relations.outgoing.has(table.name)
                      ? 'Parent (FK)'
                      : relations.incoming.has(table.name)
                        ? 'Child'
                        : `${table.columns.length} cols`}
                </span>
              </div>

              <ul className="divide-y divide-(--color-border)/60 px-3 py-1">
                {table.columns.slice(0, 6).map((col) => {
                  const isHighlightedFk =
                    (isSelected && col.ref) ||
                    (col.ref?.table === selectedTable.name);
                  return (
                    <li
                      key={col.name}
                      className={`${jetBrainsMono.className} flex items-center justify-between gap-2 py-1 text-[11px]`}
                    >
                      <span
                        className={`truncate ${
                          col.key === 'PK'
                            ? 'font-semibold text-(--foreground)'
                            : 'text-(--foreground)/80'
                        }`}
                      >
                        {col.name}
                      </span>
                      {col.key && (
                        <span
                          className={`shrink-0 rounded px-1.5 py-0.2 text-[10px] font-semibold ${
                            col.key === 'PK'
                              ? 'border border-(--color-border) bg-(--foreground)/[0.06] text-(--foreground)'
                              : isHighlightedFk
                                ? 'border border-(--color-primary) bg-(--color-primary) text-(--background)'
                                : 'border border-(--color-primary)/30 bg-(--color-primary-subtle) text-(--foreground)'
                          }`}
                        >
                          {col.key}
                        </span>
                      )}
                    </li>
                  );
                })}
                {table.columns.length > 6 && (
                  <li className="py-1 text-[11px] text-(--foreground)/65">
                    +{table.columns.length - 6} more columns
                  </li>
                )}
              </ul>
            </button>
          );
        })}
      </div>

      {/* Live SQL Join Preview */}
      <div className="mt-4 overflow-hidden rounded-lg border border-(--color-border) bg-(--foreground)/[0.02]">
        <div className="flex items-center justify-between border-b border-(--color-border) px-3 py-2 text-xs">
          <span className="font-medium text-(--foreground)">
            Live SQL Join Query ({selectedTable.name})
          </span>
          <span className={`${jetBrainsMono.className} text-(--foreground)/65`}>
            MySQLi Prepared
          </span>
        </div>
        <pre
          className={`${jetBrainsMono.className} w-full max-w-full overflow-x-auto p-3 text-xs leading-relaxed text-(--foreground)`}
        >
          {selectedTable.joinSql}
        </pre>
      </div>
    </InteractiveFrame>
  );
}
