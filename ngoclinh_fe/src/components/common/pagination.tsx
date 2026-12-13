import { ChevronLeft, ChevronRight } from 'lucide-react';
import { Button } from '@/components/ui/button';
export function Pagination({
  page,
  pageSize,
  total,
  onPageChange,
}: {
  page: number;
  pageSize: number;
  total: number;
  onPageChange: (page: number) => void;
}) {
  const pages = Math.max(1, Math.ceil(total / pageSize));
  return (
    <nav
      aria-label="Phân trang"
      className="mt-5 flex flex-wrap items-center justify-between gap-3 text-xs text-muted-foreground"
    >
      <p>
        {total} kết quả · Trang {page}/{pages}
      </p>
      <div className="flex gap-2">
        <Button
          variant="secondary"
          size="sm"
          aria-label="Trang trước"
          disabled={page <= 1}
          onClick={() => onPageChange(page - 1)}
        >
          <ChevronLeft />
          Trước
        </Button>
        <Button
          variant="secondary"
          size="sm"
          aria-label="Trang sau"
          disabled={page >= pages}
          onClick={() => onPageChange(page + 1)}
        >
          Sau
          <ChevronRight />
        </Button>
      </div>
    </nav>
  );
}
