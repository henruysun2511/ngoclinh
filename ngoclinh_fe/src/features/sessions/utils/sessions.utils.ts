export function getMonthBoundsIso(ym: string): { from: string; to: string } {
  const [y, m] = ym.split('-').map(Number);
  const start = new Date(Date.UTC(y, m - 1, 1));
  const end = new Date(Date.UTC(y, m, 0));
  return {
    from: `${start.toISOString().slice(0, 10)}T00:00:00+07:00`,
    to: `${end.toISOString().slice(0, 10)}T23:59:59+07:00`,
  };
}
