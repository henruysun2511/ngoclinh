'use client';

import { useState } from 'react';
import { Check, CheckCheck, RefreshCw } from 'lucide-react';
import { PageHeader } from '@/components/common/page-header';
import {
  EmptyState,
  ErrorState,
  LoadingState,
} from '@/components/common/states';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { SelectDropdown } from '@/components/ui/select';
import {
  formatHcmDateVi,
  toHcmTimeHm,
} from '@/features/schedule/components/lesson-status-badge';
import {
  useMarkAllNotificationsReadMutation,
  useMarkNotificationReadMutation,
  useNotificationsQuery,
  useSyncRemindersMutation,
} from '../queries/useNotificationsQuery';
import type {
  NotificationItem,
  NotificationType,
} from '../types/notifications.types';
import { NotificationActionDialog } from './notification-action-dialog';

import { READ_OPTIONS, TYPE_OPTIONS } from '../constant/notifications.constant';
import { getNoticeSymbol } from '../utils/notifications.utils';

export function NotificationsView() {
  const [typeFilter, setTypeFilter] = useState('');
  const [readFilter, setReadFilter] = useState('');
  const [dateFilter, setDateFilter] = useState('');
  const [selectedNotification, setSelectedNotification] =
    useState<NotificationItem | null>(null);

  const listQuery = useNotificationsQuery({
    type: (typeFilter || undefined) as NotificationType | undefined,
    read:
      readFilter === 'unread'
        ? false
        : readFilter === 'read'
          ? true
          : undefined,
    from: dateFilter || undefined,
    to: dateFilter || undefined,
    page: 1,
    page_size: 50,
  });

  const syncMutation = useSyncRemindersMutation();
  const markReadMutation = useMarkNotificationReadMutation();
  const markAllMutation = useMarkAllNotificationsReadMutation();

  const items = listQuery.data?.items ?? [];
  const markingId = markReadMutation.isPending
    ? markReadMutation.variables
    : undefined;

  return (
    <div className="space-y-4">
      <PageHeader
        eyebrow="NHẮC NHỞ & THÔNG BÁO"
        title="Thông báo"
        description="Những lời nhắc để không bỏ sót việc cần làm."
      />

      <div className="my-4 flex flex-wrap items-center gap-2.5">
        <div className="w-[170px]">
          <SelectDropdown
            value={typeFilter}
            onChange={setTypeFilter}
            options={TYPE_OPTIONS}
            placeholder="Tất cả loại"
          />
        </div>
        <div className="w-[140px]">
          <SelectDropdown
            value={readFilter}
            onChange={setReadFilter}
            options={READ_OPTIONS}
            placeholder="Tất cả"
          />
        </div>
        <Input
          type="date"
          value={dateFilter}
          onChange={(e) => setDateFilter(e.target.value)}
          className="h-9 w-[150px] bg-white px-2.5 py-1.5 text-xs"
          aria-label="Lọc theo ngày"
        />

        <div className="ml-auto flex flex-wrap gap-2">
          <Button
            type="button"
            size="sm"
            variant="secondary"
            className="bg-mint text-[#2d2540] hover:bg-mint/90"
            loading={markAllMutation.isPending}
            onClick={() => markAllMutation.mutate()}
          >
            <CheckCheck className="size-3.5" aria-hidden="true" />
            Đọc tất cả
          </Button>
          <Button
            type="button"
            size="sm"
            variant="secondary"
            loading={syncMutation.isPending}
            onClick={() => syncMutation.mutate()}
          >
            <RefreshCw className="size-3.5" aria-hidden="true" />
            Kiểm tra nhắc nhở
          </Button>
        </div>
      </div>

      <Card tone="mint" className="p-[18px]">
        <h2 className="mb-3 text-[19px] font-extrabold">Hộp thư thông báo</h2>

        {listQuery.isLoading ? (
          <LoadingState label="Đang tải thông báo..." />
        ) : listQuery.isError ? (
          <ErrorState
            message="Không thể tải danh sách thông báo."
            onRetry={() => listQuery.refetch()}
          />
        ) : items.length === 0 ? (
          <EmptyState
            framed={false}
            title="Không có thông báo phù hợp"
            description="Khi đến thời điểm nhắc lịch dạy, xác nhận buổi học hoặc công nợ, thông báo sẽ hiện tại đây."
          />
        ) : (
          <div>
            {items.map((n) => {
              const iconMeta = getNoticeSymbol(n.type);
              const isRead = Boolean(n.read_at);
              return (
                <div
                  key={n.id}
                  className={`flex flex-wrap items-center gap-3 border-b border-border/15 py-3.5 last:border-b-0 ${
                    !isRead ? 'border-l-[5px] border-l-[#b8326a] pl-3' : ''
                  }`}
                >
                  <span
                    className={`inline-grid h-9 w-9 shrink-0 place-items-center rounded-full border-2 border-border text-sm font-extrabold text-[#2d2540] ${iconMeta.bgClass}`}
                  >
                    {iconMeta.symbol}
                  </span>

                  <div className="min-w-0 flex-1">
                    <b className="block text-sm font-extrabold">{n.title}</b>
                    <small className="block text-xs text-muted-foreground">
                      {n.body}
                    </small>
                    <small className="block text-[11px] text-muted-foreground">
                      {formatHcmDateVi(n.sent_at ?? n.created_at)} ·{' '}
                      {toHcmTimeHm(n.sent_at ?? n.created_at)}
                    </small>
                  </div>

                  <div className="flex flex-wrap items-center gap-2">
                    {isRead ? (
                      <Badge tone="neutral">Đã đọc</Badge>
                    ) : (
                      <Badge tone="pink">Mới</Badge>
                    )}

                    <Button
                      type="button"
                      size="sm"
                      onClick={() => {
                        setSelectedNotification(n);
                        if (!isRead) markReadMutation.mutate(n.id);
                      }}
                    >
                      Mở
                    </Button>

                    {!isRead && (
                      <Button
                        type="button"
                        size="sm"
                        variant="secondary"
                        loading={markingId === n.id}
                        onClick={() => markReadMutation.mutate(n.id)}
                      >
                        <Check className="size-3.5" aria-hidden="true" />
                        Đã đọc
                      </Button>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </Card>

      {selectedNotification && (
        <NotificationActionDialog
          key={selectedNotification.id}
          notification={selectedNotification}
          onClose={() => setSelectedNotification(null)}
        />
      )}
    </div>
  );
}
