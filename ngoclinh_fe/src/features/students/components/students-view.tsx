'use client';

import Link from 'next/link';
import { useState } from 'react';
import { Coins, Eye, Pencil, Plus } from 'lucide-react';
import { DataTable, type Column } from '@/components/common/data-table';
import { PageHeader } from '@/components/common/page-header';
import { Pagination } from '@/components/common/pagination';
import { EmptyState, ErrorState } from '@/components/common/states';
import { Button, buttonVariants } from '@/components/ui/button';
import { useStudentsFilter } from '../hooks/useStudentsFilter';
import { useStudentsQuery } from '../queries/useStudentsQuery';
import type { Student } from '../types/student.types';
import { StudentFeeDialog } from './student-fee-dialog';
import { StudentFormDialog } from './student-form-dialog';
import { formatVnd, StudentStatusBadge } from './student-status-badge';

export function StudentsView() {
  const {
    searchInput,
    setSearchInput,
    statusFilter,
    setStatusFilter,
    setPage,
    queryParams,
    hasActiveFilters,
    resetFilters,
  } = useStudentsFilter(10);

  const [createOpen, setCreateOpen] = useState(false);
  const [editingStudent, setEditingStudent] = useState<Student | null>(null);
  const [feeStudent, setFeeStudent] = useState<Student | null>(null);

  const { data, isPending, error, refetch } = useStudentsQuery(queryParams);

  const columns: Column<Student>[] = [
    {
      key: 'student',
      header: 'Họ tên',
      render: (row) => (
        <div className="flex items-center gap-2.5">
          <span
            aria-hidden="true"
            className="grid size-[34px] shrink-0 place-items-center overflow-hidden rounded-full border-2 border-border bg-mint text-[13px] font-extrabold text-[#2d2540]"
          >
            {row.avatar_url ? (
              /* eslint-disable-next-line @next/next/no-img-element */
              <img
                src={row.avatar_url}
                alt={row.full_name}
                className="h-full w-full object-cover"
              />
            ) : (
              row.full_name.trim().slice(0, 1).toUpperCase() || '?'
            )}
          </span>
          <div className="grid gap-0.5">
            <span className="font-bold">{row.full_name}</span>
            <span className="text-xs text-muted-foreground">
              {[row.class_name, row.subject].filter(Boolean).join(' · ') ||
                'Chưa cập nhật lớp/môn'}
            </span>
          </div>
        </div>
      ),
    },
    {
      key: 'contact',
      header: 'Liên hệ',
      render: (row) => (
        <div className="grid gap-0.5">
          <span className="font-medium">{row.guardian_name || '—'}</span>
          <span className="text-xs text-muted-foreground">
            {row.guardian_phone || row.student_phone || 'Chưa cập nhật'}
          </span>
        </div>
      ),
    },
    {
      key: 'fee',
      header: 'Phí / buổi',
      render: (row) => (
        <span className="font-bold tabular-nums">
          {formatVnd(row.current_fee_amount)}
        </span>
      ),
    },
    {
      key: 'status',
      header: 'Trạng thái',
      render: (row) => <StudentStatusBadge status={row.current_status} />,
    },
    {
      key: 'actions',
      header: 'Thao tác',
      render: (row) => (
        <div className="flex flex-wrap gap-1.5">
          <Link
            href={`/students/${row.id}`}
            className={buttonVariants({ variant: 'secondary', size: 'sm' })}
          >
            <Eye className="size-3.5" aria-hidden="true" />
            Chi tiết
          </Link>
          <Button
            size="sm"
            variant="secondary"
            onClick={() => setEditingStudent(row)}
          >
            <Pencil className="size-3.5" aria-hidden="true" />
            Sửa
          </Button>
          <Button
            size="sm"
            variant="secondary"
            onClick={() => setFeeStudent(row)}
          >
            <Coins className="size-3.5" aria-hidden="true" />
            Mức phí
          </Button>
        </div>
      ),
    },
  ];

  return (
    <div className="grid gap-5">
      <PageHeader
        eyebrow="QUẢN LÝ HỌC SINH"
        title="Học sinh"
        description="Sổ hồ sơ, trạng thái học và mức phí theo từng bạn."
        action={
          <Button onClick={() => setCreateOpen(true)}>
            <Plus className="size-4" aria-hidden="true" />
            Thêm học sinh
          </Button>
        }
      />

      <div className="flex flex-wrap items-center gap-2.5">
        <div
          className="flex flex-wrap gap-2"
          role="group"
          aria-label="Lọc theo trạng thái học sinh"
        >
          {(
            [
              { value: 'all', label: 'Tất cả' },
              { value: 'ACTIVE', label: 'Đang học' },
              { value: 'PAUSED', label: 'Tạm nghỉ' },
              { value: 'STOPPED', label: 'Ngừng học' },
            ] as const
          ).map((item) => {
            const active = statusFilter === item.value;
            return (
              <button
                key={item.value}
                type="button"
                aria-pressed={active}
                onClick={() => setStatusFilter(item.value)}
                className={
                  active
                    ? 'rounded-[30px] border-2 border-border bg-pink px-3 py-1.5 text-xs font-bold text-foreground shadow-[3px_3px_0_var(--border)]'
                    : 'rounded-[30px] border-2 border-border bg-card px-3 py-1.5 text-xs font-medium text-foreground transition-colors hover:bg-muted'
                }
              >
                {item.label}
              </button>
            );
          })}
        </div>

        <div className="flex w-full min-w-[190px] border-2 border-border bg-white shadow-[3px_3px_0_var(--primary)] focus-within:outline-[2px] focus-within:outline-ring focus-within:outline-offset-[2px] sm:ml-auto sm:w-auto">
          <input
            type="search"
            aria-label="Tìm học sinh"
            placeholder="Tìm tên, liên hệ..."
            value={searchInput}
            onChange={(e) => setSearchInput(e.target.value)}
            className="min-w-0 flex-1 border-0 bg-white px-[11px] py-2 text-xs font-medium text-foreground outline-none! placeholder:text-muted-foreground"
          />
          <span
            aria-hidden="true"
            className="border-l-2 border-border bg-pink px-2.5 py-2 text-xs font-bold text-[#2d2540]"
          >
            Tìm
          </span>
        </div>
      </div>

      {error ? (
        <ErrorState message={error.message} onRetry={() => void refetch()} />
      ) : (
        <>
          <DataTable
            columns={columns}
            rows={data?.items ?? []}
            rowKey={(row) => row.id}
            caption="Danh sách học sinh"
            loading={isPending}
            emptyState={
              hasActiveFilters ? (
                <EmptyState
                  framed={false}
                  variant="search"
                  title="Không tìm thấy kết quả"
                  description="Không có học sinh nào phù hợp với từ khóa hoặc bộ lọc đang chọn."
                  note="Thử một từ khóa khác nhé!"
                  action={
                    <Button variant="secondary" onClick={resetFilters}>
                      Xem tất cả học sinh
                    </Button>
                  }
                />
              ) : (
                <EmptyState
                  framed={false}
                  variant="empty"
                  title="Chưa có học sinh"
                  description="Sổ học sinh đang trống. Thêm học sinh đầu tiên để bắt đầu quản lý lịch dạy và học phí."
                  note="Bắt đầu từ trang đầu tiên!"
                  action={
                    <Button onClick={() => setCreateOpen(true)}>
                      <Plus className="size-4" aria-hidden="true" />
                      Thêm học sinh
                    </Button>
                  }
                />
              )
            }
          />

          {data && data.total > 0 && (
            <Pagination
              page={data.page}
              pageSize={data.page_size}
              total={data.total}
              onPageChange={setPage}
            />
          )}
        </>
      )}

      <StudentFormDialog open={createOpen} onOpenChange={setCreateOpen} />

      {editingStudent && (
        <StudentFormDialog
          key={`edit-${editingStudent.id}-${editingStudent.row_version}`}
          open={!!editingStudent}
          onOpenChange={(open) => !open && setEditingStudent(null)}
          student={editingStudent}
        />
      )}

      {feeStudent && (
        <StudentFeeDialog
          key={`fee-${feeStudent.id}-${feeStudent.row_version}`}
          open={!!feeStudent}
          onOpenChange={(open) => !open && setFeeStudent(null)}
          student={feeStudent}
        />
      )}
    </div>
  );
}
