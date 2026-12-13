import { EmptyState, TableSkeleton } from './states';

export interface Column<T> {
  key: string;
  header: string;
  render: (row: T) => React.ReactNode;
}

export function DataTable<T>({
  columns,
  rows,
  rowKey,
  caption,
  loading = false,
  emptyState,
}: {
  columns: Column<T>[];
  rows: T[];
  rowKey: (row: T) => string;
  caption: string;
  loading?: boolean;
  emptyState?: React.ReactNode;
}) {
  if (loading) {
    return (
      <TableSkeleton
        columns={columns.map((column) => column.header)}
        label={caption}
      />
    );
  }

  return (
    <div className="overflow-x-auto border-2 bg-card shadow-paper-mint">
      <table className="w-full min-w-[660px] border-collapse text-left text-[13px]">
        <caption className="sr-only">{caption}</caption>
        <thead>
          <tr>
            {columns.map((column) => (
              <th
                key={column.key}
                scope="col"
                className="border-b-2 bg-primary px-3 py-[11px] text-[11px] font-extrabold whitespace-nowrap uppercase"
              >
                {column.header}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {rows.length ? (
            rows.map((row) => (
              <tr
                key={rowKey(row)}
                className="border-b-2 border-dashed border-pink/25 last:border-0"
              >
                {columns.map((column) => (
                  <td
                    key={column.key}
                    className="px-3 py-[11px] align-middle"
                  >
                    {column.render(row)}
                  </td>
                ))}
              </tr>
            ))
          ) : (
            <tr>
              <td colSpan={columns.length}>
                {emptyState ?? <EmptyState framed={false} />}
              </td>
            </tr>
          )}
        </tbody>
      </table>
    </div>
  );
}
