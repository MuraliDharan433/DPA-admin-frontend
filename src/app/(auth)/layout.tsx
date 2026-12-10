'use client';

import { BrandMark } from '@/components/ui/BrandMark';
import { ThemeToggle } from '@/components/layout/ThemeToggle';
import { AuthShowcase } from '@/features/auth/AuthShowcase';

const STATS = [
  { value: '500+', label: 'Placements' },
  { value: '1000+', label: 'Students trained' },
  { value: '4.9/5', label: 'Student rating' },
];

export default function AuthGroupLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className="grid min-h-screen lg:grid-cols-2">
      <div className="relative flex flex-col justify-center px-6 py-12 sm:px-12 lg:order-2 lg:px-20">
        <div className="absolute right-4 top-4">
          <ThemeToggle />
        </div>
        <div className="mb-10 flex items-center gap-3">
          <BrandMark size={44} />
          <div className="flex items-baseline gap-2 whitespace-nowrap leading-tight">
            <span className="font-display text-lg font-semibold text-ink">Admin Dashboard</span>
            <span className="text-xs text-ink/50">
              by <span className="font-semibold text-brand-600">DPA</span>
            </span>
          </div>
        </div>
        {children}
      </div>

      <div className="relative sticky top-0 hidden h-screen overflow-hidden bg-navy lg:order-1 lg:block">
        {/* colour wash */}
        <div
          className="absolute inset-0"
          style={{
            backgroundImage:
              'radial-gradient(circle at 15% 15%, rgba(27,78,216,0.65) 0%, transparent 45%), radial-gradient(circle at 85% 60%, rgba(56,189,248,0.35) 0%, transparent 42%), radial-gradient(circle at 30% 100%, rgba(27,78,216,0.45) 0%, transparent 45%)',
          }}
        />
        {/* dot grid, fading out toward the edges */}
        <div
          className="absolute inset-0 opacity-30"
          style={{
            backgroundImage: 'radial-gradient(rgba(255,255,255,0.7) 1px, transparent 1px)',
            backgroundSize: '26px 26px',
            maskImage: 'radial-gradient(ellipse at 50% 40%, black 20%, transparent 70%)',
            WebkitMaskImage: 'radial-gradient(ellipse at 50% 40%, black 20%, transparent 70%)',
          }}
        />
        {/* decorative orbit rings, echoing the logo */}
        <div className="absolute -left-40 -top-40 h-[34rem] w-[34rem] rounded-full border border-white/10" />
        <div className="absolute -left-24 -top-24 h-[28rem] w-[28rem] rounded-full border border-white/10" />

        <div className="relative flex h-full flex-col justify-between p-10 text-white xl:p-14">
          <span className="inline-flex w-fit items-center gap-2 rounded-full border border-white/15 bg-white/5 px-3.5 py-1.5 text-xs font-medium text-white/80 backdrop-blur">
            <span className="h-1.5 w-1.5 rounded-full bg-emerald-400" />
            IT Training &amp; Placement Institute
          </span>

          {/* On short screens the illustration shrinks, then disappears, so nothing is cut off. */}
          <div className="flex min-h-0 flex-1 items-center justify-center py-4 [@media(max-height:780px)]:scale-[0.78] [@media(max-height:640px)]:hidden">
            <AuthShowcase />
          </div>

          <div>
            <h2 className="font-display text-4xl font-semibold leading-tight [@media(max-height:780px)]:text-3xl xl:text-5xl [@media(max-height:780px)]:xl:text-4xl">
              Learn. Build.
              <br />
              <span className="bg-gradient-to-r from-brand-300 to-cyan-accent bg-clip-text text-transparent">
                Get Placed.
              </span>
            </h2>
            <p className="mt-4 max-w-md text-white/60">
              Students, enquiries, batches, placements and your whole team - connected in one place.
            </p>
            <dl className="mt-6 grid max-w-md grid-cols-3 gap-3 border-t border-white/10 pt-5 [@media(max-height:720px)]:hidden">
              {STATS.map((s) => (
                <div key={s.label}>
                  <dt className="sr-only">{s.label}</dt>
                  <dd className="font-display text-2xl font-semibold tabular-nums">{s.value}</dd>
                  <p className="mt-0.5 text-xs text-white/50">{s.label}</p>
                </div>
              ))}
            </dl>
          </div>
        </div>
      </div>
    </div>
  );
}
