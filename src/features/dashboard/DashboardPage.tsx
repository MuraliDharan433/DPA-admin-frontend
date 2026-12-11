'use client';

import { useQuery } from '@tanstack/react-query';
import { format, formatDistanceToNow } from 'date-fns';
import {
  GraduationCap,
  UserCheck,
  Inbox,
  Clock,
  BookOpen,
  CalendarRange,
  Briefcase,
  Award,
  UserPlus,
  FileText,
  UsersRound,
  ArrowRight,
  ArrowUpRight,
  CalendarClock,
  ClipboardList,
  Plus,
} from 'lucide-react';
import Link from 'next/link';
import dynamic from 'next/dynamic';
import type { ElementType, ReactNode } from 'react';
import { PERMISSIONS, type PermissionKey } from '@/constants/permissions';
import { usePermission } from '@/hooks/usePermission';
import { cn } from '@/utils/cn';
import { Card, CardBody, CardHeader, CardTitle } from '@/components/ui/Card';
import { Skeleton } from '@/components/ui/Skeleton';
import { EmptyState } from '@/components/ui/EmptyState';
import { useAuthStore } from '@/store/auth.store';
import { dashboardApi } from '@/api/dashboard.api';

// recharts is large; load it after the stat cards so it does not delay first paint.
const DashboardCharts = dynamic(() => import('./DashboardCharts'), {
  ssr: false,
  loading: () => <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">{Array.from({ length: 4 }).map((_, i) => <Skeleton key={i} className="h-[21rem]" />)}</div>,
});

const ACTION_BASE =
  'inline-flex h-8 items-center gap-1.5 rounded-lg px-3 text-sm font-medium transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-300';
const ACTION_PRIMARY = `${ACTION_BASE} bg-brand-600 text-white shadow-soft hover:bg-brand-700`;
const ACTION_OUTLINE = `${ACTION_BASE} border border-shade/10 bg-surface text-ink hover:bg-shade/[0.03]`;

type Tone = 'brand' | 'cyan' | 'green' | 'amber' | 'violet';

const TONE_CLASSES: Record<Tone, string> = {
  brand: 'bg-brand-50 text-brand-600',
  cyan: 'bg-sky-50 text-sky-600',
  green: 'bg-emerald-50 text-emerald-600',
  amber: 'bg-amber-50 text-amber-600',
  violet: 'bg-violet-50 text-violet-600',
};

