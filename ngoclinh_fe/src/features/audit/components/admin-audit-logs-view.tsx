'use client';

import { useState } from 'react';
import { Eye, RotateCcw, Search } from 'lucide-react';
import { DataTable, type Column } from '@/components/common/data-table';
import { PageHeader } from '@/components/common/page-header';
import { Pagination } from '@/components/common/pagination';
import {
  EmptyState,
  ErrorState,
  LoadingState,
} from '@/components/common/states';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Dialog } from '@/components/ui/dialog';
import { Input } from '@/components/ui/input';
import { SelectDropdown } from '@/components/ui/select';
import {
  formatHcmDateVi,
  toHcmTimeHm,
} from '@/features/schedule/components/lesson-status-badge';
import {
  useAuditActorsQuery,
  useAuditLogsQuery,
} from '../queries/useAuditQuery';
import type {
  AuditAction,
  AuditLogItem,
  AuditModuleName,
} from '../types/audit.types';

import { ACTION_OPTIONS, MODULE_OPTIONS } from '../constant/audit.constant';
import {
  getActionLabel,
  getActionTone,
  getModuleLabel,
} from '../utils/audit.utils';

export function AdminAuditLogsView() {
  const [q, setQ] = useState('');
  const [moduleFilter, setModuleFilter] = useState<'' | AuditModuleName>('');
  const [actionFilter, setActionFilter] = useState<'' | AuditAction>('');
  const [actorFilter, setActorFilter] = useState('');
  const [fromDate, setFromDate] = useState('');
  const [toDate, setToDate] = useState('');
  const [page, setPage] = useState(1);
  const [selectedLog, setSelectedLog] = useState<AuditLogItem | null>(null);

  const actorsQuery = useAuditActorsQuery(true);
  const logsQuery = useAuditLogsQuery({
    q: q.trim() || undefined,
    module: moduleFilter || undefined,
    action: actionFilter || undefined,
    actor_id: actorFilter || undefined,
    from: fromDate || undefined,
    to: toDate || undefined,
    page,
    page_size: 15,
  });

  const actors = actorsQuery.data ?? [];
  const data = logsQuery.data;

  function resetFilters() {
    setQ('');
    setModuleFilter('');
    setActionFilter('');
    setActorFilter('');
    setFromDate('');
    setToDate('');
    setPage(1);
  }

  const columns: Column<AuditLogItem>[] = [
    {
      key: 'created_at',
      header: 'Thời gian',
      render: (row) => (
        <div className="whitespace-nowrap text-xs">
          <b className="block font-extrabold">
            {formatHcmDateVi(row.created_at)}
          </b>
          <span className="text-muted-foreground">
            {toHcmTimeHm(row.created_at)}
          </span>
        </div>
      ),
    },
    {
      key: 'actor',
      header: 'Người thực hiện',
      render: (row) => (
        <div>
          <b className="block text-xs font-extrabold">
            {row.actor_name || 'Hệ thống'}
          </b>
          <span className="text-[11px] text-muted-foreground">
            {row.actor_role === 'admin'
              ? 'Admin'
              : row.actor_role === 'tutor'
                ? 'Gia sư'
                : '—'}
          </span>
        </div>
      ),
    },
    {
      key: 'module',
      header: 'Module / Hành động',
      render: (row) => (
        <div className="flex flex-wrap items-center gap-1.5">
          <Badge tone="neutral">{getModuleLabel(row.module)}</Badge>
          <Badge tone={getActionTone(row.action)}>
            {getActionLabel(row.action)}
          </Badge>
        </div>
      ),
    },
    {
      key: 'summary',
      header: 'Nội dung thao tác',
      render: (row) => (
        <span className="block max-w-[360px] text-xs font-medium">
          {row.summary}
        </span>
      ),
    },
    {
      key: 'actions',
      header: 'Thao tác',
      render: (row) => (
        <Button
          type="button"
          size="sm"
          variant="secondary"
          onClick={() => setSelectedLog(row)}
        >
          <Eye className="size-3.5" />
          Chi tiết
        </Button>
      ),
    },
  ];

  return (
    <div className="space-y-5">
      <PageHeader
        eyebrow="QUẢN TRỊ · NHẬT KÝ HỆ THỐNG"
        title="Audit Log"
        description="Theo dõi lịch sử thao tác quan trọng, thay đổi dữ liệu và truy vết bảo mật toàn hệ thống."
      />

      <div className="flex flex-wrap items-center gap-2.5">
        <div className="relative min-w-[200px] flex-1">
          <Search className="pointer-events-none absolute top-1/2 left-2.5 size-4 -translate-y-1/2 text-muted-foreground" />
          <Input
            value={q}
            onChange={(e) => {
              setQ(e.target.value);
              setPage(1);
            }}
            placeholder="Tìm mô tả, tên người thao tác, ID..."
            className="h-9 bg-white pl-8 text-xs"
          />
        </div>

        <div className="w-[155px]">
          <SelectDropdown
            value={moduleFilter}
            onChange={(v) => {
              setModuleFilter(v as '' | AuditModuleName);
              setPage(1);
            }}
            options={MODULE_OPTIONS}
          />
        </div>

        <div className="w-[165px]">
          <SelectDropdown
            value={actionFilter}
            onChange={(v) => {
              setActionFilter(v as '' | AuditAction);
              setPage(1);
            }}
            options={ACTION_OPTIONS}
          />
        </div>

        <div className="w-[175px]">
          <SelectDropdown
            value={actorFilter}
            onChange={(v) => {
              setActorFilter(v);
              setPage(1);
            }}
            options={[
              { value: '', label: 'Mọi tài khoản' },
              ...actors.map((a) => ({
                value: a.id,
                label: `${a.full_name} (${a.role === 'admin' ? 'Admin' : 'Gia sư'})`,
              })),
            ]}
          />
        </div>

        <Input
          type="date"
          aria-label="Từ ngày"
          value={fromDate}
          onChange={(e) => {
            setFromDate(e.target.value);
            setPage(1);
          }}
          className="h-9 w-[145px] bg-white px-2.5 text-xs"
        />

        <Input
          type="date"
          aria-label="Đến ngày"
          value={toDate}
          onChange={(e) => {
            setToDate(e.target.value);
            setPage(1);
          }}
          className="h-9 w-[145px] bg-white px-2.5 text-xs"
        />

        <Button
          type="button"
          size="sm"
          variant="secondary"
          onClick={resetFilters}
        >
          <RotateCcw className="size-3.5" />
          Đặt lại
        </Button>
      </div>

      {logsQuery.isLoading ? (
        <LoadingState label="Đang tải nhật ký hệ thống..." />
      ) : logsQuery.isError ? (
        <ErrorState
          message="Không thể tải nhật ký hệ thống."
          onRetry={() => void logsQuery.refetch()}
        />
      ) : (
        <>
          <DataTable
            caption="Nhật ký thao tác hệ thống"
            rows={data?.items ?? []}
            rowKey={(row) => row.id}
            columns={columns}
            emptyState={
              <EmptyState
                framed={false}
                title="Chưa có bản ghi nhật ký nào"
                description="Các thao tác quan trọng trong hệ thống sẽ được ghi nhận tại đây."
              />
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

      <Dialog
        open={Boolean(selectedLog)}
        onOpenChange={(open) => {
          if (!open) setSelectedLog(null);
        }}
        wide
        code="CHI TIẾT AUDIT LOG"
        title={selectedLog?.summary ?? 'Chi tiết nhật ký'}
        footer={
          <Button variant="secondary" onClick={() => setSelectedLog(null)}>
            Đóng
          </Button>
        }
      >
        {selectedLog && (
          <div className="space-y-4 text-xs">
            <div className="grid grid-cols-1 gap-2 border-2 border-border bg-cream p-3 sm:grid-cols-2">
              <div>
                <span className="text-muted-foreground">Người thực hiện: </span>
                <b>{selectedLog.actor_name || 'Hệ thống'}</b>
              </div>
              <div>
                <span className="text-muted-foreground">Thời gian: </span>
                <b>
                  {formatHcmDateVi(selectedLog.created_at)}{' '}
                  {toHcmTimeHm(selectedLog.created_at)}
                </b>
              </div>
              <div>
                <span className="text-muted-foreground">Module / Action: </span>
                <b>
                  {getModuleLabel(selectedLog.module)} ·{' '}
                  {getActionLabel(selectedLog.action)}
                </b>
              </div>
              <div>
                <span className="text-muted-foreground">Đối tượng: </span>
                <b>
                  {selectedLog.entity_type}
                  {selectedLog.entity_id ? ` (${selectedLog.entity_id})` : ''}
                </b>
              </div>
            </div>

            <div className="grid grid-cols-1 gap-3 md:grid-cols-2">
              <div className="border-2 border-border bg-white p-3">
                <b className="mb-2 block text-[11px] uppercase text-muted-foreground">
                  Trước thay đổi
                </b>
                <pre className="max-h-60 overflow-auto rounded bg-cream p-2 text-[11px]">
                  {selectedLog.before_data
                    ? JSON.stringify(selectedLog.before_data, null, 2)
                    : '— Không có dữ liệu —'}
                </pre>
              </div>
              <div className="border-2 border-border bg-white p-3">
                <b className="mb-2 block text-[11px] uppercase text-muted-foreground">
                  Sau thay đổi
                </b>
                <pre className="max-h-60 overflow-auto rounded bg-cream p-2 text-[11px]">
                  {selectedLog.after_data
                    ? JSON.stringify(selectedLog.after_data, null, 2)
                    : '— Không có dữ liệu —'}
                </pre>
              </div>
            </div>

            {selectedLog.metadata && (
              <div className="border-2 border-border bg-white p-3">
                <b className="mb-1.5 block text-[11px] uppercase text-muted-foreground">
                  Metadata
                </b>
                <pre className="overflow-auto rounded bg-cream p-2 text-[11px]">
                  {JSON.stringify(selectedLog.metadata, null, 2)}
                </pre>
              </div>
            )}
          </div>
        )}
      </Dialog>
    </div>
  );
}
