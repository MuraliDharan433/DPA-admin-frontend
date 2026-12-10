'use client';

import { useState } from 'react';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { useRouter } from 'next/navigation';
import { Plus, Trash2 } from 'lucide-react';
import { ConfirmDialog } from '@/components/ui/ConfirmDialog';
import { getErrorMessage } from '@/api/client';
import { toast } from '@/store/toast.store';
import { Card } from '@/components/ui/Card';
import { DataTable, type Column } from '@/components/ui/DataTable';
import { Toolbar } from '@/components/ui/Toolbar';
import { Select } from '@/components/ui/Select';
import { Button } from '@/components/ui/Button';
import { Badge } from '@/components/ui/Badge';
import { ExportButton } from '@/components/ui/ExportButton';
import type { CsvColumn } from '@/utils/exportCsv';
import { studentsApi } from '@/api/students.api';
import { coursesApi } from '@/api/courses.api';
import { batchesApi } from '@/api/batches.api';
import { usePermission } from '@/hooks/usePermission';
import { useDebouncedValue } from '@/hooks/useDebouncedValue';
import { PERMISSIONS } from '@/constants/permissions';
import { TRAINING_STATUS_TONE, PLACEMENT_STATUS_TONE, humanizeEnum } from '@/utils/statusTones';
import type { Course, Student } from '@/types/academic.types';

const nameOf = (ref: { name: string } | string | undefined) => (!ref || typeof ref === 'string' ? '' : ref.name);

const experienceLabel = (s: Student) =>
  s.studentType === 'EXPERIENCED'
    ? s.totalYearsExperience !== undefined
      ? `${s.totalYearsExperience} yr${s.totalYearsExperience === 1 ? '' : 's'}`
      : 'Experienced'
    : 'Fresher';

const STUDENT_CSV_COLUMNS: CsvColumn<Student>[] = [
  { header: 'Student ID', value: (s) => s.studentId },
  { header: 'First Name', value: (s) => s.firstName },
  { header: 'Last Name', value: (s) => s.lastName },
  { header: 'Email', value: (s) => s.email },
  { header: 'Mobile', value: (s) => s.mobile },
  { header: 'Course', value: (s) => nameOf(s.course) },
  { header: 'Batch', value: (s) => nameOf(s.batch) },
  { header: 'Training Status', value: (s) => humanizeEnum(s.trainingStatus) },
  { header: 'Placement Status', value: (s) => humanizeEnum(s.placementStatus) },
  { header: 'Experience', value: (s) => experienceLabel(s) },
  { header: 'Current Company', value: (s) => s.currentCompany },
  { header: 'Package', value: (s) => s.package },
  { header: 'Joined', value: (s) => (s.joiningDate ? s.joiningDate.slice(0, 10) : '') },
];

/** Experience presets -> API params. Year ranges are inclusive and only match experienced candidates. */
const EXPERIENCE_FILTERS: Record<string, { label: string; params: Record<string, string | number> }> = {
  FRESHER: { label: 'Fresher', params: { studentType: 'FRESHER' } },
  EXPERIENCED: { label: 'Experienced (any)', params: { studentType: 'EXPERIENCED' } },
  '0-1': { label: '0 - 1 yr', params: { minExperience: 0, maxExperience: 1 } },
  '1-2': { label: '1 - 2 yrs', params: { minExperience: 1, maxExperience: 2 } },
  '2-3': { label: '2 - 3 yrs', params: { minExperience: 2, maxExperience: 3 } },
  '3-5': { label: '3 - 5 yrs', params: { minExperience: 3, maxExperience: 5 } },
  '5-10': { label: '5 - 10 yrs', params: { minExperience: 5, maxExperience: 10 } },
  '1+': { label: '1+ yrs', params: { minExperience: 1 } },
  '2+': { label: '2+ yrs', params: { minExperience: 2 } },
  '3+': { label: '3+ yrs', params: { minExperience: 3 } },
  '5+': { label: '5+ yrs', params: { minExperience: 5 } },
  '10+': { label: '10+ yrs', params: { minExperience: 10 } },
};

