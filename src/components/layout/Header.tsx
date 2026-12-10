'use client';

import { useEffect, useState } from 'react';
import { usePathname, useRouter } from 'next/navigation';
import { getPageTrail } from '@/constants/navigation';
import { useMutation, useQueryClient } from '@tanstack/react-query';
import { Menu, LogOut, User as UserIcon, KeyRound, Search } from 'lucide-react';
import { CommandPalette } from '@/components/layout/CommandPalette';
import { useAuthStore } from '@/store/auth.store';
import { authApi } from '@/api/auth.api';
import { NotificationBell } from '@/components/layout/NotificationBell';
import { ThemeToggle } from '@/components/layout/ThemeToggle';
import { toast } from '@/store/toast.store';
import { cn } from '@/utils/cn';

export function Header({ onMenuClick }: { onMenuClick: () => void }) {
  const user = useAuthStore((s) => s.user);
  const clearSession = useAuthStore((s) => s.clearSession);
  const router = useRouter();
  const queryClient = useQueryClient();
  const [menuOpen, setMenuOpen] = useState(false);
  const [paletteOpen, setPaletteOpen] = useState(false);
  const pathname = usePathname();
  const trail = getPageTrail(pathname);

  const logoutMutation = useMutation({
    mutationFn: authApi.logout,
    onSettled: () => {
      clearSession();
      queryClient.clear();
      toast.success('Logged out');
      router.replace('/login');
    },
  });

  useEffect(() => {
    if (!menuOpen) return;
    const onKey = (e: KeyboardEvent) => e.key === 'Escape' && setMenuOpen(false);
    document.addEventListener('keydown', onKey);
    return () => document.removeEventListener('keydown', onKey);
  }, [menuOpen]);

  const fullName = user ? `${user.firstName} ${user.lastName}`.trim() : '';
  const initials = user
    ? `${user.firstName?.[0] ?? ''}${user.lastName?.[0] ?? ''}`.toUpperCase() || user.email[0]?.toUpperCase() || 'U'
    : 'U';

  return (
    <header className="sticky top-0 z-30 flex h-16 items-center justify-between gap-3 border-b border-shade/[0.06] bg-surface/80 px-4 backdrop-blur sm:px-6">
      <button
        onClick={onMenuClick}
        className="rounded-lg p-2 text-ink/60 transition-colors hover:bg-shade/[0.06] hover:text-ink lg:hidden"
        aria-label="Open menu"
      >
        <Menu className="h-5 w-5" />
      </button>

      <CommandPalette open={paletteOpen} onOpenChange={setPaletteOpen} />

      <nav aria-label="Breadcrumb" className="min-w-0 flex-1 truncate text-sm">
        {trail.map((part, i) => (
          <span key={`${part}-${i}`}>
            {i > 0 && <span className="mx-1.5 text-ink/25">/</span>}
            <span className={i === trail.length - 1 ? 'font-display font-semibold text-ink' : 'text-ink/45'}>
              {part}
            </span>
          </span>
        ))}
      </nav>

      <div className="flex shrink-0 items-center gap-2">
        <button
          type="button"
          onClick={() => setPaletteOpen(true)}
          aria-label="Search (Ctrl+K)"
          className="hidden h-9 w-60 items-center gap-2 rounded-lg border border-shade/10 bg-surface px-3 text-sm text-ink/45 transition-colors hover:border-shade/20 hover:text-ink/70 md:flex"
        >
          <Search className="h-4 w-4" aria-hidden />
          <span className="flex-1 text-left">Search…</span>
          <kbd className="rounded border border-shade/10 px-1.5 py-0.5 text-[10px]">Ctrl K</kbd>
        </button>
        <button
          type="button"
          onClick={() => setPaletteOpen(true)}
          aria-label="Search"
          className="rounded-lg p-2 text-ink/60 transition-colors hover:bg-shade/[0.06] hover:text-ink md:hidden"
        >
          <Search className="h-5 w-5" />
        </button>
        <ThemeToggle />
        <NotificationBell />

        <div className="relative">
          <button
            onClick={() => setMenuOpen((o) => !o)}
            aria-haspopup="menu"
            aria-expanded={menuOpen}
            aria-label={`Account menu for ${fullName || user?.email || 'user'}`}
            title={fullName || user?.email}
            className={cn(
              'flex h-9 w-9 items-center justify-center rounded-full bg-brand-600 text-sm font-semibold text-white transition-shadow hover:shadow-soft focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-400 focus-visible:ring-offset-2 focus-visible:ring-offset-surface',
              menuOpen && 'ring-2 ring-brand-300 ring-offset-2 ring-offset-surface',
            )}
          >
            {initials}
          </button>

          {menuOpen && (
            <>
              <div className="fixed inset-0 z-10" onClick={() => setMenuOpen(false)} />
              <div
                role="menu"
                aria-label="Account menu"
                className="absolute right-0 z-20 mt-2 w-64 rounded-xl border border-shade/[0.06] bg-surface p-1.5 shadow-lift"
              >
                <div className="mb-1 flex items-center gap-3 rounded-lg bg-brand-50 px-3 py-3">
                  <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-brand-600 text-base font-semibold text-white">
                    {initials}
                  </div>
                  <div className="min-w-0">
                    <p className="truncate text-sm font-semibold text-ink">{fullName || 'Your account'}</p>
                    <p className="truncate text-xs text-ink/55">{user?.email}</p>
                    {user?.roleName && (
                      <span className="mt-1 inline-block rounded-full bg-surface px-2 py-0.5 text-[10px] font-semibold uppercase tracking-wide text-brand-700 ring-1 ring-brand-200">
                        {user.roleName}
                      </span>
                    )}
                  </div>
                </div>
                <button
                  role="menuitem"
                  onClick={() => {
                    setMenuOpen(false);
                    router.push('/settings/profile');
                  }}
                  className="flex w-full items-center gap-2 rounded-lg px-3 py-2 text-left text-sm text-ink/70 transition-colors hover:bg-shade/[0.04]"
                >
                  <UserIcon className="h-4 w-4" /> My Profile
                </button>
                <button
                  role="menuitem"
                  onClick={() => {
                    setMenuOpen(false);
                    router.push('/settings/change-password');
                  }}
                  className="flex w-full items-center gap-2 rounded-lg px-3 py-2 text-left text-sm text-ink/70 transition-colors hover:bg-shade/[0.04]"
                >
                  <KeyRound className="h-4 w-4" /> Change Password
                </button>
                <div className="my-1 border-t border-shade/[0.06]" />
                <button
                  role="menuitem"
                  onClick={() => logoutMutation.mutate()}
                  className="flex w-full items-center gap-2 rounded-lg px-3 py-2 text-left text-sm text-red-600 transition-colors hover:bg-red-50"
                >
                  <LogOut className="h-4 w-4" /> Log Out
                </button>
              </div>
            </>
          )}
        </div>
      </div>
    </header>
  );
}
