'use client';

import { useMemo, useState } from 'react';
import {
  Ban,
  CalendarX2,
  CheckCircle2,
  Clock,
  Plus,
  XCircle,
} from 'lucide-react';
import { DataTable } from '@/components/common/data-table';
import { PageHeader } from '@/components/common/page-header';
import { EmptyState, ErrorState, LoadingState } from '@/components/common/states';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { SelectDropdown } from '@/components/ui/select';
import {
  CreateManualLessonDialog,
  LessonDetailDialog,
} from '@/features/schedule/components/lesson-dialogs';
import {
  LessonStatusBadge,
  formatHcmDateVi,
  toHcmDateYmd,
  toHcmTimeHm,
} from '@/features/schedule/components/lesson-status-badge';
import { useLessonsQuery } from '@/features/schedule/queries/useScheduleQuery';
import { formatVnd } from '@/features/students/components/student-status-badge';
import { useStudentsQuery } from '@/features/students/queries/useStudentsQuery';
import { useConfirmLessonMutation } from '../queries/useSessionsQuery';

import {
  STATUS_FILTER_OPTIONS,
  type SessionFilterStatus,
} from '../constant/sessions.constant';
import { getMonthBoundsIso } from '../utils/sessions.utils';

export function SessionsView() {
  const [monthYm, setMonthYm] = useState<string>(() =>
    toHcmDateYmd(new Date()).slice(0, 7),
  );
  const [studentFilter, setStudentFilter] = useState('');
  const [statusFilter, setStatusFilter] = useState<SessionFilterStatus>('');
  const [createOpen, setCreateOpen] = useState(false);
  const [selectedLessonId, setSelectedLessonId] = useState<string | null>(null);

  const { data: students } = useStudentsQuery({ page: 1, page_size: 100 });
  const confirmMutation = useConfirmLessonMutation();

  const bounds = useMemo(() => getMonthBoundsIso(monthYm), [monthYm]);

  const lessonsQuery = useLessonsQuery({
    from: bounds.from,
    to: bounds.to,
    student_id: studentFilter || undefined,
  });

  const allLessons = useMemo(
    () => lessonsQuery.data ?? [],
    [lessonsQuery.data],
  );

  const stats = useMemo(() => {
    let pending = 0;
    let taught = 0;
    let absent = 0;
    let cancelled = 0;
    for (const l of allLessons) {
      if (l.status === 'PENDING') pending += 1;
      else if (l.status === 'TAUGHT') taught += 1;
      else if (l.status === 'ABSENT') absent += 1;
      else if (l.status === 'CANCELLED') cancelled += 1;
    }
    return { pending, taught, absent, cancelled };
  }, [allLessons]);

  const filteredLessons = useMemo(() => {
    const nowMs = new Date().getTime();
    return allLessons
      .filter((l) => {
        if (!statusFilter) return true;
        if (statusFilter === 'OVERDUE') {
          return l.status === 'PENDING' && new Date(l.end_at).getTime() <= nowMs;
        }
        return l.status === statusFilter;
      })
      .sort((a, b) => (a.start_at > b.start_at ? -1 : 1));
  }, [allLessons, statusFilter]);

  const studentOptions = useMemo(
    () => [
      { value: '', label: 'Tất cả học sinh' },
      ...(students?.items ?? []).map((s) => ({
        value: s.id,
        label: s.full_name,
      })),
    ],
    [students],
  );

  return (
    <div className="space-y-4">
      <PageHeader
        eyebrow="QUẢN LÝ BUỔI HỌC"
        title="Buổi học"
        description="Xác nhận kết quả buổi học, ghi chú và mức phí áp dụng."
      />

      <div className="grid grid-cols-1 gap-[18px] sm:grid-cols-2 lg:grid-cols-4">
        <div className="border-2 border-border bg-white p-4 shadow-[6px_6px_0_var(--pink)] -rotate-[0.8deg]">
          <div className="flex items-center justify-between gap-2">
            <span className="text-xs font-bold text-muted-foreground">
              Chưa xác nhận
            </span>
            <span className="inline-grid h-8 w-8 place-items-center rounded-full border-[1.5px] border-border bg-primary text-[#2d2540]">
              <Clock className="size-4" aria-hidden="true" />
            </span>
          </div>
          <b className="mt-2 mb-1 block text-3xl font-extrabold tabular-nums">
            {stats.pending}
          </b>
          <small className="text-[11px] text-muted-foreground">
            Tất cả buổi trong kỳ
          </small>
        </div>

        <div className="border-2 border-border bg-white p-4 shadow-[6px_6px_0_var(--mint)]">
          <div className="flex items-center justify-between gap-2">
            <span className="text-xs font-bold text-muted-foreground">
              Đã dạy
            </span>
            <span className="inline-grid h-8 w-8 place-items-center rounded-full border-[1.5px] border-border bg-mint text-[#2d2540]">
              <CheckCircle2 className="size-4" aria-hidden="true" />
            </span>
          </div>
          <b className="mt-2 mb-1 block text-3xl font-extrabold tabular-nums">
            {stats.taught}
          </b>
          <small className="text-[11px] text-muted-foreground">
            Đủ điều kiện tính phí
          </small>
        </div>

        <div className="border-2 border-border bg-white p-4 shadow-[6px_6px_0_var(--primary)] rotate-[0.8deg]">
          <div className="flex items-center justify-between gap-2">
            <span className="text-xs font-bold text-muted-foreground">
              Nghỉ học
            </span>
            <span className="inline-grid h-8 w-8 place-items-center rounded-full border-[1.5px] border-border bg-pink text-[#2d2540]">
              <CalendarX2 className="size-4" aria-hidden="true" />
            </span>
          </div>
          <b className="mt-2 mb-1 block text-3xl font-extrabold tabular-nums">
            {stats.absent}
          </b>
          <small className="text-[11px] text-muted-foreground">
            Mặc định không thu phí
          </small>
        </div>

        <div className="border-2 border-border bg-white p-4 shadow-[6px_6px_0_var(--pink)]">
          <div className="flex items-center justify-between gap-2">
            <span className="text-xs font-bold text-muted-foreground">
              Đã hủy
            </span>
            <span className="inline-grid h-8 w-8 place-items-center rounded-full border-[1.5px] border-border bg-card text-[#2d2540]">
              <Ban className="size-4" aria-hidden="true" />
            </span>
          </div>
          <b className="mt-2 mb-1 block text-3xl font-extrabold tabular-nums">
            {stats.cancelled}
          </b>
          <small className="text-[11px] text-muted-foreground">
            Giữ lịch sử
          </small>
        </div>
      </div>

      <div className="my-4 flex flex-wrap items-center gap-2.5">
        <Input
          type="month"
          value={monthYm}
          onChange={(e) => {
            if (e.target.value) setMonthYm(e.target.value);
          }}
          className="h-9 w-[160px] bg-white px-2.5 py-1.5 text-xs"
        />

        <div className="w-[185px]">
          <SelectDropdown
            value={studentFilter}
            onChange={setStudentFilter}
            options={studentOptions}
            placeholder="Tất cả học sinh"
          />
        </div>

        <div className="w-[205px]">
          <SelectDropdown
            value={statusFilter}
            onChange={(val) => setStatusFilter(val as SessionFilterStatus)}
            options={STATUS_FILTER_OPTIONS}
            placeholder="Tất cả trạng thái"
          />
        </div>

        <div className="ml-auto">
          <Button type="button" size="sm" onClick={() => setCreateOpen(true)}>
            <Plus className="size-4" aria-hidden="true" />
            Thêm buổi
          </Button>
        </div>
      </div>

      {lessonsQuery.isLoading ? (
        <LoadingState label="Đang tải danh sách buổi học..." />
      ) : lessonsQuery.isError ? (
        <ErrorState
          message="Không thể tải danh sách buổi học."
          onRetry={() => lessonsQuery.refetch()}
        />
      ) : (
        <DataTable
          caption="Danh sách buổi học trong kỳ"
          rows={filteredLessons}
          rowKey={(row) => row.id}
          columns={[
            {
              key: 'datetime',
              header: 'Ngày giờ',
              render: (row) => (
                <div>
                  <span className="font-bold">
                    {formatHcmDateVi(row.start_at)}
                  </span>
                  <small className="block text-[11px] text-muted-foreground">
                    {toHcmTimeHm(row.start_at)}–{toHcmTimeHm(row.end_at)}
                  </small>
                </div>
              ),
            },
            {
              key: 'student',
              header: 'Học sinh',
              render: (row) => (
                <span className="font-bold">
                  {row.student_name ?? 'Học sinh'}
                </span>
              ),
            },
            {
              key: 'fee',
              header: 'Phí áp dụng',
              render: (row) => (
                <span className="font-bold tabular-nums">
                  {formatVnd(row.applied_fee)}
                </span>
              ),
            },
            {
              key: 'status',
              header: 'Trạng thái',
              render: (row) => <LessonStatusBadge status={row.status} />,
            },
            {
              key: 'notes',
              header: 'Ghi chú',
              render: (row) => row.notes || '—',
            },
            {
              key: 'actions',
              header: 'Thao tác',
              render: (row) => (
                <div className="flex flex-wrap gap-1.5">
                  {row.status === 'PENDING' && (
                    <>
                      <Button
                        type="button"
                        size="sm"
                        className="bg-mint text-[#2d2540] hover:bg-mint/90"
                        loading={confirmMutation.isPending}
                        onClick={() =>
                          confirmMutation.mutate({
                            lessonId: row.id,
                            payload: {
                              status: 'TAUGHT',
                              row_version: row.row_version,
                            },
                          })
                        }
                      >
                        <CheckCircle2 className="size-3.5" aria-hidden="true" />
                        Đã dạy
                      </Button>
                      <Button
                        type="button"
                        size="sm"
                        variant="pink"
                        loading={confirmMutation.isPending}
                        onClick={() =>
                          confirmMutation.mutate({
                            lessonId: row.id,
                            payload: {
                              status: 'ABSENT',
                              row_version: row.row_version,
                            },
                          })
                        }
                      >
                        <XCircle className="size-3.5" aria-hidden="true" />
                        Nghỉ
                      </Button>
                    </>
                  )}
                  <Button
                    type="button"
                    size="sm"
                    variant="secondary"
                    onClick={() => setSelectedLessonId(row.id)}
                  >
                    Chi tiết
                  </Button>
                </div>
              ),
            },
          ]}
          emptyState={
            <EmptyState
              framed={false}
              title="Chưa có buổi học"
              description="Không có buổi học nào khớp với bộ lọc trong tháng này."
              action={
                <Button
                  type="button"
                  size="sm"
                  onClick={() => setCreateOpen(true)}
                >
                  <Plus className="size-4" aria-hidden="true" />
                  Thêm buổi
                </Button>
              }
            />
          }
        />
      )}

      <CreateManualLessonDialog
        open={createOpen}
        onOpenChange={setCreateOpen}
        defaultStudentId={studentFilter || undefined}
      />

      <LessonDetailDialog
        lessonId={selectedLessonId}
        onClose={() => setSelectedLessonId(null)}
      />
    </div>
  );
}
