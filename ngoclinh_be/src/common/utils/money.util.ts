/**
 * Tiện ích chuyển đổi tiền VND nguyên đồng (bigint ↔ string).
 * Tránh mất độ chính xác số nguyên lớn trên JavaScript.
 */
export function parseVndAmount(value: string | number | bigint): bigint {
  if (typeof value === 'bigint') return value;
  if (typeof value === 'number' && !Number.isSafeInteger(value)) {
    throw new Error('Số tiền dạng number phải là số nguyên an toàn');
  }
  const str = String(value).trim();
  if (!/^-?\d+$/.test(str)) {
    throw new Error(`Số tiền VND không hợp lệ: "${value}"`);
  }
  return BigInt(str);
}

export function formatVndAmount(
  value: string | number | bigint | null | undefined,
): string {
  if (value === null || value === undefined) return '0';
  return parseVndAmount(value).toString();
}