export function StudentsListPage() {
  const { can } = usePermission();
  const router = useRouter();
  const [search, setSearch] = useState('');
  const debouncedSearch = useDebouncedValue(search);
  const [trainingStatus, setTrainingStatus] = useState('');
  const [placementStatus, setPlacementStatus] = useState('');
  const [course, setCourse] = useState('');
  const [batch, setBatch] = useState('');
  const [experience, setExperience] = useState('');
  const [page, setPage] = useState(1);

  const experienceParams = EXPERIENCE_FILTERS[experience]?.params ?? {};
  const activeFilters = [course, batch, trainingStatus, placementStatus, experience].filter(Boolean).length;
  const clearFilters = () => {
    setCourse('');
    setBatch('');
    setTrainingStatus('');
    setPlacementStatus('');
    setExperience('');
    setPage(1);
  };

  const { data, isLoading, isError, refetch } = useQuery({
    queryKey: ['students', { page, search: debouncedSearch, trainingStatus, placementStatus, course, batch, experience }],
    queryFn: () =>
      studentsApi.list({
        page,
        limit: 10,
        search: debouncedSearch || undefined,
        trainingStatus: trainingStatus || undefined,
        placementStatus: placementStatus || undefined,
        course: course || undefined,
        batch: batch || undefined,
        ...experienceParams,
      }),
  });

  const { data: courses } = useQuery({ queryKey: ['courses', 'active'], queryFn: coursesApi.listActive });
  const { data: batches } = useQuery({ queryKey: ['batches', 'active'], queryFn: batchesApi.listActive });
  const batchOptions = course ? (batches || []).filter((b) => (typeof b.course === 'string' ? b.course : b.course._id) === course) : batches;

  const courseName = (course: Course | string) => (typeof course === 'string' ? '-' : course.name);

  const queryClient = useQueryClient();
  const [deleting, setDeleting] = useState<Student | null>(null);
  const deleteMutation = useMutation({
    mutationFn: (id: string) => studentsApi.remove(id),
    onSuccess: () => {
      toast.success('Student deleted');
      setDeleting(null);
      queryClient.invalidateQueries({ queryKey: ['students'] });
      queryClient.invalidateQueries({ queryKey: ['dashboard'] });
    },
    onError: (err) => toast.error('Could not delete student', getErrorMessage(err)),
  });

  const columns: Column<Student>[] = [
    {
      key: 'name',
      header: 'Student',
      render: (s) => (
        <div>
          <p className="font-medium text-ink">
            {s.firstName} {s.lastName}
          </p>
          <p className="text-xs text-ink/45">{s.studentId}</p>
        </div>
      ),
    },
    { key: 'course', header: 'Course', render: (s) => courseName(s.course), hideOnMobile: true },
    { key: 'mobile', header: 'Mobile', render: (s) => s.mobile, hideOnMobile: true },
    { key: 'experience', header: 'Experience', render: (s) => experienceLabel(s) },
    {
      key: 'trainingStatus',
      header: 'Training',
      render: (s) => (
        <Badge tone={TRAINING_STATUS_TONE[s.trainingStatus]}>{humanizeEnum(s.trainingStatus)}</Badge>
      ),
    },
    {
      key: 'placementStatus',
      header: 'Placement',
      render: (s) => (
        <Badge tone={PLACEMENT_STATUS_TONE[s.placementStatus]}>{humanizeEnum(s.placementStatus)}</Badge>
      ),
      hideOnMobile: true,
    },
    ...(can(PERMISSIONS.STUDENTS_DELETE)
      ? [
          {
            key: 'actions',
            header: '',
            className: 'text-right',
            render: (s: Student) => (
              <button
                onClick={(e) => {
                  e.stopPropagation();
                  setDeleting(s);
                }}
                className="rounded-lg p-1.5 text-ink/40 hover:bg-red-50 hover:text-red-600"
                aria-label="Delete student"
              >
                <Trash2 className="h-4 w-4" />
              </button>
            ),
          } as Column<Student>,
        ]
      : []),
  ];

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="font-display text-xl font-semibold text-ink">Students</h1>
          <p className="mt-1 text-sm text-ink/50">Manage enrolled and prospective students.</p>
        </div>
      </div>

      <Card>
        <Toolbar
          search={search}
          onSearchChange={(v) => {
            setSearch(v);
            setPage(1);
          }}
          searchPlaceholder="Search by name, email, mobile, ID..."
          filters={
            <>
              <Select
                value={course}
                onChange={(e) => {
                  setCourse(e.target.value);
                  setBatch('');
                  setPage(1);
                }}
                className="w-36"
              >
                <option value="">All Courses</option>
                {courses?.map((c) => (
                  <option key={c._id} value={c._id}>{c.name}</option>
                ))}
              </Select>
              <Select
                value={batch}
                onChange={(e) => {
                  setBatch(e.target.value);
                  setPage(1);
                }}
                className="w-36"
              >
                <option value="">All Batches</option>
                {batchOptions?.map((b) => (
                  <option key={b._id} value={b._id}>{b.name}</option>
                ))}
              </Select>
              <Select
                value={trainingStatus}
                onChange={(e) => {
                  setTrainingStatus(e.target.value);
                  setPage(1);
                }}
                className="w-36"
              >
                <option value="">All Training</option>
                <option value="ENROLLED">Enrolled</option>
                <option value="ACTIVE">Active</option>
                <option value="COMPLETED">Completed</option>
                <option value="DROPPED">Dropped</option>
                <option value="ON_HOLD">On Hold</option>
              </Select>
              <Select
                value={placementStatus}
                onChange={(e) => {
                  setPlacementStatus(e.target.value);
                  setPage(1);
                }}
                className="w-36"
              >
                <option value="">All Placement</option>
                <option value="NOT_LOOKING">Not Looking</option>
                <option value="LOOKING_FOR_JOB">Looking for Job</option>
                <option value="INTERVIEWING">Interviewing</option>
                <option value="PLACED">Placed</option>
                <option value="NOT_PLACED">Not Placed</option>
              </Select>
              <Select
                value={experience}
                aria-label="Experience"
                onChange={(e) => {
                  setExperience(e.target.value);
                  setPage(1);
                }}
              >
                <option value="">All Experience</option>
                <optgroup label="Type">
                  <option value="FRESHER">Fresher</option>
                  <option value="EXPERIENCED">Experienced (any)</option>
                </optgroup>
                <optgroup label="Range">
                  {['0-1', '1-2', '2-3', '3-5', '5-10'].map((k) => (
                    <option key={k} value={k}>{EXPERIENCE_FILTERS[k].label}</option>
                  ))}
                </optgroup>
                <optgroup label="At least">
                  {['1+', '2+', '3+', '5+', '10+'].map((k) => (
                    <option key={k} value={k}>{EXPERIENCE_FILTERS[k].label}</option>
                  ))}
                </optgroup>
              </Select>
              {activeFilters > 0 && (
                <Button variant="ghost" onClick={clearFilters} className="text-brand-600">
                  Clear ({activeFilters})
                </Button>
              )}
            </>
          }
          actions={
            <>
              <ExportButton
                filename="students"
                total={data?.pagination.total}
                columns={STUDENT_CSV_COLUMNS}
                fetchPage={(p, limit) =>
                  studentsApi.list({
                    page: p,
                    limit,
                    search: debouncedSearch || undefined,
                    trainingStatus: trainingStatus || undefined,
                    placementStatus: placementStatus || undefined,
                    course: course || undefined,
                    batch: batch || undefined,
                    ...experienceParams,
                  })
                }
              />
              {can(PERMISSIONS.STUDENTS_CREATE) && (
                <Button onClick={() => router.push('/students/new')}>
                  <Plus className="h-4 w-4" /> Add Student
                </Button>
              )}
            </>
          }
        />
        <DataTable
          columns={columns}
          data={data?.data || []}
          getRowKey={(s) => s._id}
          isLoading={isLoading}
          isError={isError}
          onRetry={refetch}
          onRowClick={(s) => router.push(`/students/${s._id}`)}
          emptyTitle="No students found"
          emptyDescription="Add your first student to get started."
          emptyAction={
            can(PERMISSIONS.STUDENTS_CREATE) && (
              <Button size="sm" onClick={() => router.push('/students/new')}>
                <Plus className="h-4 w-4" /> Add Student
              </Button>
            )
          }
          pagination={data?.pagination}
          onPageChange={setPage}
        />
      </Card>

      <ConfirmDialog
        open={!!deleting}
        title="Delete student?"
        description={`${deleting?.firstName ?? ''} ${deleting?.lastName ?? ''} (${deleting?.studentId ?? ''}) and their records will be permanently removed. This cannot be undone.`}
        confirmLabel="Delete"
        variant="danger"
        isLoading={deleteMutation.isPending}
        onConfirm={() => deleting && deleteMutation.mutate(deleting._id)}
        onCancel={() => setDeleting(null)}
      />
    </div>
  );
}
