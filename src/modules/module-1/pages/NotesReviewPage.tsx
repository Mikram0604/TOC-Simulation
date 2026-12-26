import { useMemo, useState } from 'react';
import { Link } from '../navigation';
import { Alert, Badge, Card, PageHeader, Table, type TableColumn } from '../ui';
import {
  ADDITIONAL_LEARNING_CHECKLIST,
  FLAGGED_IN_NOTES,
  PAGE_COVERAGE_MATRIX,
  SOLVED_EXAMPLES,
  type CoverageRow,
} from '../data/solved';

export function NotesReviewPage() {
  const [filterStatus, setFilterStatus] = useState<string>('ALL');

  const filteredPages = useMemo(() => {
    if (filterStatus === 'ALL') return PAGE_COVERAGE_MATRIX;
    return PAGE_COVERAGE_MATRIX.filter((r) => r.notesStatus === filterStatus);
  }, [filterStatus]);

  const coverageColumns: TableColumn<CoverageRow>[] = [
    {
      key: 'page',
      header: 'Page',
      mono: true,
      align: 'center',
      render: (r) => `p. ${r.page}`,
    },
    {
      key: 'topic',
      header: 'Notes Content / Topic',
      render: (r) => r.topic,
    },
    {
      key: 'ids',
      header: 'Example / Section',
      mono: true,
      render: (r) => r.exampleIds,
    },
    {
      key: 'route',
      header: 'App Route',
      render: (r) => (
        <Link
          to={r.appRoute}
          className="font-mono text-xs text-accent hover:underline"
        >
          {r.appRoute}
        </Link>
      ),
    },
    {
      key: 'status',
      header: 'Status',
      render: (r) => (
        <Badge
          tone={
            r.notesStatus === 'Flagged in Notes'
              ? 'warn'
              : r.notesStatus === 'Includes Additional Content'
                ? 'pink'
                : 'accept'
          }
        >
          {r.notesStatus}
        </Badge>
      ),
    },
  ];

  return (
    <div className="animate-page-enter space-y-6">
      <PageHeader
        moduleLabel="Module 1 · Class Notes"
        title="Notes Review: Coverage Matrix (Pages 1–53) & Flagged Issues"
        subtitle="Complete mapping of TOC-MODULE 01.pdf pages 1–53 to Virtual Lab pages, every discrepancy flagged in the notes, and all Additional Learning Content."
        badgeText={`${SOLVED_EXAMPLES.length} Solved Entries`}
      />

      {/* Flagged in notes summary */}
      <Card
        title={`Flagged in Notes (${FLAGGED_IN_NOTES.length} Items)`}
        subtitle="Kept faithful to the handwritten notebook while transparently documenting typos, missing solutions, ambiguous scans, and correctness bugs."
        staggerIndex={1}
      >
        <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
          {FLAGGED_IN_NOTES.map((item) => (
            <Alert
              key={item.id}
              tone={item.category === 'Correctness Issue' ? 'reject' : 'warn'}
              title={`${item.ref} (${item.pages}) · ${item.category}`}
            >
              <p className="font-medium text-primary">{item.summary}</p>
              <p className="mt-1 text-xs text-secondary">{item.details}</p>
            </Alert>
          ))}
        </div>
      </Card>

      {/* Additional Learning Content checklist */}
      <Card
        title="Additional Learning Content Checklist"
        subtitle="Everything added beyond the 53-page handwritten notes is explicitly labeled in the UI."
        headerAction={<Badge tone="pink">Clearly Labeled</Badge>}
        staggerIndex={2}
      >
        <ul className="space-y-2.5 text-sm">
          {ADDITIONAL_LEARNING_CHECKLIST.map((item, idx) => (
            <li
              key={idx}
              className="flex flex-wrap items-start justify-between gap-2 rounded-[var(--radius-sm)] border border-subtle bg-elevated p-3"
            >
              <div>
                <div className="font-semibold text-primary">{item.title}</div>
                <div className="text-xs text-secondary mt-0.5">{item.reason}</div>
              </div>
              <Badge tone="teal">{item.location}</Badge>
            </li>
          ))}
        </ul>
      </Card>

      {/* 53-Page Coverage Matrix */}
      <Card
        title="Pages 1–53 Coverage Matrix"
        subtitle="Every page of TOC-MODULE 01.pdf mapped to its interactive page and example ID."
        staggerIndex={3}
        headerAction={
          <div className="flex flex-wrap gap-1.5">
            {['ALL', 'Core Notes', 'Flagged in Notes', 'Includes Additional Content'].map(
              (st) => (
                <button
                  key={st}
                  type="button"
                  onClick={() => setFilterStatus(st)}
                  className={`rounded-full border px-2.5 py-1 text-xs font-medium cursor-pointer ${
                    filterStatus === st
                      ? 'border-accent bg-accent-soft text-accent'
                      : 'border-subtle bg-surface text-secondary hover:bg-muted'
                  }`}
                >
                  {st}
                </button>
              )
            )}
          </div>
        }
      >
        <Table
          columns={coverageColumns}
          rows={filteredPages}
          rowKey={(r) => String(r.page)}
          compact
        />
      </Card>
    </div>
  );
}
