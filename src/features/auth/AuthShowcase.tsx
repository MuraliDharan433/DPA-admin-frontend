import { Award, CalendarClock, CheckCircle2, TrendingUp } from 'lucide-react';
import { BrandMark } from '@/components/ui/BrandMark';

/**
 * Decorative illustration for the login screen: a small "product preview" built from
 * floating glass cards (placement rate, a placed student, today's follow-ups).
 * Purely visual - the figures are illustrative, so it is hidden from assistive tech.
 */
export function AuthShowcase() {
  const bars = [38, 52, 44, 66, 58, 78, 92];

  return (
    <div aria-hidden className="relative mx-auto h-[390px] w-full max-w-[460px]">
      {/* soft glow behind the cards */}
      <div className="absolute left-1/2 top-1/2 h-72 w-72 -translate-x-1/2 -translate-y-1/2 rounded-full bg-brand-500/30 blur-3xl" />

      {/* floating cap badge */}
      <div className="auth-float absolute right-0 top-[-6px]" style={{ animationDelay: '-2s' }}>
        <div className="rounded-full p-1 shadow-lift ring-1 ring-white/20 backdrop-blur">
          <BrandMark size={60} />
        </div>
      </div>

      {/* main card: placement rate */}
      <div className="auth-float absolute left-0 top-8 w-[280px] rounded-2xl border border-white/15 bg-white/10 p-5 shadow-lift backdrop-blur-md">
        <div className="flex items-start justify-between">
          <div>
            <p className="text-xs font-medium text-white/60">Placement rate</p>
            <p className="mt-1 font-display text-4xl font-semibold tabular-nums text-white">86%</p>
          </div>
          <span className="flex items-center gap-1 rounded-full bg-emerald-400/15 px-2 py-1 text-[11px] font-semibold text-emerald-300">
            <TrendingUp className="h-3 w-3" /> +12%
          </span>
        </div>
        <div className="mt-5 flex h-20 items-end gap-2">
          {bars.map((h, i) => (
            <div
              key={i}
              style={{ height: `${h}%` }}
              className={
                i === bars.length - 1
                  ? 'flex-1 rounded-md bg-gradient-to-t from-brand-500 to-cyan-accent'
                  : 'flex-1 rounded-md bg-white/20'
              }
            />
          ))}
        </div>
        <div className="mt-2 flex justify-between text-[10px] text-white/40">
          <span>Jan</span>
          <span>Apr</span>
          <span>Jul</span>
        </div>
      </div>

      {/* placed student card */}
      <div style={{ animationDelay: '-4s' }} className="auth-float absolute right-0 top-[205px] w-[250px] rounded-2xl border border-white/15 bg-white/[0.12] p-4 shadow-lift backdrop-blur-md">
        <div className="flex items-center gap-3">
          <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-gradient-to-br from-cyan-accent to-brand-500 text-sm font-semibold text-white">
            PS
          </div>
          <div className="min-w-0 flex-1">
            <p className="truncate text-sm font-semibold text-white">Priya Sharma</p>
            <p className="truncate text-xs text-white/55">React &middot; Batch 12</p>
          </div>
          <Award className="h-5 w-5 shrink-0 text-amber-300" strokeWidth={1.75} />
        </div>
        <div className="mt-3 flex items-center justify-between rounded-lg bg-white/10 px-3 py-2 text-xs">
          <span className="flex items-center gap-1.5 font-medium text-emerald-300">
            <CheckCircle2 className="h-3.5 w-3.5" /> Placed
          </span>
          <span className="text-white/60">Offer accepted</span>
        </div>
      </div>

      {/* follow-ups card */}
      <div style={{ animationDelay: '-1s' }} className="auth-float absolute bottom-0 left-0 flex w-[200px] items-center gap-3 rounded-2xl border border-white/15 bg-white/[0.12] p-4 shadow-lift backdrop-blur-md">
        <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-amber-400/20 text-amber-300">
          <CalendarClock className="h-5 w-5" strokeWidth={1.75} />
        </div>
        <div>
          <p className="text-xs text-white/55">Follow-ups today</p>
          <p className="font-display text-xl font-semibold tabular-nums text-white">6</p>
        </div>
      </div>
    </div>
  );
}
