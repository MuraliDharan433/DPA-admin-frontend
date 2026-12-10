'use client';

import { useState } from 'react';
import { format } from 'date-fns';
import { Download } from 'lucide-react';
import { Button } from './Button';
import { getErrorMessage } from '@/api/client';
import { toast } from '@/store/toast.store';
import { downloadCsv, toCsv, type CsvColumn } from '@/utils/exportCsv';
import type { PaginatedResponse } from '@/types/common.types';

/** The API allows at most 100 rows per request. */
const PAGE_SIZE = 100;
/** Safety cap so a huge table can't lock up the browser. */
const MAX_ROWS = 5000;

interface ExportButtonProps<T> {
  /** Base file name, e.g. "students". A date stamp and .csv are added. */
  filename: string;
  /** Fetch one page using the filters currently applied on screen. */
  fetchPage: (page: number, limit: number) => Promise<PaginatedResponse<T>>;
  columns: CsvColumn<T>[];
  /** Used for the disabled state/tooltip: total rows matching the current filters, if known. */
  total?: number;
}

export function ExportButton<T>({ filename, fetchPage, columns, total }: ExportButtonProps<T>) {
  const [busy, setBusy] = useState(false);

  const run = async () => {
    setBusy(true);
    try {
      const rows: T[] = [];
      let page = 1;
      let totalPages = 1;
      do {
        const res = await fetchPage(page, PAGE_SIZE);
        rows.push(...res.data);
        totalPages = res.pagination.totalPages;
        page += 1;
      } while (page <= totalPages && rows.length < MAX_ROWS);

      if (rows.length === 0) {
        toast.error('Nothing to export', 'No rows match the current filters.');
        return;
      }

      const capped = rows.length >= MAX_ROWS && page <= totalPages;
      const exported = capped ? rows.slice(0, MAX_ROWS) : rows;
      downloadCsv(`${filename}-${format(new Date(), 'yyyy-MM-dd')}.csv`, toCsv(exported, columns));
      toast.success(
        'Export ready',
        capped
          ? `First ${MAX_ROWS.toLocaleString()} rows exported. Narrow your filters to get the rest.`
          : `${exported.length.toLocaleString()} row${exported.length === 1 ? '' : 's'} exported.`,
      );
    } catch (err) {
      toast.error('Could not export', getErrorMessage(err));
    } finally {
      setBusy(false);
    }
  };

  return (
    <Button
      variant="outline"
      onClick={run}
      isLoading={busy}
      disabled={total === 0}
      title={total === 0 ? 'No rows to export' : 'Download the current results as a CSV file (opens in Excel)'}
    >
      {!busy && <Download className="h-4 w-4" />} Export
    </Button>
  );
}
