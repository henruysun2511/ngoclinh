'use client';

import { useMemo, useState } from 'react';
import {
  CalendarPlus,
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  Pencil,
  Plus,
  Sparkles,
  XCircle,
} from 'lucide-react';
import { DataTable } from '@/components/common/data-table';
import { PageHeader } from '@/components/common/page-header';
import { EmptyState, ErrorState, LoadingState } from '@/components/common/states';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { SelectDropdown } from '@/components/ui/select';
import { useStudentsQuery } from '@/features/students/queries/useStudentsQuery';
import { formatVnd } from '@/features/students/components/student-status-badge';
import {
  useAllRecurringSchedulesQuery,
  useLessonsQuery,
} from '../queries/useScheduleQuery';
import {
  useConfirmLessonMutation,
  usePendingConfirmationQuery,
} from '@/features/sessions/queries/useSessionsQuery';
import type {
  LessonItem,
  LessonStatus,
  RecurringScheduleItem,
} from '../types/schedule.types';
import { CreateManualLessonDialog, LessonDetailDialog } from './lesson-dialogs';
import {
  LessonStatusBadge,
  formatHcmDateVi,
  formatWeekday,
  toHcmDateYmd,
  toHcmTimeHm,
} from './lesson-status-badge';
import {
  GenerateLessonsDialog,
  RecurringScheduleDialog,
} from './recurring-dialog';

import {
  EVENT_TONE,
  STATUS_FILTER_OPTIONS,
  STATUS_TEXT,
  VIEW_MODE_OPTIONS,
  type MainTab,
  type ViewMode,
} from '../constant/schedule.constant';
import {
  addDaysYmd,
  buildDateList,
  getMondayOfWeekYmd,
  getMonthRange,
} from '../utils/schedule.utils';

