import { Search } from 'lucide-react';
import type { ReactNode } from 'react';
import { Input } from './Input';

export function Toolbar({
  search,
  onSearchChange,
  searchPlaceholder = 'Search...',
  filters,
  actions,
}: {
  search?: string;
  onSearchChange?: (value: string) => void;
  searchPlaceholder?: string;
  filters?: ReactNode;
  actions?: ReactNode;
}) {
  return (
    <div className="flex flex-wrap items-center gap-x-3 gap-y-3 border-b border-shade/[0.06] p-4">
      <div className="flex min-w-0 flex-1 basis-full flex-wrap items-center gap-3 lg:basis-0">
        {onSearchChange && (
          <div className="relative w-full shrink-0 sm:w-80">
            <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-ink/35" aria-hidden />
            <Input
              type="search"
              aria-label={searchPlaceholder}
              value={search}
              onChange={(e) => onSearchChange(e.target.value)}
              placeholder={searchPlaceholder}
              className="pl-9"
            />
          </div>
        )}
        {filters && (
          <div className="grid w-full grid-cols-2 gap-2 sm:flex sm:w-auto sm:flex-wrap sm:items-center sm:[&>*]:w-40 [&_select]:w-full">
            {filters}
          </div>
        )}
      </div>
      {actions && (
        <div className="flex w-full shrink-0 flex-wrap items-center gap-2 max-sm:[&>*]:flex-1 sm:w-auto lg:ml-auto">{actions}</div>
      )}
    </div>
  );
}
