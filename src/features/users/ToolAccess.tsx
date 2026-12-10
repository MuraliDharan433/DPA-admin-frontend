'use client';

import { Wrench } from 'lucide-react';
import { PERMISSION_GROUPS, type PermissionKey } from '@/constants/permissions';
import { cn } from '@/utils/cn';

/**
 * "DPA Tools" access: one switch per tool of the DPA Tools app (opened from the sidebar). The Owner decides here
 * which tools each person may use; the tools app reads these permissions when the person signs in.
 */
export function ToolAccess({
  checked,
  onToggle,
}: {
  checked: (key: PermissionKey) => boolean;
  onToggle: (key: PermissionKey) => void;
}) {
  const actions = PERMISSION_GROUPS.tools.actions;
  const allOn = actions.every((a) => checked(a.key));
  const setAll = (on: boolean) => actions.forEach((a) => checked(a.key) !== on && onToggle(a.key));

  return (
    <div className="rounded-xl border border-shade/[0.06]">
      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-shade/[0.06] bg-brand-50 px-4 py-3">
        <div className="flex items-center gap-2">
          <Wrench className="h-4 w-4 text-brand-700" />
          <div>
            <p className="text-sm font-semibold text-ink">DPA Tools access</p>
            <p className="text-xs text-ink/55">Choose which tools of the DPA Tools app this person can open.</p>
          </div>
        </div>
        <button
          type="button"
          onClick={() => setAll(!allOn)}
          className="rounded-lg border border-brand-200 bg-surface px-3 py-1.5 text-xs font-medium text-brand-700 hover:bg-brand-50"
        >
          {allOn ? 'Remove all' : 'Allow all'}
        </button>
      </div>
      <ul className="grid gap-px bg-shade/[0.06] sm:grid-cols-2">
        {actions.map((a) => {
          const on = checked(a.key);
          return (
            <li key={a.key} className="bg-surface">
              <button
                type="button"
                role="switch"
                aria-checked={on}
                onClick={() => onToggle(a.key)}
                className="flex w-full items-center justify-between gap-3 px-4 py-2.5 text-left text-sm text-ink/80 hover:bg-shade/[0.03]"
              >
                {a.label}
                <span className={cn('relative h-5 w-9 shrink-0 rounded-full transition-colors', on ? 'bg-brand-600' : 'bg-shade/20')}>
                  <span className={cn('absolute top-0.5 h-4 w-4 rounded-full bg-white shadow transition-all', on ? 'left-[18px]' : 'left-0.5')} />
                </span>
              </button>
            </li>
          );
        })}
      </ul>
    </div>
  );
}
