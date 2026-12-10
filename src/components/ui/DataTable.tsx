import type { ReactNode } from 'react';
import { ArrowDown, ArrowUp, ArrowUpDown, ChevronLeft, ChevronRight } from 'lucide-react';
import { Skeleton } from './Skeleton';
import { EmptyState } from './EmptyState';
import { ErrorState } from './ErrorState';
import { cn } from '@/utils/cn';
import type { Pagination } from '@/types/common.types';

export interface Column<T> {
  key: string;
  header: string;
  render: (row: T) => ReactNode;
  sortable?: boolean;
  className?: string;
  hideOnMobile?: boolean;
}

interface DataTableProps<T> {
  columns: Column<T>[];
  data: T[];
  getRowKey: (row: T) => string;
  isLoading?: boolean;
  isError?: boolean;
  onRetry?: () => void;
  emptyTitle: string;
  emptyDescription?: string;
  emptyAction?: ReactNode;
  pagination?: Pagination;
  onPageChange?: (page: number) => void;
  sortBy?: string;
  sortOrder?: 'asc' | 'desc';
  onSortChange?: (key: string) => void;
  onRowClick?: (row: T) => void;
}

export function DataTable<T>({
  columns,
  data,
  getRowKey,
  isLoading,
  isError,
  onRetry,
  emptyTitle,
  emptyDescription,
  emptyAction,
  pagination,
  onPageChange,
  sortBy,
  sortOrder,
  onSortChange,
  onRowClick,
}: DataTableProps<T>) {
  if (isError) return <ErrorState onRetry={onRetry} />;

  const isEmpty = !isLoading && data.length === 0;

  // Mobile: first column is the card title, header-less columns (row actions) sit top-right,
  // every other column - including ones hidden in the desktop table - becomes a label/value pair.
  const [titleCol, ...restCols] = columns;
  const actionCols = restCols.filter((c) => !c.header);
  const detailCols = restCols.filter((c) => c.header);

  return (
    <div>
      <ul className="divide-y divide-shade/[0.06] sm:hidden" aria-busy={isLoading || undefined}>
        {isLoading &&
          Array.from({ length: 4 }).map((_, i) => (
            <li key={i} className="space-y-2 px-4 py-4">
              <Skeleton className="h-4 w-40" />
              <Skeleton className="h-3 w-56" />
            </li>
          ))}
        {!isLoading &&
          titleCol &&
          data.map((row) => (
            <li
              key={getRowKey(row)}
              onClick={() => onRowClick?.(row)}
              onKeyDown={(e) => {
                if (onRowClick && e.target === e.currentTarget && (e.key === 'Enter' || e.key === ' ')) {
                  e.preventDefault();
                  onRowClick(row);
                }
              }}
              tabIndex={onRowClick ? 0 : undefined}
              className={cn('px-4 py-3.5', onRowClick && 'cursor-pointer active:bg-brand-50/60')}
            >
              <div className="flex items-start justify-between gap-3">
                <div className="min-w-0 text-sm text-ink">{titleCol.render(row)}</div>
                {actionCols.length > 0 && (
                  <div className="flex shrink-0 items-center gap-1">
                    {actionCols.map((c) => (
                      <div key={c.key}>{c.render(row)}</div>
                    ))}
                  </div>
                )}
              </div>
              {detailCols.length > 0 && (
                <dl className="mt-2.5 grid grid-cols-2 gap-x-4 gap-y-2">
                  {detailCols.map((c) => (
                    <div key={c.key} className="min-w-0">
                      <dt className="text-[11px] font-medium uppercase tracking-wide text-ink/40">{c.header}</dt>
                      <dd className="mt-0.5 break-words text-sm text-ink/80">{c.render(row)}</dd>
                    </div>
                  ))}
                </dl>
              )}
            </li>
          ))}
      </ul>

      <div className="hidden overflow-x-auto sm:block">
        <table className="w-full min-w-[640px] text-sm">
          <thead>
            <tr className="border-b border-shade/[0.06] text-left">
              {columns.map((col) => (
                <th
                  key={col.key}
                  scope="col"
                  className={cn(
                    'whitespace-nowrap px-4 py-3 text-xs font-semibold uppercase tracking-wide text-ink/40',
                    col.className,
                  )}
                >
                  {col.sortable ? (
                    <button
                      onClick={() => onSortChange?.(col.key)}
                      className="inline-flex items-center gap-1 hover:text-ink/70"
                    >
                      {col.header}
                      {sortBy === col.key ? (
                        sortOrder === 'asc' ? (
                          <ArrowUp className="h-3 w-3" />
                        ) : (
                          <ArrowDown className="h-3 w-3" />
                        )
                      ) : (
                        <ArrowUpDown className="h-3 w-3 opacity-30" />
                      )}
                    </button>
                  ) : (
                    col.header
                  )}
                </th>
              ))}
            </tr>
          </thead>
          <tbody className="divide-y divide-shade/[0.06]" aria-busy={isLoading || undefined}>
            {isLoading && <tr className="sr-only"><td>Loading results…</td></tr>}
            {isLoading &&
              Array.from({ length: 6 }).map((_, r) => (
                <tr key={r}>
                  {columns.map((col) => (
                    <td key={col.key} className="px-5 py-3.5">
                      <Skeleton className="h-4 w-full max-w-40" />
                    </td>
                  ))}
                </tr>
              ))}

            {!isLoading &&
              data.map((row) => (
                <tr
                  key={getRowKey(row)}
                  onClick={() => onRowClick?.(row)}
                  className={cn('transition-colors', onRowClick && 'cursor-pointer hover:bg-brand-50/50')}
                >
                  {columns.map((col) => (
                    <td
                      key={col.key}
                      className={cn(
                        'px-4 py-3.5 align-middle text-ink/80',
                        col.className,
                      )}
                    >
                      {col.render(row)}
                    </td>
                  ))}
                </tr>
              ))}
          </tbody>
        </table>
      </div>

      {isEmpty && <EmptyState title={emptyTitle} description={emptyDescription} action={emptyAction} />}

      {pagination && pagination.totalPages > 1 && (
        <div className="flex items-center justify-between border-t border-shade/[0.06] px-5 py-3">
          <p className="text-xs text-ink/45">
            Page {pagination.page} of {pagination.totalPages} &middot; {pagination.total} total
          </p>
          <div className="flex gap-1">
            <button
              disabled={pagination.page <= 1}
              onClick={() => onPageChange?.(pagination.page - 1)}
              className="flex h-8 w-8 items-center justify-center rounded-lg border border-shade/10 text-ink/60 transition-colors hover:bg-shade/[0.03] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-300 disabled:cursor-not-allowed disabled:opacity-40"
              aria-label="Previous page"
            >
              <ChevronLeft className="h-4 w-4" />
            </button>
            <button
              disabled={pagination.page >= pagination.totalPages}
              onClick={() => onPageChange?.(pagination.page + 1)}
              className="flex h-8 w-8 items-center justify-center rounded-lg border border-shade/10 text-ink/60 transition-colors hover:bg-shade/[0.03] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-300 disabled:cursor-not-allowed disabled:opacity-40"
              aria-label="Next page"
            >
              <ChevronRight className="h-4 w-4" />
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
