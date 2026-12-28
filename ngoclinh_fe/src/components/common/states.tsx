import { RotateCcw } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { StateArt, type StateArtKind } from './state-art';

export function EmptyState({
  variant = 'empty',
  title = 'Chưa có dữ liệu',
  description = 'Dữ liệu sẽ hiển thị tại đây khi bạn bắt đầu sử dụng.',
  note,
  action,
  framed = true,
}: {
  variant?: Exclude<StateArtKind, '404' | 'error'>;
  title?: string;
  description?: string;
  note?: string;
  action?: React.ReactNode;
  framed?: boolean;
}) {
  const content = (
    <div className="flex min-h-[290px] flex-col items-center justify-center gap-3 px-6 py-9 text-center">
      <StateArt kind={variant} className="h-auto w-[min(180px,75%)] block" />
      <h2 className="text-[clamp(20px,2.5vw,24px)] font-extrabold">{title}</h2>
      <p className="max-w-[48ch] text-sm text-muted-foreground">
        {description}
      </p>
      {note && (
        <p className="font-hand text-[22px] text-pink-strong">{note}</p>
      )}
      {action && (
        <div className="mt-2 flex flex-wrap justify-center gap-3">{action}</div>
      )}
    </div>
  );

  if (!framed) return content;

  return (
    <Card tone="mint" className="overflow-hidden">
      {content}
    </Card>
  );
}

export function LoadingState({
  label = 'Đang tải dữ liệu...',
  description = 'Hệ thống đang lấy thông tin từ sổ giảng dạy.',
  note = 'Chờ một chút nhé!',
  framed = false,
}: {
  label?: string;
  description?: string;
  note?: string;
  framed?: boolean;
}) {
  const content = (
    <div
      role="status"
      aria-live="polite"
      className="flex min-h-[280px] flex-col items-center justify-center gap-3.5 px-6 py-10 text-center"
    >
      <div className="state-spinner" aria-hidden="true" />
      <h2 className="text-[clamp(20px,2.5vw,26px)] font-extrabold">{label}</h2>
      {description && (
        <p className="max-w-[44ch] text-sm text-muted-foreground">
          {description}
        </p>
      )}
      {note && (
        <p className="font-hand text-[22px] text-pink-strong">{note}</p>
      )}
    </div>
  );

  if (!framed) return content;

  return (
    <Card tone="mint" className="overflow-hidden">
      {content}
    </Card>
  );
}

export function ErrorState({
  title = 'Ôi! Có chút trục trặc rồi.',
  message,
  note = 'Thử tải lại một chút nhé!',
  badge = 'SỰ CỐ',
  art = 'error',
  onRetry,
  action,
  framed = true,
}: {
  title?: string;
  message: string;
  note?: string;
  badge?: string;
  art?: 'error' | '404';
  onRetry?: () => void;
  action?: React.ReactNode;
  framed?: boolean;
}) {
  const content = (
    <div
      role="alert"
      className="flex min-h-[380px] flex-col items-center justify-center gap-4 px-6 py-10 text-center"
    >
      {badge && <span className="state-code text-sm">{badge}</span>}
      <StateArt kind={art} />
      <h2 className="text-[clamp(24px,3vw,34px)] font-extrabold">{title}</h2>
      <p className="max-w-[48ch] text-sm text-muted-foreground">{message}</p>
      {note && (
        <p className="font-hand text-[25px] text-pink-strong">{note}</p>
      )}
      {(onRetry || action) && (
        <div className="mt-2 flex flex-wrap justify-center gap-3">
          {onRetry && (
            <Button onClick={onRetry}>
              <RotateCcw className="size-4" aria-hidden="true" />
              Thử lại
            </Button>
          )}
          {action}
        </div>
      )}
    </div>
  );

  if (!framed) return content;

  return (
    <Card tone="pink" className="overflow-hidden">
      {content}
    </Card>
  );
}

export function Skeleton({
  width = '100%',
  variant = 'line',
  className = '',
}: {
  width?: string;
  variant?: 'line' | 'big' | 'circle';
  className?: string;
}) {
  const variantClass = variant === 'line' ? '' : variant;
  return (
    <span
      aria-hidden="true"
      className={`state-skeleton ${variantClass} ${className}`.trim()}
      style={variant === 'circle' ? undefined : { width }}
    />
  );
}

export function StatsSkeleton({ count = 4 }: { count?: number }) {
  return (
    <div
      aria-busy="true"
      aria-label="Đang tải các chỉ số"
      className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4"
    >
      {Array.from({ length: count }).map((_, index) => (
        <div
          key={index}
          className="min-h-[125px] border-2 bg-card p-5 shadow-paper-pink"
        >
          <Skeleton variant="circle" />
          <Skeleton variant="big" width="64%" />
          <Skeleton width="80%" />
        </div>
      ))}
    </div>
  );
}

export function TableSkeleton({
  columns,
  rows = 4,
  label = 'Đang tải danh sách',
}: {
  columns: string[];
  rows?: number;
  label?: string;
}) {
  return (
    <div
      aria-busy="true"
      aria-label={label}
      className="overflow-x-auto border-2 bg-card shadow-paper-mint"
    >
      <table className="w-full min-w-[600px] border-collapse text-left text-sm">
        <thead>
          <tr>
            {columns.map((header) => (
              <th
                key={header}
                scope="col"
                className="border-b-2 bg-primary px-4 py-3 font-bold"
              >
                {header}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {Array.from({ length: rows }).map((_, rowIndex) => (
            <tr
              key={rowIndex}
              className="border-b-2 border-dashed border-pink/25 last:border-0"
            >
              {columns.map((header, colIndex) => (
                <td key={header} className="px-4 py-4">
                  {colIndex === 0 ? (
                    <div className="flex items-center gap-2.5">
                      <Skeleton variant="circle" />
                      <div className="grid flex-1 gap-2">
                        <Skeleton width="90%" />
                        <Skeleton width="62%" />
                      </div>
                    </div>
                  ) : (
                    <Skeleton width={colIndex === 1 ? '75%' : '68%'} />
                  )}
                </td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
