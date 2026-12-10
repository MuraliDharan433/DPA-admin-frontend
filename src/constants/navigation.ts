import type { LucideIcon } from 'lucide-react';
import {
  LayoutDashboard,
  GraduationCap,
  UserPlus,
  Inbox,
  BookOpen,
  CalendarRange,
  Briefcase,
  Users,
  FileBarChart,
  ShieldCheck,
  Settings,
  Building2,
  FileText,
  CalendarClock,
  ClipboardList,
  Sparkles,
  CheckCircle2,
  Award,
  Wrench,
} from 'lucide-react';
import type { PermissionKey } from './permissions';
import { PERMISSIONS } from './permissions';

export interface NavItem {
  label: string;
  to?: string;
  icon?: LucideIcon;
  permission?: PermissionKey;
  /** Visible when the user has ANY of these (used for the DPA Tools link). */
  anyPermission?: PermissionKey[];
  /** Opens another app in a new tab instead of a page of this dashboard. */
  external?: boolean;
  children?: NavItem[];
}

export const NAV_ITEMS: NavItem[] = [
  { label: 'Dashboard', to: '/dashboard', icon: LayoutDashboard },
  {
    label: 'Students',
    icon: GraduationCap,
    permission: PERMISSIONS.STUDENTS_VIEW,
    children: [
      { label: 'All Students', to: '/students', icon: GraduationCap },
      { label: 'Add Student', to: '/students/new', icon: UserPlus, permission: PERMISSIONS.STUDENTS_CREATE },
      { label: 'Mock Sessions', to: '/mock-sessions', icon: ClipboardList, permission: PERMISSIONS.MOCK_VIEW },
    ],
  },
  {
    label: 'Enquiries',
    icon: Inbox,
    permission: PERMISSIONS.ENQUIRIES_VIEW,
    children: [
      { label: 'All Enquiries', to: '/enquiries', icon: Inbox },
      { label: 'New', to: '/enquiries?status=NEW', icon: Sparkles },
      { label: 'Follow-ups', to: '/enquiries/follow-ups', icon: CalendarClock },
      { label: 'Converted', to: '/enquiries?status=CONVERTED', icon: CheckCircle2 },
    ],
  },
  { label: 'Courses', to: '/courses', icon: BookOpen, permission: PERMISSIONS.COURSES_VIEW },
  { label: 'Batches', to: '/batches', icon: CalendarRange, permission: PERMISSIONS.BATCHES_VIEW },
  {
    label: 'Placements',
    icon: Briefcase,
    permission: PERMISSIONS.PLACEMENTS_VIEW,
    children: [
      { label: 'Students', to: '/placements', icon: Award },
      { label: 'Companies', to: '/companies', icon: Building2 },
      { label: 'Applications', to: '/applications', icon: FileText },
      { label: 'Interviews', to: '/interviews', icon: CalendarClock },
    ],
  },
  { label: 'Users', to: '/users', icon: Users, permission: PERMISSIONS.USERS_VIEW },
  { label: 'Reports', to: '/reports', icon: FileBarChart, permission: PERMISSIONS.REPORTS_VIEW },
  { label: 'Audit Logs', to: '/audit-logs', icon: ShieldCheck, permission: PERMISSIONS.AUDIT_LOGS_VIEW },
  { label: 'Settings', to: '/settings', icon: Settings, permission: PERMISSIONS.SETTINGS_VIEW },
  {
    // The DPA Tools app (PDF editor, PDF to Word, AI resume and notice writer). Shown only to people the Owner enabled for at least one tool.
    label: 'DPA Tools',
    to: process.env.NEXT_PUBLIC_TOOLS_URL || 'http://localhost:4000',
    icon: Wrench,
    external: true,
    anyPermission: [
      PERMISSIONS.TOOLS_RESUME,
      PERMISSIONS.TOOLS_PDF_EDITOR,
      PERMISSIONS.TOOLS_PDF_TO_WORD,
      PERMISSIONS.TOOLS_PDF_PROPERTIES,
      PERMISSIONS.TOOLS_PDF_MERGE,
      PERMISSIONS.TOOLS_PDF_TOOLBOX,
    ],
  },
];

/**
 * Resolves the breadcrumb trail (e.g. ["Placements", "Companies"]) for a pathname by
 * picking the nav leaf with the longest matching path. Detail pages such as
 * /students/123 fall back to their list page's label.
 */
export function getPageTrail(pathname: string): string[] {
  let best: { trail: string[]; len: number } | null = null;
  const walk = (items: NavItem[], parents: string[]) => {
    for (const item of items) {
      if (item.children?.length) {
        walk(item.children, [...parents, item.label]);
      } else if (item.to) {
        const base = item.to.split('?')[0];
        const matches = pathname === base || (base !== '/dashboard' && pathname.startsWith(`${base}/`));
        if (matches && (!best || base.length > best.len)) {
          best = { trail: [...parents, item.label], len: base.length };
        }
      }
    }
  };
  walk(NAV_ITEMS, []);
  const found = best as { trail: string[]; len: number } | null;
  return found ? found.trail : [];
}
