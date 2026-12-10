'use client';

import { Suspense, useEffect, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import Link from 'next/link';
import { usePathname, useSearchParams } from 'next/navigation';
import { ChevronDown, ChevronLeft, ChevronRight, ExternalLink, X } from 'lucide-react';
import { BrandMark } from '@/components/ui/BrandMark';
import { NAV_ITEMS, type NavItem } from '@/constants/navigation';
import { usePermission } from '@/hooks/usePermission';
import { cn } from '@/utils/cn';

function isVisible(item: NavItem, can: (p: NavItem['permission']) => boolean): boolean {
  if (item.permission && !can(item.permission)) return false;
  if (item.anyPermission && !item.anyPermission.some((p) => can(p))) return false;
  return true;
}

interface Leaf {
  /** Full href as declared in NAV_ITEMS, query string included where present. */
  full: string;
  /** Same href with any query string stripped. */
  base: string;
}

function collectLeaves(items: NavItem[]): Leaf[] {
  const leaves: Leaf[] = [];
  const walk = (list: NavItem[]) => {
    for (const item of list) {
      if (item.children?.length) walk(item.children);
      else if (item.to && !item.external) leaves.push({ full: item.to, base: item.to.split('?')[0] });
    }
  };
  walk(items);
  return leaves;
}

/**
 * Picks exactly one nav item's href as "active" for the current URL, instead of letting
 * every item whose href happens to prefix- or base-match light up together (e.g. "All
 * Students" matching "/students/new" too, or "All Enquiries"/"New"/"Converted" all
 * matching "/enquiries" regardless of the ?status= filter actually applied).
 *
 * 1. An exact full match (path + query) wins outright.
 * 2. Otherwise, among items sharing the current path, a query-less "default" entry wins
 *    (e.g. "All Enquiries" when the current status filter has no dedicated shortcut).
 * 3. Otherwise, the longest matching path prefix wins (e.g. a student's profile page
 *    keeps "All Students" highlighted).
 */
function findActiveHref(pathname: string, queryString: string, leaves: Leaf[]): string | null {
  const current = pathname + (queryString ? `?${queryString}` : '');

  const exact = leaves.find((l) => l.full === current);
  if (exact) return exact.full;

  const sameBase = leaves.filter((l) => l.base === pathname);
  const bare = sameBase.find((l) => !l.full.includes('?'));
  if (bare) return bare.full;

  let best: string | null = null;
  for (const { base } of leaves) {
    if (base === '/dashboard') continue;
    if (pathname.startsWith(`${base}/`) && (!best || base.length > best.length)) {
      best = base;
    }
  }
  return best;
}

const FOCUS_RING = 'focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-400';

/**
 * Icon-only rail: a group (Students, Enquiries...) can't expand inline, so it opens a small
 * flyout next to the icon. Rendered in a portal because the nav scrolls (overflow clips children).
 */
function RailGroup({
  item,
  children: kids,
  isChildActive,
  activeHref,
}: {
  item: NavItem;
  children: NavItem[];
  isChildActive: boolean;
  activeHref: string | null;
}) {
  const [pos, setPos] = useState<{ top: number; left: number } | null>(null);
  const buttonRef = useRef<HTMLButtonElement>(null);
  const panelRef = useRef<HTMLDivElement>(null);
  const pathname = usePathname();
  const [lastPath, setLastPath] = useState(pathname);
  if (lastPath !== pathname) {
    setLastPath(pathname);
    setPos(null);
  }

  useEffect(() => {
    if (!pos) return;
    const onKey = (e: KeyboardEvent) => e.key === 'Escape' && setPos(null);
    const onDown = (e: MouseEvent) => {
      const t = e.target as Node;
      if (!panelRef.current?.contains(t) && !buttonRef.current?.contains(t)) setPos(null);
    };
    document.addEventListener('keydown', onKey);
    document.addEventListener('mousedown', onDown);
    return () => {
      document.removeEventListener('keydown', onKey);
      document.removeEventListener('mousedown', onDown);
    };
  }, [pos]);

  const toggle = () => {
    if (pos) return setPos(null);
    const r = buttonRef.current?.getBoundingClientRect();
    if (r) setPos({ top: r.top, left: r.right + 8 });
  };

  return (
    <>
      <button
        ref={buttonRef}
        type="button"
        onClick={toggle}
        aria-haspopup="menu"
        aria-expanded={!!pos}
        aria-label={item.label}
        title={item.label}
        className={cn(
          'mx-auto flex h-10 w-10 items-center justify-center rounded-lg transition-colors',
          FOCUS_RING,
          isChildActive || pos ? 'bg-shade/10 text-ink' : 'text-ink/70 hover:bg-shade/[0.06] hover:text-ink',
        )}
      >
        {item.icon && <item.icon className="h-[18px] w-[18px]" strokeWidth={1.75} />}
      </button>
      {pos &&
        createPortal(
          <div
            ref={panelRef}
            role="menu"
            aria-label={item.label}
            style={{ top: pos.top, left: pos.left }}
            className="fixed z-50 w-52 rounded-xl border border-shade/[0.08] bg-surface p-1.5 shadow-lift"
          >
            <p className="px-3 pb-1 pt-1.5 text-[11px] font-semibold uppercase tracking-wider text-ink/40">
              {item.label}
            </p>
            {kids.map((child) => (
              <SidebarLink key={child.label} item={child} activeHref={activeHref} />
            ))}
          </div>,
          document.body,
        )}
    </>
  );
}

function SidebarLink({
  item,
  activeHref,
  rail = false,
}: {
  item: NavItem;
  activeHref: string | null;
  /** Icon-only presentation (top-level items only; flyout children render normally). */
  rail?: boolean;
}) {
  const hasChildren = !!item.children?.length;
  const { can } = usePermission();
  const visibleChildren = item.children?.filter((c) => isVisible(c, (p) => !!p && can(p)));
  const childHrefs = visibleChildren?.map((c) => c.to?.split('?')[0]).filter(Boolean) ?? [];
  const isChildActive = !!activeHref && childHrefs.includes(activeHref.split('?')[0]);
  const [open, setOpen] = useState(!!isChildActive);

  if (hasChildren) {
    if (!visibleChildren?.length) return null;
    if (rail) {
      return (
        <RailGroup item={item} isChildActive={isChildActive} activeHref={activeHref}>
          {visibleChildren}
        </RailGroup>
      );
    }
    const panelId = `nav-group-${item.label.toLowerCase().replace(/\s+/g, '-')}`;
    return (
      <div>
        <button
          onClick={() => setOpen((o) => !o)}
          aria-expanded={open}
          aria-controls={panelId}
          className={cn(
            'flex w-full items-center justify-between rounded-lg px-3 py-2 text-sm font-medium transition-colors',
            FOCUS_RING,
            isChildActive ? 'bg-shade/10 text-ink' : 'text-ink/70 hover:bg-shade/[0.06] hover:text-ink',
          )}
        >
          <span className="flex items-center gap-2.5">
            {item.icon && <item.icon className="h-4 w-4" strokeWidth={1.75} />}
            {item.label}
          </span>
          <ChevronDown className={cn('h-4 w-4 transition-transform duration-200', open && 'rotate-180')} aria-hidden />
        </button>
        {open && (
          <div id={panelId} className="ml-4 mt-0.5 flex flex-col gap-0.5 border-l border-shade/10 pl-3">
            {visibleChildren.map((child) => (
              <SidebarLink key={child.label} item={child} activeHref={activeHref} />
            ))}
          </div>
        )}
      </div>
    );
  }

  const isActive = !!activeHref && activeHref === item.to;
  const activeClasses = 'bg-brand-600 text-white shadow-soft ring-1 ring-shade/10';
  const idleClasses = 'text-ink/70 hover:bg-shade/[0.06] hover:text-ink';

  if (item.external) {
    const ext = rail
      ? 'mx-auto flex h-10 w-10 items-center justify-center rounded-lg transition-colors'
      : 'flex items-center gap-2.5 rounded-lg px-3 py-2 text-sm font-medium transition-colors';
    return (
      <a
        href={item.to}
        target="_blank"
        rel="noopener noreferrer"
        aria-label={item.label}
        title={item.label}
        className={cn(ext, FOCUS_RING, idleClasses)}
      >
        {item.icon && <item.icon className={rail ? 'h-[18px] w-[18px]' : 'h-4 w-4'} strokeWidth={1.75} />}
        {!rail && item.label}
        {!rail && <ExternalLink className="ml-auto h-3.5 w-3.5 opacity-50" aria-hidden />}
      </a>
    );
  }

  if (rail) {
    return (
      <Link
        href={item.to || '#'}
        aria-current={isActive ? 'page' : undefined}
        aria-label={item.label}
        title={item.label}
        className={cn(
          'mx-auto flex h-10 w-10 items-center justify-center rounded-lg transition-colors',
          FOCUS_RING,
          isActive ? activeClasses : idleClasses,
        )}
      >
        {item.icon && <item.icon className="h-[18px] w-[18px]" strokeWidth={1.75} />}
      </Link>
    );
  }

  return (
    <Link
      href={item.to || '#'}
      aria-current={isActive ? 'page' : undefined}
      className={cn(
        'flex items-center gap-2.5 rounded-lg px-3 py-2 text-sm font-medium transition-colors',
        FOCUS_RING,
        // Keep labels aligned with icon-bearing siblings (icon 16px + gap 10px).
        !item.icon && 'pl-[38px]',
        isActive ? activeClasses : idleClasses,
      )}
    >
      {item.icon && <item.icon className="h-4 w-4" strokeWidth={1.75} />}
      {item.label}
    </Link>
  );
}

function SidebarNav({
  visibleItems,
  activeHref,
  rail,
}: {
  visibleItems: NavItem[];
  activeHref: string | null;
  rail: boolean;
}) {
  return (
    <nav
      aria-label="Primary"
      className={cn('scrollbar-none flex-1 space-y-0.5 overflow-y-auto py-2', rail ? 'px-2' : 'px-3')}
    >
      {visibleItems.map((item) => (
        <SidebarLink key={item.label} item={item} activeHref={activeHref} rail={rail} />
      ))}
    </nav>
  );
}

/** Reads the query string - isolated behind Suspense so it never blocks the rest of the
 *  (always-rendered) nav chrome from appearing instantly. */
function SidebarNavWithQuery({ visibleItems, rail }: { visibleItems: NavItem[]; rail: boolean }) {
  const pathname = usePathname();
  const searchParams = useSearchParams();
  const leaves = collectLeaves(visibleItems);
  const activeHref = findActiveHref(pathname, searchParams.toString(), leaves);
  return <SidebarNav visibleItems={visibleItems} activeHref={activeHref} rail={rail} />;
}

export function SidebarContent({ rail = false }: { rail?: boolean }) {
  const { can } = usePermission();
  const pathname = usePathname();
  const visibleItems = NAV_ITEMS.filter((item) => isVisible(item, (p) => !!p && can(p)));
  // Fallback (no query awareness) so the nav never flashes blank while the
  // query-string-aware version resolves.
  const fallbackActiveHref = findActiveHref(pathname, '', collectLeaves(visibleItems));

  return (
    <div className="flex h-full flex-col bg-sidebar">
      <div
        className={cn(
          'flex h-16 shrink-0 items-center border-b border-shade/10',
          rail ? 'justify-center' : 'gap-2 px-4',
        )}
      >
        <BrandMark size={rail ? 36 : 32} />
        {!rail && (
          <span className="truncate font-display text-sm font-semibold tracking-tight text-ink">Admin Dashboard</span>
        )}
      </div>

      <Suspense fallback={<SidebarNav visibleItems={visibleItems} activeHref={fallbackActiveHref} rail={rail} />}>
        <SidebarNavWithQuery visibleItems={visibleItems} rail={rail} />
      </Suspense>

    </div>
  );
}

export function Sidebar({ collapsed = false, onToggle }: { collapsed?: boolean; onToggle?: () => void }) {
  return (
    <aside
      className={cn(
        'sticky top-0 z-40 hidden h-screen shrink-0 border-r border-shade/5 lg:block',
        collapsed ? 'w-[68px]' : 'w-56',
      )}
    >
      <SidebarContent rail={collapsed} />
      {onToggle && (
        // Sits on the sidebar's right edge, level with the top bar.
        <button
          type="button"
          onClick={onToggle}
          aria-label={collapsed ? 'Expand sidebar' : 'Collapse sidebar'}
          title={collapsed ? 'Expand sidebar' : 'Collapse sidebar'}
          className={cn(
            'absolute -right-3 top-[26px] flex h-6 w-6 items-center justify-center rounded-full border border-shade/15 bg-surface text-ink/55 shadow-soft transition-colors hover:bg-brand-600 hover:text-white',
            FOCUS_RING,
          )}
        >
          {collapsed ? <ChevronRight className="h-3.5 w-3.5" /> : <ChevronLeft className="h-3.5 w-3.5" />}
        </button>
      )}
    </aside>
  );
}

export function MobileSidebar({ open, onClose }: { open: boolean; onClose: () => void }) {
  if (!open) return null;
  return (
    <div className="fixed inset-0 z-50 lg:hidden">
      <div className="absolute inset-0 bg-navy/50" onClick={onClose} />
      <div className="relative flex h-full w-72 flex-col">
        <button
          onClick={onClose}
          className="absolute right-3 top-4 z-10 rounded-lg p-1.5 text-ink/60 hover:bg-shade/10"
          aria-label="Close menu"
        >
          <X className="h-5 w-5" />
        </button>
        <SidebarContent />
      </div>
    </div>
  );
}
