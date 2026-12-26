import type { ReactNode } from 'react';

export interface TableColumn<T> {
  key: string;
  header: ReactNode;
  align?: 'left' | 'center' | 'right';
  mono?: boolean;
  render: (row: T, index: number) => ReactNode;
}

export interface TableProps<T> {
  columns: TableColumn<T>[];
  rows: T[];
  rowKey?: (row: T, index: number) => string;
  rowClassName?: (row: T, index: number) => string;
  emptyMessage?: string;
  compact?: boolean;
  caption?: string;
}

export function Table<T>({
  columns,
  rows,
  rowKey,
  rowClassName,
  emptyMessage = 'No rows to display.',
  compact = false,
  caption,
}: TableProps<T>) {
  return (
    <div className="w-full overflow-x-auto rounded-[var(--radius-md)] border border-subtle bg-surface">
      <table className="w-full border-collapse text-left text-xs sm:text-sm">
        {caption && <caption className="sr-only">{caption}</caption>}
        <thead className="bg-muted text-secondary">
          <tr>
            {columns.map((col) => (
              <th
                key={col.key}
                scope="col"
                className={`border-b border-subtle font-semibold whitespace-nowrap ${
                  compact ? 'px-2.5 py-2' : 'px-3.5 py-2.5'
                } ${
                  col.align === 'center'
                    ? 'text-center'
                    : col.align === 'right'
                      ? 'text-right'
                      : 'text-left'
                }`}
              >
                {col.header}
              </th>
            ))}
          </tr>
        </thead>
        <tbody className="divide-y divide-subtle">
          {rows.length === 0 ? (
            <tr>
              <td
                colSpan={columns.length}
                className="px-4 py-6 text-center text-text-muted"
              >
                {emptyMessage}
              </td>
            </tr>
          ) : (
            rows.map((row, idx) => (
              <tr
                key={rowKey ? rowKey(row, idx) : String(idx)}
                className={`transition-colors hover:bg-muted/60 ${
                  rowClassName ? rowClassName(row, idx) : ''
                }`}
              >
                {columns.map((col) => (
                  <td
                    key={col.key}
                    className={`${compact ? 'px-2.5 py-1.5' : 'px-3.5 py-2'} ${
                      col.mono ? 'font-mono' : ''
                    } ${
                      col.align === 'center'
                        ? 'text-center'
                        : col.align === 'right'
                          ? 'text-right'
                          : 'text-left'
                    } text-primary`}
                  >
                    {col.render(row, idx)}
                  </td>
                ))}
              </tr>
            ))
          )}
        </tbody>
      </table>
    </div>
  );
}
