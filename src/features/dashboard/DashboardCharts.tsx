'use client';

import {
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  Legend,
  Line,
  LineChart,
  Pie,
  PieChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import { Card, CardBody, CardHeader, CardTitle } from '@/components/ui/Card';
import { Skeleton } from '@/components/ui/Skeleton';
import { EmptyState } from '@/components/ui/EmptyState';
import { humanizeEnum } from '@/utils/statusTones';
import type { DashboardCharts as ChartsData } from '@/api/dashboard.api';

const CHART_COLORS = ['#3b6ee5', '#38bdf8', '#10b981', '#f59e0b', '#ef4444', '#8b5cf6'];

const TOOLTIP_STYLE = {
  borderRadius: 12,
  backgroundColor: 'var(--color-surface)',
  color: 'var(--color-ink)',
  border: '1px solid color-mix(in srgb, var(--color-shade) 8%, transparent)',
  boxShadow: '0 8px 24px -8px rgb(10 25 47 / 0.16)',
  fontSize: 12,
};

export default function DashboardCharts({ charts, chartsLoading }: { charts?: ChartsData; chartsLoading: boolean }) {
  return (
      <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
        <Card>
          <CardHeader><CardTitle>Student Enrollment Trend</CardTitle></CardHeader>
          <CardBody className="h-64">
            {chartsLoading ? (
              <Skeleton className="h-full w-full" />
            ) : !charts?.studentEnrollmentTrend.length ? (
              <EmptyState title="No enrollment data yet" />
            ) : (
              <ResponsiveContainer width="100%" height="100%">
                <LineChart data={charts.studentEnrollmentTrend}>
                  <CartesianGrid strokeDasharray="3 3" stroke="var(--chart-grid)" />
                  <XAxis dataKey="label" tick={{ fontSize: 12, fill: 'var(--chart-axis)' }} stroke="var(--chart-axis)" />
                  <YAxis allowDecimals={false} tick={{ fontSize: 12, fill: 'var(--chart-axis)' }} stroke="var(--chart-axis)" />
                  <Tooltip contentStyle={TOOLTIP_STYLE} />
                  <Line type="monotone" dataKey="count" stroke="#1b4ed8" strokeWidth={2} dot={{ r: 3 }} />
                </LineChart>
              </ResponsiveContainer>
            )}
          </CardBody>
        </Card>

        <Card>
          <CardHeader><CardTitle>Course-wise Students</CardTitle></CardHeader>
          <CardBody className="h-64">
            {chartsLoading ? (
              <Skeleton className="h-full w-full" />
            ) : !charts?.courseWiseStudents.length ? (
              <EmptyState title="No students enrolled yet" />
            ) : (
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={charts.courseWiseStudents} layout="vertical" margin={{ left: 8, right: 16 }}>
                  <CartesianGrid strokeDasharray="3 3" stroke="var(--chart-grid)" />
                  <XAxis type="number" allowDecimals={false} tick={{ fontSize: 12, fill: 'var(--chart-axis)' }} stroke="var(--chart-axis)" />
                  <YAxis type="category" dataKey="course" width={130} tick={{ fontSize: 11, fill: 'var(--chart-axis)' }} stroke="var(--chart-axis)" />
                  <Tooltip contentStyle={TOOLTIP_STYLE} />
                  <Bar dataKey="count" fill="#3b6ee5" radius={[0, 4, 4, 0]} barSize={22} />
                </BarChart>
              </ResponsiveContainer>
            )}
          </CardBody>
        </Card>

        <Card>
          <CardHeader><CardTitle>Placement Statistics</CardTitle></CardHeader>
          <CardBody className="h-64">
            {chartsLoading ? (
              <Skeleton className="h-full w-full" />
            ) : !charts?.placementStatistics.length ? (
              <EmptyState title="No placement data yet" />
            ) : (
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie
                    data={charts.placementStatistics}
                    dataKey="count"
                    nameKey="status"
                    innerRadius={45}
                    outerRadius={70}
                    paddingAngle={2}
                  >
                    {charts.placementStatistics.map((_, i) => (
                      <Cell key={i} fill={CHART_COLORS[i % CHART_COLORS.length]} />
                    ))}
                  </Pie>
                  <Tooltip contentStyle={TOOLTIP_STYLE} formatter={(v, _n, p) => [v, humanizeEnum(String(p.payload.status))]} />
                  <Legend
                    verticalAlign="bottom"
                    iconType="circle"
                    iconSize={8}
                    formatter={(value) => (
                      <span className="text-xs text-ink/70">{humanizeEnum(String(value))}</span>
                    )}
                  />
                </PieChart>
              </ResponsiveContainer>
            )}
          </CardBody>
        </Card>

        <Card>
          <CardHeader><CardTitle>Enquiry Conversion</CardTitle></CardHeader>
          <CardBody className="h-64">
            {chartsLoading ? (
              <Skeleton className="h-full w-full" />
            ) : !charts?.enquiryConversion?.length ? (
              <EmptyState
                title={charts?.enquiryConversion === null ? 'Not visible to your role' : 'No enquiry data yet'}
              />
            ) : (
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={charts.enquiryConversion}>
                  <CartesianGrid strokeDasharray="3 3" stroke="var(--chart-grid)" />
                  <XAxis
                    dataKey="status"
                    tickFormatter={(v) => humanizeEnum(v)}
                    tick={{ fontSize: 10, fill: 'var(--chart-axis)' }}
                    stroke="var(--chart-axis)"
                  />
                  <YAxis allowDecimals={false} tick={{ fontSize: 12, fill: 'var(--chart-axis)' }} stroke="var(--chart-axis)" />
                  <Tooltip contentStyle={TOOLTIP_STYLE} labelFormatter={(v) => humanizeEnum(String(v))} />
                  <Bar dataKey="count" fill="#38bdf8" radius={[4, 4, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
            )}
          </CardBody>
        </Card>
      </div>
  );
}