function StatCard({
  icon: Icon,
  label,
  value,
  tone = 'brand',
  href,
}: {
  icon: ElementType;
  label: string;
  value: number | null | undefined;
  tone?: Tone;
  /** When set, the whole card links to the page behind this number. */
  href?: string;
}) {
  const body = (
    <Card className={cn('transition-shadow duration-200', href && 'group-hover:shadow-lift')}>
      <CardBody className="flex items-center gap-3">
        <div className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-xl ${TONE_CLASSES[tone]}`}>
          <Icon className="h-5 w-5" />
        </div>
        <div className="min-w-0 flex-1">
          <p className="text-xs font-medium leading-tight text-ink/50">{label}</p>
          <p className="font-display text-xl font-semibold tabular-nums text-ink">
            {value === null || value === undefined ? '-' : value.toLocaleString()}
          </p>
        </div>
        {href && (
          <ArrowUpRight
            className="h-4 w-4 shrink-0 text-ink/25 transition-colors group-hover:text-brand-500"
            aria-hidden
          />
        )}
      </CardBody>
    </Card>
  );
  return href ? (
    <Link href={href} className="group block rounded-2xl" aria-label={`${label}: ${value ?? 'unavailable'}`}>
      {body}
    </Link>
  ) : (
    body
  );
}

function AttentionItem({ href, tone, children }: { href: string; tone: 'amber' | 'cyan'; children: ReactNode }) {
  return (
    <Link
      href={href}
      className={cn(
        'flex items-center justify-between gap-3 rounded-xl border px-4 py-3 text-sm transition-colors',
        tone === 'amber'
          ? 'border-amber-200 bg-amber-50 text-amber-700 hover:brightness-95'
          : 'border-sky-200 bg-sky-50 text-sky-700 hover:brightness-95',
      )}
    >
      <span className="font-medium">{children}</span>
      <ArrowRight className="h-4 w-4 shrink-0" aria-hidden />
    </Link>
  );
}

const ACTIVITY_ICON: Record<string, ElementType> = {
  STUDENT_ADDED: UserPlus,
  NEW_ENQUIRY: Inbox,
  RESUME_UPLOADED: FileText,
  STUDENT_PLACED: Award,
  USER_CREATED: UsersRound,
};

export function DashboardPage(): ReactNode {
  const user = useAuthStore((s) => s.user);
  const { can } = usePermission();
  /** Only link a stat card when the user is allowed to open the page behind it. */
  const link = (permission: PermissionKey, href: string) => (can(permission) ? href : undefined);

  const { data: stats, isLoading: statsLoading } = useQuery({
    queryKey: ['dashboard', 'stats'],
    queryFn: dashboardApi.stats,
  });
  const { data: charts, isLoading: chartsLoading } = useQuery({
    queryKey: ['dashboard', 'charts'],
    queryFn: dashboardApi.charts,
  });
  const { data: activity } = useQuery({
    queryKey: ['dashboard', 'recent-activity'],
    queryFn: dashboardApi.recentActivity,
  });

  const pendingFollowUps = stats?.pendingFollowUps ?? 0;
  const newEnquiries = stats?.newEnquiries ?? 0;

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <h1 className="font-display text-xl font-semibold text-ink">
            Welcome back{user ? `, ${user.firstName}` : ''}
          </h1>
          <p className="mt-1 text-sm text-ink/50">
            Here&apos;s what&apos;s happening at your institute &middot; {format(new Date(), 'EEEE, d MMM yyyy')}
          </p>
        </div>
        <div className="flex flex-wrap gap-2">
          {can(PERMISSIONS.STUDENTS_CREATE) && (
            <Link href="/students/new" className={ACTION_PRIMARY}>
              <Plus className="h-4 w-4" /> Add Student
            </Link>
          )}
          {can(PERMISSIONS.ENQUIRIES_VIEW) && (
            <Link href="/enquiries/follow-ups" className={ACTION_OUTLINE}>
              <CalendarClock className="h-4 w-4" /> Follow-ups
            </Link>
          )}
          {can(PERMISSIONS.MOCK_VIEW) && (
            <Link href="/mock-sessions" className={ACTION_OUTLINE}>
              <ClipboardList className="h-4 w-4" /> Mock Sessions
            </Link>
          )}
        </div>
      </div>

      {/* Reserve the banner's height while stats load so the cards below do not jump down. */}
      {statsLoading && can(PERMISSIONS.ENQUIRIES_VIEW) && <Skeleton className="h-12" />}

      {(pendingFollowUps > 0 || newEnquiries > 0) && can(PERMISSIONS.ENQUIRIES_VIEW) && (
        <div className="grid gap-3 md:grid-cols-2" aria-label="Needs your attention">
          {pendingFollowUps > 0 && (
            <AttentionItem href="/enquiries/follow-ups" tone="amber">
              {pendingFollowUps} pending follow-up{pendingFollowUps === 1 ? '' : 's'} to complete
            </AttentionItem>
          )}
          {newEnquiries > 0 && (
            <AttentionItem href="/enquiries?status=NEW" tone="cyan">
              {newEnquiries} new enquir{newEnquiries === 1 ? 'y' : 'ies'} waiting for a first response
            </AttentionItem>
          )}
        </div>
      )}

      {statsLoading ? (
        <div className="grid grid-cols-2 gap-4 xl:grid-cols-4">
          {Array.from({ length: 8 }).map((_, i) => (
            <Skeleton key={i} className="h-20" />
          ))}
        </div>
      ) : (
        <div className="grid grid-cols-2 gap-4 xl:grid-cols-4">
          <StatCard icon={GraduationCap} label="Total Students" value={stats?.totalStudents} href={link(PERMISSIONS.STUDENTS_VIEW, '/students')} />
          <StatCard icon={UserCheck} tone="green" label="Active Students" value={stats?.activeStudents} href={link(PERMISSIONS.STUDENTS_VIEW, '/students')} />
          <StatCard icon={Inbox} tone="cyan" label="New Enquiries" value={stats?.newEnquiries} href={link(PERMISSIONS.ENQUIRIES_VIEW, '/enquiries?status=NEW')} />
          <StatCard icon={Clock} tone="amber" label="Pending Follow-ups" value={stats?.pendingFollowUps} href={link(PERMISSIONS.ENQUIRIES_VIEW, '/enquiries/follow-ups')} />
          <StatCard icon={BookOpen} tone="violet" label="Active Courses" value={stats?.activeCourses} href={link(PERMISSIONS.COURSES_VIEW, '/courses')} />
          <StatCard icon={CalendarRange} tone="brand" label="Active Batches" value={stats?.activeBatches} href={link(PERMISSIONS.BATCHES_VIEW, '/batches')} />
          <StatCard icon={Briefcase} tone="amber" label="Looking for Jobs" value={stats?.studentsLookingForJobs} href={link(PERMISSIONS.PLACEMENTS_VIEW, '/placements')} />
          <StatCard icon={Award} tone="green" label="Placed Students" value={stats?.placedStudents} href={link(PERMISSIONS.PLACEMENTS_VIEW, '/placements')} />
        </div>
      )}

      <DashboardCharts charts={charts} chartsLoading={chartsLoading} />

      <Card>
        <CardHeader><CardTitle>Recent Activity</CardTitle></CardHeader>
        <CardBody>
          {!activity?.length ? (
            <EmptyState title="No recent activity" description="Activity will appear here as your team works." />
          ) : (
            <div className="space-y-1">
              {activity.map((event, i) => {
                const Icon = ACTIVITY_ICON[event.type] || Inbox;
                return (
                  <div key={i} className="flex items-center gap-3 py-2">
                    <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-brand-50">
                      <Icon className="h-4 w-4 text-brand-500" />
                    </div>
                    <p className="flex-1 text-sm text-ink/80">{event.message}</p>
                    <p className="shrink-0 text-xs text-ink/35">
                      {formatDistanceToNow(new Date(event.timestamp), { addSuffix: true })}
                    </p>
                  </div>
                );
              })}
            </div>
          )}
        </CardBody>
      </Card>
    </div>
  );
}
