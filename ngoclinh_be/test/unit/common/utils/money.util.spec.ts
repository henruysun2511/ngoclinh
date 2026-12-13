import { formatVndAmount, parseVndAmount } from '@/common/utils/money.util';

describe('VND precision', () => {
  it('preserves values beyond the JS safe integer range when provided as strings', () => {
    expect(parseVndAmount('9007199254740993')).toBe(9007199254740993n);
    expect(formatVndAmount(9007199254740993n)).toBe('9007199254740993');
  });

  it.each([Number.MAX_SAFE_INTEGER + 1, 1.5, NaN, Infinity])(
    'rejects unsafe numeric input %s',
    (value) => {
      expect(() => parseVndAmount(value)).toThrow();
      expect(() => formatVndAmount(value)).toThrow();
    },
  );

  it('keeps valid zero, negative adjustments and null formatting', () => {
    expect(formatVndAmount(0)).toBe('0');
    expect(formatVndAmount(-15000)).toBe('-15000');
    expect(formatVndAmount(null)).toBe('0');
  });
});
