'use client';

import { useEffect, useMemo, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import { useRouter } from 'next/navigation';
import { useQuery } from '@tanstack/react-query';
import { CornerDownLeft, GraduationCap, Inbox, Loader2, Plus, Search, type LucideIcon } from 'lucide-react';
import { NAV_ITEMS, type NavItem } from '@/constants/navigation';
import { PERMISSIONS, type PermissionKey } from '@/constants/permissions';
import { usePermission } from '@/hooks/usePermission';
import { useDebouncedValue } from '@/hooks/useDebouncedValue';
import { studentsApi } from '@/api/students.api';
import { enquiriesApi } from '@/api/enquiries.api';
import { cn } from '@/utils/cn';

interface Entry {
  id: string;
  label: string;
  hint?: string;
  group: string;
  icon: LucideIcon;
  href: string;
}

/** Flattens the sidebar tree into searchable "go to" entries, honouring parent permissions. */
function collectPages(items: NavItem[], can: (p: PermissionKey) => boolean, parent?: NavItem): Entry[] {
  const out: Entry[] = [];
  for (const item of items) {
    if (item.permission && !can(item.permission)) continue;
    if (item.external) continue; // links to another app: not a page of this dashboard
    if (item.children?.length) {
      out.push(...collectPages(item.children, can, item));
    } else if (item.to) {
      out.push({
        id: `page:${item.to}`,
        label: item.label,
        hint: parent?.label,
        group: 'Go to',
        icon: item.icon ?? parent?.icon ?? Search,
        href: item.to,
      });
    }
  }
  return out;
}

function PaletteDialog({ onClose }: { onClose: () => void }) {
  const router = useRouter();
  const { can } = usePermission();
  const [query, setQuery] = useState('');
  const [active, setActive] = useState(0);
  const listRef = useRef<HTMLDivElement>(null);
  const debounced = useDebouncedValue(query.trim(), 250);
  const searching = debounced.length >= 2;

  const { data: students, isFetching: loadingStudents } = useQuery({
    queryKey: ['palette', 'students', debounced],
    queryFn: () => studentsApi.list({ page: 1, limit: 5, search: debounced }),
    enabled: searching && can(PERMISSIONS.STUDENTS_VIEW),
  });
  const { data: enquiries, isFetching: loadingEnquiries } = useQuery({
    queryKey: ['palette', 'enquiries', debounced],
    queryFn: () => enquiriesApi.list({ page: 1, limit: 5, search: debounced }),
    enabled: searching && can(PERMISSIONS.ENQUIRIES_VIEW),
  });

  const entries = useMemo<Entry[]>(() => {
    const q = query.trim().toLowerCase();
    const actions: Entry[] = [];
    if (can(PERMISSIONS.STUDENTS_CREATE)) {
      actions.push({ id: 'act:student', label: 'Add student', group: 'Quick actions', icon: Plus, href: '/students/new' });
    }
    const pages = collectPages(NAV_ITEMS, can);
    const match = (e: Entry) => !q || `${e.label} ${e.hint ?? ''}`.toLowerCase().includes(q);

    const result: Entry[] = [...actions.filter(match), ...pages.filter(match)];

    if (searching) {
      for (const s of students?.data ?? []) {
        result.push({
          id: `student:${s._id}`,
          label: `${s.firstName} ${s.lastName}`.trim(),
          hint: s.studentId,
          group: 'Students',
          icon: GraduationCap,
          href: `/students/${s._id}`,
        });
      }
      for (const e of enquiries?.data ?? []) {
        result.push({
          id: `enquiry:${e._id}`,
          label: e.name,
          hint: e.mobile,
          group: 'Enquiries',
          icon: Inbox,
          href: `/enquiries/${e._id}`,
        });
      }
    }
    return result;
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [query, searching, students, enquiries]);

  const activeIndex = Math.min(active, Math.max(entries.length - 1, 0));

  useEffect(() => {
    listRef.current
      ?.querySelector<HTMLElement>(`[data-index="${activeIndex}"]`)
      ?.scrollIntoView({ block: 'nearest' });
  }, [activeIndex]);

  const go = (entry: Entry | undefined) => {
    if (!entry) return;
    onClose();
    router.push(entry.href);
  };

  const onKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'ArrowDown') {
      e.preventDefault();
      setActive(Math.min(activeIndex + 1, entries.length - 1));
    } else if (e.key === 'ArrowUp') {
      e.preventDefault();
      setActive(Math.max(activeIndex - 1, 0));
    } else if (e.key === 'Enter') {
      e.preventDefault();
      go(entries[activeIndex]);
    } else if (e.key === 'Escape') {
      onClose();
    }
  };

  const loading = searching && (loadingStudents || loadingEnquiries);
  let lastGroup = '';

  return (
    <div className="fixed inset-0 z-[60] flex items-start justify-center px-4 pt-[12vh]" onKeyDown={onKeyDown}>
      <div className="absolute inset-0 bg-navy/40 backdrop-blur-[2px]" onClick={onClose} aria-hidden />
      <div
        role="dialog"
        aria-modal="true"
        aria-label="Search and navigate"
        className="relative w-full max-w-xl overflow-hidden rounded-2xl border border-shade/[0.08] bg-surface shadow-lift"
      >
        <div className="flex items-center gap-3 border-b border-shade/[0.06] px-4">
          <Search className="h-4 w-4 shrink-0 text-ink/40" aria-hidden />
          <input
            autoFocus
            value={query}
            onChange={(e) => {
              setQuery(e.target.value);
              setActive(0);
            }}
            placeholder="Search students, enquiries, or jump to a page…"
            aria-label="Search"
            className="h-12 w-full bg-transparent text-sm text-ink outline-none placeholder:text-ink/35"
          />
          {loading && <Loader2 className="h-4 w-4 shrink-0 animate-spin text-ink/40" aria-label="Searching" />}
          <kbd className="hidden shrink-0 rounded border border-shade/10 px-1.5 py-0.5 text-[10px] text-ink/40 sm:block">
            Esc
          </kbd>
        </div>

        <div ref={listRef} role="listbox" className="max-h-[50vh] overflow-y-auto p-2">
          {entries.length === 0 ? (
            <p className="px-3 py-8 text-center text-sm text-ink/45">
              {loading ? 'Searching…' : `No results for “${query.trim()}”`}
            </p>
          ) : (
            entries.map((entry, i) => {
              const showGroup = entry.group !== lastGroup;
              lastGroup = entry.group;
              const Icon = entry.icon;
              const isActive = i === activeIndex;
              return (
                <div key={entry.id}>
                  {showGroup && (
                    <p className="px-3 pb-1 pt-2 text-[11px] font-semibold uppercase tracking-wider text-ink/35">
                      {entry.group}
                    </p>
                  )}
                  <button
                    type="button"
                    role="option"
                    aria-selected={isActive}
                    data-index={i}
                    onMouseMove={() => setActive(i)}
                    onClick={() => go(entry)}
                    className={cn(
                      'flex w-full items-center gap-3 rounded-lg px-3 py-2 text-left text-sm transition-colors',
                      isActive ? 'bg-brand-50 text-ink' : 'text-ink/75',
                    )}
                  >
                    <Icon className="h-4 w-4 shrink-0 text-ink/45" strokeWidth={1.75} aria-hidden />
                    <span className="min-w-0 flex-1 truncate font-medium">{entry.label}</span>
                    {entry.hint && <span className="shrink-0 text-xs text-ink/40">{entry.hint}</span>}
                    {isActive && <CornerDownLeft className="h-3.5 w-3.5 shrink-0 text-ink/35" aria-hidden />}
                  </button>
                </div>
              );
            })
          )}
        </div>

        <div className="hidden items-center gap-4 border-t border-shade/[0.06] px-4 py-2 text-[11px] text-ink/40 sm:flex">
          <span>↑↓ to navigate</span>
          <span>↵ to open</span>
          <span>Type 2+ letters to search people</span>
        </div>
      </div>
    </div>
  );
}

/** Global Ctrl/Cmd+K search & navigation. Mount once; control `open` from the header button. */
export function CommandPalette({ open, onOpenChange }: { open: boolean; onOpenChange: (open: boolean) => void }) {
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        onOpenChange(!open);
      }
    };
    document.addEventListener('keydown', onKey);
    return () => document.removeEventListener('keydown', onKey);
  }, [open, onOpenChange]);

  useEffect(() => {
    if (!open) return;
    const prev = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    return () => {
      document.body.style.overflow = prev;
    };
  }, [open]);

  if (!open) return null;
  // Portal: the sticky header's backdrop-blur would otherwise trap `position: fixed` inside it.
  return createPortal(<PaletteDialog onClose={() => onOpenChange(false)} />, document.body);
}