export function ScheduleView() {
  const [tab, setTab] = useState<MainTab>('calendar');
  const [viewMode, setViewMode] = useState<ViewMode>('week');
  const [anchorDate, setAnchorDate] = useState<string>(() => toHcmDateYmd(new Date()));
  const [studentFilter, setStudentFilter] = useState('');
  const [statusFilter, setStatusFilter] = useState('');
  const [includeRecurringHistory, setIncludeRecurringHistory] = useState(false);

  const [createLessonOpen, setCreateLessonOpen] = useState(false);
  const [createLessonDate, setCreateLessonDate] = useState<string | undefined>(
    undefined,
  );
  const [selectedLessonId, setSelectedLessonId] = useState<string | null>(null);
  const [recurringDialogOpen, setRecurringDialogOpen] = useState(false);
  const [editingRecurring, setEditingRecurring] =
    useState<RecurringScheduleItem | null>(null);
  const [generateOpen, setGenerateOpen] = useState(false);

  const { data: students } = useStudentsQuery({ page: 1, page_size: 100 });

  const range = useMemo(() => {
    if (viewMode === 'day') {
      return { fromYmd: anchorDate, toYmd: anchorDate };
    }
    if (viewMode === 'week') {
      const start = getMondayOfWeekYmd(anchorDate);
      return { fromYmd: start, toYmd: addDaysYmd(start, 6) };
    }
    const m = getMonthRange(anchorDate);
    return { fromYmd: m.gridStart, toYmd: m.gridEnd };
  }, [anchorDate, viewMode]);

  const lessonsQuery = useLessonsQuery(
    {
      from: `${range.fromYmd}T00:00:00+07:00`,
      to: `${range.toYmd}T23:59:59+07:00`,
      student_id: studentFilter || undefined,
      status: (statusFilter || undefined) as LessonStatus | undefined,
    },
    tab === 'calendar',
  );

  const recurringQuery = useAllRecurringSchedulesQuery(includeRecurringHistory);
  const pendingQuery = usePendingConfirmationQuery({
    student_id: studentFilter || undefined,
    page: 1,
    page_size: 50,
  });
  const confirmMutation = useConfirmLessonMutation();

  const lessonsByDate = useMemo(() => {
    const map = new Map<string, LessonItem[]>();
    for (const lesson of lessonsQuery.data ?? []) {
      const key = toHcmDateYmd(lesson.start_at);
      const existing = map.get(key) ?? [];
      existing.push(lesson);
      map.set(key, existing);
    }
    return map;
  }, [lessonsQuery.data]);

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

  const navigateAnchor = (direction: -1 | 1) => {
    if (viewMode === 'day') {
      setAnchorDate((prev) => addDaysYmd(prev, direction));
      return;
    }
    if (viewMode === 'week') {
      setAnchorDate((prev) => addDaysYmd(prev, direction * 7));
      return;
    }
    const [y, m] = anchorDate.split('-').map(Number);
    const nextMonth = new Date(Date.UTC(y, m - 1 + direction, 1));
    setAnchorDate(nextMonth.toISOString().slice(0, 10));
  };

  const todayYmd = toHcmDateYmd(new Date());
  const dateColumns = useMemo(
    () => buildDateList(range.fromYmd, range.toYmd),
    [range.fromYmd, range.toYmd],
  );

  const openNewLessonForDate = (ymd?: string) => {
    setCreateLessonDate(ymd ?? anchorDate);
    setCreateLessonOpen(true);
  };

  return (
    <div className="space-y-4">
      <PageHeader
        eyebrow="QUẢN LÝ LỊCH DẠY"
        title="Lịch dạy"
        description="Theo dõi lịch dạy theo ngày, tuần, tháng và quản lý lịch cố định."
      />

      <div className="mt-3 mb-5 flex flex-wrap gap-0" role="tablist">
        <button
          type="button"
          role="tab"
          aria-selected={tab === 'calendar'}
          onClick={() => setTab('calendar')}
          className={
            tab === 'calendar'
              ? 'z-[1] -mr-[2px] border-2 border-border bg-primary px-4 py-2 text-xs font-bold text-[#2d2540] shadow-[3px_3px_0_var(--border)] cursor-pointer'
              : '-mr-[2px] border-2 border-border bg-card px-4 py-2 text-xs font-bold text-foreground cursor-pointer'
          }
        >
          Lịch dạy
        </button>
        <button
          type="button"
          role="tab"
          aria-selected={tab === 'pending'}
          onClick={() => setTab('pending')}
          className={
            tab === 'pending'
              ? 'z-[1] -mr-[2px] border-2 border-border bg-primary px-4 py-2 text-xs font-bold text-[#2d2540] shadow-[3px_3px_0_var(--border)] cursor-pointer inline-flex items-center gap-1.5'
              : '-mr-[2px] border-2 border-border bg-card px-4 py-2 text-xs font-bold text-foreground cursor-pointer inline-flex items-center gap-1.5'
          }
        >
          Cần xác nhận
          {(pendingQuery.data?.total ?? 0) > 0 && (
            <span className="inline-flex h-4 min-w-4 items-center justify-center border border-border bg-pink px-1 text-[10px] font-extrabold text-[#2d2540]">
              {pendingQuery.data?.total}
            </span>
          )}
        </button>
        <button
          type="button"
          role="tab"
          aria-selected={tab === 'recurring'}
          onClick={() => setTab('recurring')}
          className={
            tab === 'recurring'
              ? 'z-[1] border-2 border-border bg-primary px-4 py-2 text-xs font-bold text-[#2d2540] shadow-[3px_3px_0_var(--border)] cursor-pointer'
              : 'border-2 border-border bg-card px-4 py-2 text-xs font-bold text-foreground cursor-pointer'
          }
        >
          Lịch cố định
        </button>
      </div>

      {tab === 'calendar' ? (
        <div>
          <div className="my-4 flex flex-wrap items-center gap-2.5">
            <Button
              type="button"
              variant="secondary"
              size="sm"
              onClick={() => navigateAnchor(-1)}
              aria-label="Khoảng trước"
            >
              <ChevronLeft className="size-4" aria-hidden="true" />
            </Button>
            <Button
              type="button"
              variant="secondary"
              size="sm"
              onClick={() => setAnchorDate(todayYmd)}
            >
              Hôm nay
            </Button>
            <Button
              type="button"
              variant="secondary"
              size="sm"
              onClick={() => navigateAnchor(1)}
              aria-label="Khoảng sau"
            >
              <ChevronRight className="size-4" aria-hidden="true" />
            </Button>

            <Input
              type="date"
              value={anchorDate}
              onChange={(e) => {
                if (e.target.value) setAnchorDate(e.target.value);
              }}
              className="h-9 w-[150px] bg-white px-2.5 py-1.5 text-xs"
            />

            <div className="w-[110px]">
              <SelectDropdown
                value={viewMode}
                onChange={(val) => setViewMode(val as ViewMode)}
                options={VIEW_MODE_OPTIONS}
              />
            </div>

            <div className="w-[175px]">
              <SelectDropdown
                value={studentFilter}
                onChange={setStudentFilter}
                options={studentOptions}
                placeholder="Tất cả học sinh"
              />
            </div>

            <div className="w-[165px]">
              <SelectDropdown
                value={statusFilter}
                onChange={setStatusFilter}
                options={STATUS_FILTER_OPTIONS}
                placeholder="Trạng thái"
              />
            </div>

            <div className="ml-auto flex flex-wrap gap-2">
              <Button
                type="button"
                size="sm"
                onClick={() => openNewLessonForDate(anchorDate)}
              >
                <Plus className="size-4" aria-hidden="true" />
                Buổi phát sinh
              </Button>
            </div>
          </div>

          <div className="mb-4 flex flex-wrap items-center gap-2">
            <LessonStatusBadge status="PENDING" />
            <LessonStatusBadge status="TAUGHT" />
            <LessonStatusBadge status="ABSENT" />
            <LessonStatusBadge status="CANCELLED" />
          </div>

          {lessonsQuery.isLoading ? (
            <LoadingState label="Đang tải lịch dạy..." />
          ) : lessonsQuery.isError ? (
            <ErrorState
              message="Không thể tải danh sách lịch dạy."
              onRetry={() => lessonsQuery.refetch()}
            />
          ) : viewMode === 'day' ? (
            <DataTable
              caption={`Lịch dạy ngày ${formatHcmDateVi(anchorDate)}`}
              rows={lessonsByDate.get(anchorDate) ?? []}
              rowKey={(row) => row.id}
              columns={[
                {
                  key: 'time',
                  header: 'Giờ',
                  render: (row) => (
                    <span className="font-bold whitespace-nowrap">
                      {toHcmTimeHm(row.start_at)}–{toHcmTimeHm(row.end_at)}
                    </span>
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
                  header: 'Phí',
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
                    <Button
                      type="button"
                      size="sm"
                      variant="secondary"
                      onClick={() => setSelectedLessonId(row.id)}
                    >
                      Chi tiết
                    </Button>
                  ),
                },
              ]}
              emptyState={
                <EmptyState
                  framed={false}
                  title="Không có buổi học"
                  description={`Chưa có buổi học nào vào ${formatHcmDateVi(anchorDate)}.`}
                  action={
                    <Button
                      type="button"
                      size="sm"
                      onClick={() => openNewLessonForDate(anchorDate)}
                    >
                      <Plus className="size-4" aria-hidden="true" />
                      Buổi phát sinh
                    </Button>
                  }
                />
              }
            />
          ) : (
            <div className="overflow-x-auto pb-1">
              <div className="grid min-w-[720px] grid-cols-7 border-2 border-border bg-card shadow-[5px_5px_0_var(--pink)] overflow-hidden">
                {['T2', 'T3', 'T4', 'T5', 'T6', 'T7', 'CN'].map((d) => (
                  <div
                    key={d}
                    className="border-b-2 border-border bg-primary py-2.5 px-1 text-center text-xs font-bold text-[#2d2540]"
                  >
                    {d}
                  </div>
                ))}

                {dateColumns.map((ymd) => {
                  const items = lessonsByDate.get(ymd) ?? [];
                  const isToday = ymd === todayYmd;
                  const inCurrentMonth =
                    viewMode === 'week' || ymd.slice(0, 7) === anchorDate.slice(0, 7);

                  return (
                    <div
                      key={ymd}
                      className={`min-w-0 border-r border-b border-border p-[7px] [&:nth-child(7n)]:border-r-0 ${
                        viewMode === 'week' ? 'min-h-[330px]' : 'min-h-[116px]'
                      } ${
                        isToday
                          ? 'bg-[color-mix(in_srgb,var(--mint)_14%,var(--card))]'
                          : ''
                      } ${!inCurrentMonth ? 'opacity-50' : ''}`}
                    >
                      <div className="flex items-center justify-between text-xs font-extrabold">
                        <span>
                          {Number(ymd.slice(8, 10))}
                          {viewMode === 'week' ? `/${ymd.slice(5, 7)}` : ''}
                        </span>
                        <button
                          type="button"
                          onClick={() => openNewLessonForDate(ymd)}
                          aria-label={`Thêm lịch ${ymd}`}
                          className="cursor-pointer px-1 text-xs font-bold text-foreground hover:text-pink-strong"
                        >
                          +
                        </button>
                      </div>

                      {items.map((lesson) => (
                        <button
                          key={lesson.id}
                          type="button"
                          onClick={() => setSelectedLessonId(lesson.id)}
                          className={`my-[5px] block w-full cursor-pointer border-[1.5px] border-border px-1.5 py-[5px] text-left text-[10px] leading-[1.4] font-semibold text-[#2d2540] break-words ${
                            EVENT_TONE[lesson.status]
                          }`}
                        >
                          {toHcmTimeHm(lesson.start_at)}–{toHcmTimeHm(lesson.end_at)}
                          <br />
                          {lesson.student_name ?? 'Học sinh'}
                          <br />
                          {STATUS_TEXT[lesson.status]}
                        </button>
                      ))}
                    </div>
                  );
                })}
              </div>
            </div>
          )}
        </div>
      ) : tab === 'pending' ? (
        <div>
          <div className="my-4 flex flex-wrap items-center gap-2.5">
            <div className="w-[185px]">
              <SelectDropdown
                value={studentFilter}
                onChange={setStudentFilter}
                options={studentOptions}
                placeholder="Tất cả học sinh"
              />
            </div>
            <span className="text-xs text-muted-foreground">
              Các buổi học đã qua giờ kết thúc nhưng chưa xác nhận Đã dạy hoặc Nghỉ học.
            </span>
          </div>

          {pendingQuery.isLoading ? (
            <LoadingState label="Đang tải buổi cần xác nhận..." />
          ) : pendingQuery.isError ? (
            <ErrorState
              message="Không thể tải danh sách buổi cần xác nhận."
              onRetry={() => pendingQuery.refetch()}
            />
          ) : (
            <DataTable
              caption="Danh sách buổi học cần xác nhận"
              rows={pendingQuery.data?.items ?? []}
              rowKey={(row) => row.id}
              columns={[
                {
                  key: 'date',
                  header: 'Ngày học',
                  render: (row) => (
                    <span className="font-bold">
                      {formatHcmDateVi(row.start_at)}
                    </span>
                  ),
                },
                {
                  key: 'time',
                  header: 'Khung giờ',
                  render: (row) =>
                    `${toHcmTimeHm(row.start_at)}–${toHcmTimeHm(row.end_at)}`,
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
                  header: 'Học phí',
                  render: (row) => (
                    <span className="font-bold tabular-nums">
                      {formatVnd(row.applied_fee)}
                    </span>
                  ),
                },
                {
                  key: 'actions',
                  header: 'Thao tác',
                  render: (row) => (
                    <div className="flex flex-wrap gap-1.5">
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
                        Nghỉ học
                      </Button>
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
                  title="Không có buổi cần xác nhận"
                  description="Tất cả các buổi học đã qua giờ đều đã được xác nhận."
                />
              }
            />
          )}
        </div>
      ) : (
        <div>
          <div className="my-4 flex flex-wrap items-center gap-2.5">
            <Button
              type="button"
              size="sm"
              onClick={() => {
                setEditingRecurring(null);
                setRecurringDialogOpen(true);
              }}
            >
              <CalendarPlus className="size-4" aria-hidden="true" />
              Thêm lịch cố định
            </Button>
            <Button
              type="button"
              size="sm"
              variant="secondary"
              className="bg-mint text-[#2d2540] hover:bg-mint/90"
              onClick={() => setGenerateOpen(true)}
            >
              <Sparkles className="size-4" aria-hidden="true" />
              Tạo buổi theo lịch mẫu
            </Button>
            <label className="ml-auto inline-flex cursor-pointer items-center gap-2 text-xs font-semibold">
              <input
                type="checkbox"
                checked={includeRecurringHistory}
                onChange={(e) => setIncludeRecurringHistory(e.target.checked)}
                className="h-4 w-4 border-2 border-border accent-primary"
              />
              Hiện lịch sử phiên bản cũ
            </label>
          </div>

          {recurringQuery.isLoading ? (
            <LoadingState label="Đang tải lịch cố định..." />
          ) : recurringQuery.isError ? (
            <ErrorState
              message="Không thể tải danh sách lịch cố định."
              onRetry={() => recurringQuery.refetch()}
            />
          ) : (
            <DataTable
              caption="Danh sách lịch cố định"
              rows={recurringQuery.data ?? []}
              rowKey={(row) => row.id}
              columns={[
                {
                  key: 'student',
                  header: 'Học sinh',
                  render: (row) => (
                    <span className="font-bold">
                      {row.student_name ?? row.student_id}
                    </span>
                  ),
                },
                {
                  key: 'weekday',
                  header: 'Thứ',
                  render: (row) => formatWeekday(row.weekday),
                },
                {
                  key: 'time',
                  header: 'Khung giờ',
                  render: (row) =>
                    `${row.start_time.slice(0, 5)}–${row.end_time.slice(0, 5)}`,
                },
                {
                  key: 'validity',
                  header: 'Hiệu lực',
                  render: (row) => (
                    <div>
                      <span>{row.valid_from}</span>
                      <small className="block text-[11px] text-muted-foreground">
                        đến {row.valid_to ? row.valid_to : 'không giới hạn'}
                      </small>
                    </div>
                  ),
                },
                {
                  key: 'status',
                  header: 'Trạng thái',
                  render: (row) => {
                    const isActive = !row.valid_to || row.valid_to > todayYmd;
                    return (
                      <Badge tone={isActive ? 'mint' : 'neutral'}>
                        {isActive ? 'Đang áp dụng' : 'Kết thúc'}
                      </Badge>
                    );
                  },
                },
                {
                  key: 'actions',
                  header: 'Thao tác',
                  render: (row) => {
                    const isActive = !row.valid_to || row.valid_to > todayYmd;
                    return isActive ? (
                      <Button
                        type="button"
                        size="sm"
                        variant="secondary"
                        onClick={() => {
                          setEditingRecurring(row);
                          setRecurringDialogOpen(true);
                        }}
                      >
                        <Pencil className="size-3.5" aria-hidden="true" />
                        Sửa
                      </Button>
                    ) : (
                      '—'
                    );
                  },
                },
              ]}
              emptyState={
                <EmptyState
                  framed={false}
                  title="Chưa có lịch cố định"
                  description="Thiết lập lịch cố định hàng tuần cho từng học sinh để sinh buổi học nhanh chóng."
                  action={
                    <Button
                      type="button"
                      size="sm"
                      onClick={() => {
                        setEditingRecurring(null);
                        setRecurringDialogOpen(true);
                      }}
                    >
                      <CalendarPlus className="size-4" aria-hidden="true" />
                      Thêm lịch cố định
                    </Button>
                  }
                />
              }
            />
          )}
        </div>
      )}

      <CreateManualLessonDialog
        open={createLessonOpen}
        onOpenChange={setCreateLessonOpen}
        defaultDate={createLessonDate ?? anchorDate}
        defaultStudentId={studentFilter || undefined}
      />

      <LessonDetailDialog
        lessonId={selectedLessonId}
        onClose={() => setSelectedLessonId(null)}
      />

      <RecurringScheduleDialog
        open={recurringDialogOpen}
        onOpenChange={setRecurringDialogOpen}
        editingItem={editingRecurring}
      />

      <GenerateLessonsDialog
        open={generateOpen}
        onOpenChange={setGenerateOpen}
        defaultStudentId={studentFilter || undefined}
      />
    </div>
  );
}
